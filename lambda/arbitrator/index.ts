import { QueryCommand, PutCommand, UpdateCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { ddb, putEvent, NeedsProfile, ShelterBid, ttl1h } from '../shared/utils';
import { extractCaseSpecies } from '../shared/scoring';
import { computeMatchScore, hasOpenSlot, isEligibleUnder, parseScoringFormula } from '../shared/match';

// SCORING_FORMULA (default 'production') selects the scoring arithmetic; 'capacity-once' is the revised formula (see shared/match.ts).
const SCORING_FORMULA = parseScoringFormula(process.env.SCORING_FORMULA);
const BID_WINDOW_MS = parseInt(process.env.BID_WINDOW_SECONDS ?? '15', 10) * 1000;

export const handler = async (event: { 'detail-type': string; detail: Record<string, unknown> }) => {
  const { detail } = event;
  const detailType = event['detail-type'];

  if (detailType === 'ShelterBid') {
    await accumulateBid(detail as unknown as ShelterBid);
  } else if (detailType === 'BidWindowClosed') {
    await scoreAndAssign((detail as { caseId: string }).caseId);
  }

  return { statusCode: 200 };
};

// ── Accumulate ─────────────────────────────────────────────────────────────
async function accumulateBid(bid: ShelterBid) {
  console.log(`Arbitrator: bid from ${bid.shelterId} for case ${bid.caseId}`);

  await ddb.send(new PutCommand({
    TableName: process.env.BIDS_TABLE!,
    Item:      { ...bid, ttl: ttl1h() },
  }));

  // Open the bid window atomically (KI-26): the conditional write succeeds for exactly one invocation, so two
  // bids that arrive together cannot both open a window and fire BidWindowClosed twice.
  try {
    await ddb.send(new UpdateCommand({
      TableName: process.env.CASES_TABLE!,
      Key:       { caseId: bid.caseId },
      UpdateExpression: 'SET bidWindowScheduled = :t, bidWindowOpensAt = :now',
      ConditionExpression: 'attribute_not_exists(bidWindowScheduled)',
      ExpressionAttributeValues: { ':t': true, ':now': new Date().toISOString() },
    }));
  } catch (err) {
    if ((err as { name?: string }).name === 'ConditionalCheckFailedException') {
      console.log(`Window already scheduled for ${bid.caseId} — waiting`);
      return;
    }
    throw err;
  }

  console.log(`Bid window open for ${bid.caseId} — waiting ${BID_WINDOW_MS}ms`);
  await sleep(BID_WINDOW_MS);

  // Fire BidWindowClosed — triggers this same Lambda via EventBridge rule
  await putEvent('rescuenet.arbitrator', 'BidWindowClosed', {
    caseId:    bid.caseId,
    timestamp: new Date().toISOString(),
  });
}

// ── Score and assign ───────────────────────────────────────────────────────
async function scoreAndAssign(caseId: string) {
  console.log(`Arbitrator: scoring bids for case ${caseId}`);

  const caseResult = await ddb.send(new GetCommand({
    TableName: process.env.CASES_TABLE!,
    Key:       { caseId },
  }));
  let caseItem = caseResult.Item;
  if (!caseItem) { console.error(`Case ${caseId} not found`); return; }

  // needs-profile runs in parallel with shelter bidding and can still be mid-flight
  // (Bedrock latency, cold start) when the bid window closes — give it one retry.
  if (!caseItem.needsProfile) {
    console.warn(`needsProfile not yet written for ${caseId}, waiting 4s...`);
    await sleep(4000);
    const retry = await ddb.send(new GetCommand({
      TableName: process.env.CASES_TABLE!,
      Key:       { caseId },
    }));
    if (retry.Item?.needsProfile) {
      caseItem = retry.Item;
    } else {
      // Final package (KI-25): do not score without hard constraints. The old default profile had none, so an
      // injured animal would not have required a vet. Hand the case to a human instead.
      console.error(`needsProfile still missing for ${caseId} after retry — escalating instead of scoring without hard constraints`);
      return escalate(caseId, 'The needs profile was not available when the bid window closed; escalated instead of scoring without hard constraints.');
    }
  }

  const needsProfile = caseItem.needsProfile as NeedsProfile;
  const caseLocation = caseItem.location as { lat: number; lng: number };

  // Read all bids for this case
  const bidsResult = await ddb.send(new QueryCommand({
    TableName:              process.env.BIDS_TABLE!,
    KeyConditionExpression: 'caseId = :c',
    ExpressionAttributeValues: { ':c': caseId },
  }));
  const bids = (bidsResult.Items ?? []) as ShelterBid[];

  console.log(`Found ${bids.length} bid(s) for case ${caseId}`);

  if (bids.length === 0) {
    return escalate(caseId, 'No bids received within the bid window.');
  }

  // Enforce hard constraints
  const { hardConstraints, softWeights } = needsProfile;
  const eligible = bids.filter(bid => {
    const ok = isEligibleUnder(SCORING_FORMULA, bid, hardConstraints);
    if (!ok) console.log(`  ${bid.shelterId} excluded: ${hasOpenSlot(bid) ? `fails a hard constraint (${hardConstraints.join(', ')})` : 'no open intake slot or fails a hard constraint'}`);
    return ok;
  });

  if (eligible.length === 0) {
    return escalate(caseId, SCORING_FORMULA === 'capacity-once' ? 'All bids failed hard constraints or had no open intake slot.' : 'All bids failed hard constraints.');
  }

  const caseSpecies = extractCaseSpecies(caseItem.reportData as Record<string, unknown> | undefined);

  // Get shelter locations for distance scoring
  const shelterLocs = await getShelterLocations(eligible.map(b => b.shelterId));

  // Score each eligible bid using case-relative weights
  const scored = eligible.map(bid => ({
    ...bid,
    matchScore: computeMatchScore(bid, caseLocation, shelterLocs[bid.shelterId] ?? {}, softWeights, caseSpecies, SCORING_FORMULA),
  })).sort((a, b) => b.matchScore - a.matchScore);

  const winner = scored[0];
  const now    = new Date().toISOString();

  console.log(`Winner: ${winner.shelterId} (${winner.matchScore.toFixed(3)})`);
  scored.forEach(b => console.log(`  ${b.shelterId}: ${b.matchScore.toFixed(3)} (${b.dataFreshness})`));

  await ddb.send(new UpdateCommand({
    TableName: process.env.CASES_TABLE!,
    Key:       { caseId },
    UpdateExpression: `
      SET #s = :s, assignedTo = :shelter, bidSummary = :bs,
          eventHistory = list_append(if_not_exists(eventHistory, :empty), :entry)
    `,
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s':       'AWAITING_CONFIRMATION',
      ':shelter': winner.shelterId,
      ':bs': {
        winner:      winner.shelterId,
        winnerScore: winner.matchScore,
        allBids:     scored.map(b => ({
          shelterId:    b.shelterId,
          matchScore:   b.matchScore,
          dataFreshness: b.dataFreshness,
          slots:        b.availableSlots,
          hasVet:       b.hasVetOnSite,
        })),
        needsProfile,
      },
      ':empty': [],
      ':entry': [{
        agent:     'arbitrator',
        timestamp: now,
        action:    'assigned',
        summary:   `${winner.shelterId} selected (score: ${winner.matchScore.toFixed(3)}). ` +
                   `${scored.length} eligible bid(s) evaluated. Awaiting confirmation.`,
      }],
    },
  }));

  await putEvent('rescuenet.arbitrator', 'CaseAssigned', {
    caseId,
    winningShelter:     winner,
    allScoredBids:      scored,
    needsProfile,
    autonomyPreference: winner.autonomyPreference,
    timestamp:          now,
  });
}

async function escalate(caseId: string, reason: string) {
  const now = new Date().toISOString();
  await ddb.send(new UpdateCommand({
    TableName: process.env.CASES_TABLE!,
    Key:       { caseId },
    UpdateExpression: `SET #s = :s, eventHistory = list_append(if_not_exists(eventHistory, :empty), :entry)`,
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s':     'ESCALATED',
      ':empty': [],
      ':entry': [{ agent: 'arbitrator', timestamp: now, action: 'escalated', summary: reason }],
    },
  }));
  await putEvent('rescuenet.arbitrator', 'EscalationRequired', { caseId, reason, timestamp: now });
  console.log(`Case ${caseId} escalated: ${reason}`);
}

async function getShelterLocations(ids: string[]): Promise<Record<string, Partial<{ lat: number; lng: number }>>> {
  const out: Record<string, Partial<{ lat: number; lng: number }>> = {};
  await Promise.all(ids.map(async id => {
    const r = await ddb.send(new GetCommand({ TableName: process.env.SHELTERS_TABLE!, Key: { shelterId: id } }));
    if (r.Item) out[id] = (r.Item as { location?: { lat: number; lng: number } }).location ?? {};
  }));
  return out;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
