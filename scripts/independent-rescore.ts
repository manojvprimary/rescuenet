// EXPLORATORY, post hoc. Re-scores the pre-registered grid and the revised-formula comparison against the independent
// annotator's labels instead of the original ones. Ties by the independent annotator are excluded from the denominator.
// The pre-registered results are not changed. Run after scripts/annotator-kappa.ts:
//   npx ts-node scripts/independent-rescore.ts eval/independent/response-completed.csv

import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';

const REPO = path.resolve(__dirname, '..');
const csv = process.argv[2];
if (!csv) { console.error('usage: independent-rescore.ts <completed response csv>'); process.exit(2); }
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));
const abl = J('eval/results/ablation.json');
const cmp = J('docs/evidence/sprint-7/formula-comparison.json');
const key = J('eval/independent/private/answer-key.json').key as Record<string, { caseId: string; shelters: Record<string, string> }>;

const label: Record<string, string> = {};
for (const line of fs.readFileSync(path.resolve(csv), 'utf8').split('\n').slice(1)) {
  const m = line.match(/^(C\d\d),([A-Z]+),/); if (!m) continue;
  const k = key[m[1]]; label[k.caseId] = m[2] === 'TIE' ? 'TIE' : k.shelters[m[2]];
}
const METHODS = ['equal', 'v1', 'blend', 'top'];
const inf = (abl.rows as Array<{ id: string; best: string; informative: boolean; control: boolean; cells: Record<string, { winner: string } | null> }>).filter(r => r.informative && !r.control);
const scoreSet = (lab: (id: string, orig: string) => string) => {
  const used = inf.filter(r => lab(r.id, r.best) !== 'TIE');
  const out: Record<string, Record<string, number>> = {};
  for (const m of METHODS) {
    out[m] = {};
    for (const F of ['F0', 'F1', 'F2', 'F3']) out[m][F] = used.filter(r => r.cells[`${F}|${m}`]?.winner === lab(r.id, r.best)).length;
    out[m].revised = (cmp.cells as Array<{ case: string; method: string; after: { winner: string } }>).filter(c => c.method === m && used.some(r => r.id === c.case) && `shelter-${c.after.winner}` === lab(c.case, '')).length;
  }
  return { n: used.length, byMethod: out };
};
// original labels, for the revised column: derive from the comparison file (annotatedBest is a bare letter)
const origLabel = (id: string, orig: string) => orig;
const original = (() => {
  const base = scoreSet(origLabel);
  for (const m of METHODS) base.byMethod[m].revised = (cmp.cells as Array<{ method: string; after: { correct: boolean } }>).filter(c => c.method === m && c.after.correct).length;
  return base;
})();
const independent = scoreSet((id, orig) => label[id] ?? orig);
const changed = inf.filter(r => (label[r.id] ?? r.best) !== r.best).map(r => ({ case: r.id, original: r.best, independent: label[r.id] }));
const result = { note: 'EXPLORATORY post hoc re-scoring against the independent annotator; does not replace eval/results/ablation.json', changedLabels: changed, original, independent };
const body = JSON.stringify(result, null, 2) + '\n';
fs.writeFileSync(path.join(REPO, 'eval/independent/rescore.json'), body);
console.log('changed labels among the 12 informative cases:', JSON.stringify(changed));
for (const [name, r] of [['original labels', original], ['independent labels', independent]] as const) {
  console.log(`${name} (n = ${r.n})`);
  for (const m of METHODS) console.log(`  ${m.padEnd(5)} F0 ${r.byMethod[m].F0}  F1 ${r.byMethod[m].F1}  F2 ${r.byMethod[m].F2}  F3 ${r.byMethod[m].F3}  revised ${r.byMethod[m].revised}`);
}
console.log('result hash', createHash('sha256').update(body).digest('hex'));
