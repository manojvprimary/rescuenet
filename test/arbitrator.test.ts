// Handler-level tests for the arbitrator's scoring path (final package, KI-25).
// The pure scoring is tested elsewhere; this file covers what the handler does when the needs profile is missing.
// DynamoDB and EventBridge are mocked; no AWS account is used.

const send = jest.fn();
const putEvent = jest.fn();

jest.mock('../lambda/shared/utils', () => ({
  ddb: { send: (...a: unknown[]) => send(...a) },
  putEvent: (...a: unknown[]) => putEvent(...a),
  ttl1h: () => 1,
}));
jest.mock('@aws-sdk/lib-dynamodb', () => ({
  QueryCommand: jest.fn((input: unknown) => ({ kind: 'Query', input })),
  PutCommand: jest.fn((input: unknown) => ({ kind: 'Put', input })),
  UpdateCommand: jest.fn((input: unknown) => ({ kind: 'Update', input })),
  GetCommand: jest.fn((input: unknown) => ({ kind: 'Get', input })),
}));

type Cmd = { kind: string; input: { TableName?: string; ExpressionAttributeValues?: Record<string, unknown> } };

const bid = (shelterId: string, over: Record<string, unknown> = {}) => ({
  caseId: 'c1', shelterId, shelterName: shelterId, availableSlots: 3, hasVetOnSite: true,
  acceptedSpecies: ['cat', 'dog'], distanceKm: 4, confidence: 0.9, estimatedIntakeWindowMinutes: 30,
  notes: 'synthetic', dataFreshness: 'LIVE', autonomyPreference: 'AUTO_CONFIRM', timestamp: '2026-12-06T12:00:00Z', ...over,
});
const profile = {
  hardConstraints: ['has_vet'],
  softWeights: { vet_care: 0.4, pickup_urgency: 0.2, species_specialization: 0.1, proximity: 0.2, long_term_care: 0.1 },
  urgencyLevel: 'HIGH', reasoning: 'test',
};

/** Case table returns `first` on the first read and `second` on later reads (the arbitrator retries once). */
function arrange(first: unknown, second: unknown, bids: unknown[]) {
  let caseReads = 0;
  send.mockImplementation(async (cmd: Cmd) => {
    if (cmd.kind === 'Get' && cmd.input.TableName === 'cases') {
      caseReads += 1;
      return { Item: { caseId: 'c1', location: { lat: 40.7, lng: -73.9 }, reportData: { species: 'cat' }, needsProfile: caseReads === 1 ? first : second } };
    }
    if (cmd.kind === 'Query') return { Items: bids };
    if (cmd.kind === 'Get' && cmd.input.TableName === 'shelters') return { Item: { location: { lat: 40.71, lng: -73.91 } } };
    return {};
  });
}
const statusUpdates = () => (send.mock.calls as [Cmd][]).map(c => c[0]).filter(c => c.kind === 'Update').map(c => c.input.ExpressionAttributeValues?.[':s']);
const eventTypes = () => (putEvent.mock.calls as unknown[][]).map(c => c[1]);

describe('arbitrator: needs profile missing when the bid window closes (KI-25)', () => {
  const OLD = process.env;
  const load = () => require('../lambda/arbitrator/index').handler as (e: unknown) => Promise<unknown>;
  const closed = { 'detail-type': 'BidWindowClosed', detail: { caseId: 'c1' } };

  beforeEach(() => {
    jest.resetModules(); jest.useFakeTimers();
    send.mockReset(); putEvent.mockReset(); putEvent.mockResolvedValue(undefined);
    process.env = { ...OLD, CASES_TABLE: 'cases', BIDS_TABLE: 'bids', SHELTERS_TABLE: 'shelters' };
    delete process.env.SCORING_FORMULA;
  });
  afterEach(() => { jest.useRealTimers(); });
  afterAll(() => { process.env = OLD; });

  it('still missing after the 4 s retry: escalates, and does not score or assign (the old default profile had no hard constraints)', async () => {
    arrange(undefined, undefined, [bid('shelter-A'), bid('shelter-B', { hasVetOnSite: false })]);
    const p = load()(closed);
    await jest.advanceTimersByTimeAsync(4000);
    await p;
    expect(statusUpdates()).toEqual(['ESCALATED']);
    expect(eventTypes()).toEqual(['EscalationRequired']);
    expect(eventTypes()).not.toContain('CaseAssigned');
    const reason = (putEvent.mock.calls[0][2] as { reason: string }).reason;
    expect(reason).toMatch(/without hard constraints/);
  });

  it('arrives during the retry: scores normally and applies the hard constraint (the shelter without a vet is excluded)', async () => {
    arrange(undefined, profile, [bid('shelter-B', { hasVetOnSite: false, distanceKm: 1 }), bid('shelter-A', { distanceKm: 6 })]);
    const p = load()(closed);
    await jest.advanceTimersByTimeAsync(4000);
    await p;
    expect(eventTypes()).toEqual(['CaseAssigned']);
    expect((putEvent.mock.calls[0][2] as { winningShelter: { shelterId: string } }).winningShelter.shelterId).toBe('shelter-A');
  });

  it('present at once: no retry wait, scored normally', async () => {
    arrange(profile, profile, [bid('shelter-A')]);
    await load()(closed);
    expect(eventTypes()).toEqual(['CaseAssigned']);
  });

  it('no bids: escalates (existing behavior, now covered by a test)', async () => {
    arrange(profile, profile, []);
    await load()(closed);
    expect(statusUpdates()).toEqual(['ESCALATED']);
    expect(eventTypes()).toEqual(['EscalationRequired']);
  });

  it('every bid fails the hard constraint: escalates (existing behavior, now covered by a test)', async () => {
    arrange(profile, profile, [bid('shelter-B', { hasVetOnSite: false })]);
    await load()(closed);
    expect(statusUpdates()).toEqual(['ESCALATED']);
    expect(eventTypes()).not.toContain('CaseAssigned');
  });
});
