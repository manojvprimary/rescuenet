// Compares an independent annotator's responses with the existing labels (instructor feedback, priority 1).
//   npx ts-node scripts/annotator-kappa.ts eval/independent/response-completed.csv [--out file.json]
// Reports raw agreement, Cohen's kappa over shelter ids (pooled across cases; TIE is its own category),
// and every disagreement. With about 15 cases the intervals are wide; the report must say so.

import * as fs from 'fs';
import * as path from 'path';
import { cohensKappa } from '../eval/kappa';
import { wilson } from '../eval/ablation';

const REPO = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const csvPath = args.find(a => !a.startsWith('--'));
if (!csvPath) { console.error('usage: annotator-kappa.ts <completed response csv> [--out file.json]'); process.exit(2); }
const outIdx = args.indexOf('--out');
const keyFile = JSON.parse(fs.readFileSync(path.join(REPO, 'eval/independent/private/answer-key.json'), 'utf8')).key as Record<string, { caseId: string; set: number; shelters: Record<string, string>; existingLabel: string }>;

function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let cur: string[] = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { cur.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; cur.push(f); rows.push(cur); cur = []; f = ''; } else f += c;
  }
  if (f || cur.length) { cur.push(f); rows.push(cur); }
  return rows.filter(r => r.some(x => x.trim()));
}

const rows = parseCsv(fs.readFileSync(path.resolve(csvPath), 'utf8')).slice(1);
const mine: string[] = [], theirs: string[] = [], detail: Array<Record<string, string | number>> = [];
const problems: string[] = [];
for (const [code, choiceRaw] of rows.map(r => [r[0]?.trim(), r[1]?.trim()])) {
  if (code.startsWith('META')) { console.log(`${code}: ${choiceRaw}`); continue; }
  const k = keyFile[code]; if (!k) { problems.push(`unknown case code "${code}"`); continue; }
  const c = (choiceRaw || '').toUpperCase();
  if (!c) { problems.push(`${code}: no answer`); continue; }
  const label = c === 'TIE' ? 'TIE' : k.shelters[c];
  if (!label) { problems.push(`${code}: "${choiceRaw}" is not a valid letter for this case`); continue; }
  mine.push(k.existingLabel); theirs.push(label);
  detail.push({ code, caseId: k.caseId, set: k.set, existing: k.existingLabel, independent: label, agree: k.existingLabel === label ? 1 : 0 });
}
const all = cohensKappa(mine, theirs);
const bySet = (s: number) => { const d = detail.filter(x => x.set === s); return cohensKappa(d.map(x => String(x.existing)), d.map(x => String(x.independent))); };
const [lo, hi] = wilson(detail.filter(x => x.agree).length, detail.length);
const fmt = (k: number | null) => (k === null ? 'undefined' : k.toFixed(2));
console.log(`cases answered: ${all.n} of ${Object.keys(keyFile).length}${problems.length ? '  | problems: ' + problems.join('; ') : ''}`);
console.log(`raw agreement: ${detail.filter(x => x.agree).length}/${all.n} (${(all.agreement * 100).toFixed(0)}%), Wilson 95% interval ${(lo * 100).toFixed(0)}% to ${(hi * 100).toFixed(0)}%`);
console.log(`Cohen's kappa (pooled, shelter ids and TIE as categories): ${fmt(all.kappa)}`);
for (const s of [1, 2]) { const b = bySet(s); console.log(`  set ${s}: n=${b.n}, agreement ${(b.agreement * 100).toFixed(0)}%, kappa ${fmt(b.kappa)}`); }
console.log('disagreements:');
detail.filter(x => !x.agree).forEach(x => console.log(`  ${x.caseId} (${x.code}): existing ${x.existing}, independent ${x.independent}`));
if (outIdx >= 0) fs.writeFileSync(args[outIdx + 1], JSON.stringify({ responses: csvPath, n: all.n, agreement: all.agreement, kappa: all.kappa, set1: bySet(1), set2: bySet(2), problems, detail }, null, 2) + '\n');
