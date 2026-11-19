// Before/after comparison of the production scoring formula and the revised one ('capacity-once' + open-slot eligibility),
// computed with the PRODUCTION functions in lambda/shared/match.ts (not the evaluation copy), on the same inputs.
// Hard Stop 6, responding to Full Draft feedback priority 2. This is a POST-HOC check made after the pre-registered
// results were known; it does not replace or alter eval/results/ablation.json.
//   npx ts-node scripts/compare-formulas.ts [--out docs/evidence/sprint-7/formula-comparison.json]
// Deterministic: reads only committed files.
import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { WEIGHT_METHODS, WeightMethodId, fixedConstraints, key, loadSet, runGrid, weightsFor, SetSpec } from '../eval/ablation';
import { loadAnnotations, loadFixtures } from '../eval/harness';
import { computeMatchScore, hasOpenSlot, isEligible, rankBids } from '../lambda/shared/match';
import { extractCaseSpecies } from '../lambda/shared/scoring';

const repo = path.join(__dirname, '..');
const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const latest = (re: RegExp) => path.join('eval', 'results', fs.readdirSync(path.join(repo, 'eval/results')).filter(f => re.test(f)).sort().pop()!);
const specs: SetSpec[] = [
  { name: 'set1', fixturesDir: 'eval/fixtures', annotationsFile: 'eval/annotations.json', frozenDir: 'eval/frozen-v1', recordedFile: latest(/^classifier-recorded-/) },
  { name: 'set2', fixturesDir: 'eval/fixtures-set2', annotationsFile: 'eval/annotations-set2.json', frozenDir: 'eval/frozen-v1-set2', recordedFile: latest(/^classifier-set2-recorded-/) },
];
const sets = specs.map(sp => ({ name: sp.name, ...loadSet(repo, sp, loadFixtures, loadAnnotations) }));
const rows = runGrid(sets).filter(r => r.informative && !r.control);
const L = (id: string | null | undefined) => (id ? id.replace('shelter-', '') : '(escalated)');
const round = (x: number) => +x.toFixed(4);

interface Cell {
  winner: string | null; correct: boolean; gapToSecond: number | null; zeroSlotAward: boolean;
}
const out: Array<Record<string, unknown>> = [];
const tally: Record<string, Record<string, number>> = {};
let mismatches = 0;

for (const r of rows) {
  const s = sets.find(x => x.name === r.set)!;
  const ci = s.cases.find(c => c.fixture.id === r.id)!;
  const species = extractCaseSpecies(ci.fixture.reportData);
  const hard = fixedConstraints(ci.fixture);
  const rejected = ci.fixture.bids.filter(b => !hasOpenSlot(b)).map(b => L(b.shelterId));
  for (const m of WEIGHT_METHODS) {
    const w = weightsFor(m.id as WeightMethodId, ci);
    if (!w) continue;
    const run = (formula: 'production' | 'capacity-once'): Cell => {
      const ranked = rankBids(ci.fixture.bids, { hardConstraints: hard, softWeights: w }, ci.fixture.caseLocation, {}, species, formula);
      const top = ranked[0];
      return { winner: top ? top.shelterId : null, correct: !!top && top.shelterId === r.best, gapToSecond: ranked.length > 1 ? round(ranked[0].matchScore - ranked[1].matchScore) : null, zeroSlotAward: !!top && !hasOpenSlot(top) };
    };
    // Revised scoring WITHOUT the eligibility rule (this is the pre-registered F1): lets us show why the rule is needed.
    const noElig = (() => {
      const el = ci.fixture.bids.filter(b => isEligible(b, hard));
      const sc = el.map(b => ({ b, v: computeMatchScore(b, ci.fixture.caseLocation, {}, w, species, 'capacity-once') })).sort((a, c) => c.v - a.v);
      const top = sc[0]?.b;
      return { winner: top?.shelterId ?? null, correct: top?.shelterId === r.best, zeroSlotAward: !!top && !hasOpenSlot(top) };
    })();
    const before = run('production'), after = run('capacity-once');
    // parity with the pre-registered grid: production == F0 cell, revised-scoring-without-eligibility == F1 cell
    if (before.winner !== r.cells[key('F0', m.id)]?.winner || noElig.winner !== r.cells[key('F1', m.id)]?.winner) mismatches++;
    out.push({ case: r.id, set: r.set, annotatedBest: L(r.best), method: m.id, rejectedForNoSlots: rejected, before: { ...before, winner: L(before.winner) }, scoringOnly: { ...noElig, winner: L(noElig.winner) }, after: { ...after, winner: L(after.winner) } });
    const t = (tally[m.id] ??= { n: 0, before: 0, scoringOnly: 0, after: 0, zeroSlotAwardsBefore: 0, zeroSlotAwardsScoringOnly: 0, zeroSlotAwardsAfter: 0, escalatedAfter: 0 });
    t.n++; t.before += +before.correct; t.scoringOnly += +noElig.correct; t.after += +after.correct;
    t.zeroSlotAwardsBefore += +before.zeroSlotAward; t.zeroSlotAwardsScoringOnly += +noElig.zeroSlotAward; t.zeroSlotAwardsAfter += +after.zeroSlotAward; t.escalatedAfter += +(after.winner === null);
  }
}
if (mismatches) { console.error(`PARITY FAILURE: ${mismatches} cells differ from the pre-registered grid`); process.exit(1); }

console.log('POST-HOC before/after on the 12 informative synthetic cases, production code paths, same inputs.');
console.log('before = production formula; scoring only = capacity counted once (pre-registered F1); after = capacity once + open-slot eligibility rule (the revised formula)\n');
console.log('method   n   correct before / scoring only / after   zero-slot awards before / scoring only / after   escalated after');
for (const m of WEIGHT_METHODS) { const t = tally[m.id]; if (t) console.log(`${m.id.padEnd(8)} ${String(t.n).padEnd(3)} ${`${t.before}/12  ${t.scoringOnly}/12  ${t.after}/12`.padEnd(38)} ${`${t.zeroSlotAwardsBefore}  ${t.zeroSlotAwardsScoringOnly}  ${t.zeroSlotAwardsAfter}`.padEnd(46)} ${t.escalatedAfter}`); }
const flips = out.filter(o => (o.scoringOnly as Cell).zeroSlotAward).map(o => `${o.case}/${o.method}`);
console.log(`\nCells where the revised SCORING alone awards the case to a shelter with no open slots: ${flips.length ? flips.join(', ') : 'none'}`);
console.log(`Cells where the full revised formula does so: ${out.filter(o => (o.after as Cell).zeroSlotAward).length}`);
console.log('Parity: production and scoring-only winners equal the pre-registered F0 and F1 cells in every cell.');

const body = { note: 'POST-HOC comparison, computed after the pre-registered results were known. Does not replace eval/results/ablation.json.', tally, cells: out };
const hash = createHash('sha256').update(JSON.stringify(body)).digest('hex');
const dest = arg('out', path.join('docs', 'evidence', 'sprint-7', 'formula-comparison.json'));
const abs = path.isAbsolute(dest) ? dest : path.join(repo, dest);
fs.mkdirSync(path.dirname(abs), { recursive: true });
fs.writeFileSync(abs, JSON.stringify({ ...body, resultHash: hash }, null, 2) + '\n');
console.log(`result hash: ${hash}\nwrote ${dest}`);
