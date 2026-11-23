// Builds the blind annotation packet for an independent annotator (instructor feedback, priority 1).
// The packet shows only what a shelter coordinator would see: the report, the photo analysis and each shelter's bid.
// It leaves out every label, score, case description, shelter name and note, because the fixtures' descriptions
// and shelter names hint at the intended answer. Case order and shelter order are shuffled with a fixed seed.
//
//   npx ts-node scripts/make-blind-packet.ts          writes eval/independent/blind-packet.md, response-form.csv
//                                                     and private/answer-key.json (never give the key to the annotator)

import * as fs from 'fs';
import * as path from 'path';
import type { Fixture } from '../eval/harness';

const REPO = path.resolve(__dirname, '..');
const OUT = path.join(REPO, 'eval', 'independent');
const SEED = 20261123;

function rng(seed: number) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle<T>(arr: T[], r: () => number): T[] { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const J = (f: string) => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));

interface Src { set: 1 | 2; fixture: Fixture; label: string }
const sources: Src[] = [];
for (const [set, dir, annFile] of [[1, 'eval/fixtures', 'eval/annotations.json'], [2, 'eval/fixtures-set2', 'eval/annotations-set2.json']] as const) {
  const ann = J(annFile).cases as Record<string, { bestShelter: string | null; nearTie?: boolean; expectFallback?: boolean }>;
  for (const f of fs.readdirSync(path.join(REPO, dir)).filter(x => x.endsWith('.json')).sort()) {
    const fixture = J(path.join(dir, f)) as Fixture;
    const a = ann[fixture.id];
    if (a.expectFallback) continue;   // SYN-08 is a malformed-classifier-output test, not a human judgment
    sources.push({ set, fixture, label: a.nearTie ? 'TIE' : String(a.bestShelter) });
  }
}

const r = rng(SEED);
const order = shuffle(sources, r);
const LETTERS = 'PQRSTU';
const key: Record<string, { caseId: string; set: number; shelters: Record<string, string>; existingLabel: string }> = {};
const md: string[] = [];

md.push('# Independent Shelter-Routing Review: Case Packet', '');
md.push('Thank you for helping. Please read this page before you start.', '');
md.push('**What this is.** Fifteen made-up cases for a project that routes reports of stray or injured animals to animal shelters. For each case you see the report, what a photo analysis found, and the bids that several shelters sent. **Please pick the shelter you think should receive the animal.** Use your own judgment, as an experienced intake coordinator would.', '');
md.push('**What to do for each case.**', '');
md.push('1. Choose one shelter by its letter, or answer `TIE` if two or more shelters are about equally good and you would not choose between them.', '2. Write one short line saying why.', '3. Record the answer in `response-form.csv` (one row per case; open it in Excel or Numbers).', '');
md.push('**Please do not** look anything up about this project, ask anyone what the "right" answers are, or use any scoring tool. There are no trick questions. Letters mean nothing across cases: shelter P in one case is unrelated to shelter P in another.', '');
md.push('**How shelters are described.** *Distance* is kilometers from where the animal is. *Open slots* is how many animals the shelter can take now. *Vet* is whether a vet is on site, can be arranged, or is not available. *Time to take the animal* is the shelter\'s own estimate in minutes. *Data freshness* is how current the shelter\'s information is, from freshest to oldest: LIVE, HUMAN (confirmed by a person), SYNCED, STATIC. *Shelter confidence* is the shelter\'s own 0 to 1 confidence in its bid.', '');
md.push('**When you finish,** add a line to the end of your response (or tell the study owner): your shelter or animal-care experience (years, or none), how long it took, and whether you had seen anything about this project before.', '');
md.push('---', '');

order.forEach((s, idx) => {
  const code = 'C' + String(idx + 1).padStart(2, '0');
  const fx = s.fixture;
  const rd = fx.reportData as { species?: string; reporterSituation?: string; imageAnalysis?: { species?: string; injuryIndicators?: string[] } };
  const bids = shuffle(fx.bids, r);
  const shelters: Record<string, string> = {};
  bids.forEach((b, i) => { shelters[LETTERS[i]] = b.shelterId; });
  key[code] = { caseId: fx.id, set: s.set, shelters, existingLabel: s.label };
  md.push(`## Case ${code}`, '');
  md.push(`**Animal:** ${rd.species ?? 'not stated'}`, '');
  md.push(`**Reporter says:** "${rd.reporterSituation ?? 'no description'}"`, '');
  const inj = rd.imageAnalysis?.injuryIndicators ?? [];
  md.push(`**Photo analysis:** species ${rd.imageAnalysis?.species ?? 'unknown'}; injury indicators: ${inj.length ? inj.join(', ') : 'none seen'}`, '');
  md.push('| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |', '|---|---|---|---|---|---|---|---|');
  bids.forEach((b, i) => {
    const vet = b.hasVetOnSite ? 'on site' : b.vetCanBeArranged ? 'can be arranged' : 'none';
    const species = (b.acceptedSpecies ?? []).map(x => x.toLowerCase()).includes(String(rd.species ?? '').toLowerCase()) ? 'yes' : `no (takes ${(b.acceptedSpecies ?? []).join(', ') || 'unspecified'})`;
    md.push(`| ${LETTERS[i]} | ${b.distanceKm} | ${b.availableSlots} | ${vet} | ${species} | ${b.estimatedIntakeWindowMinutes} | ${b.dataFreshness} | ${b.confidence} |`);
  });
  md.push('', '---', '');
});

fs.mkdirSync(path.join(OUT, 'private'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'blind-packet.md'), md.join('\n'));
fs.writeFileSync(path.join(OUT, 'response-form.csv'), 'case,choice (letter or TIE),reason (one line)\n' + order.map((_, i) => `C${String(i + 1).padStart(2, '0')},,`).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'private', 'answer-key.json'), JSON.stringify({ seed: SEED, note: 'Do NOT give this file to the annotator. Maps blind case codes and shelter letters back to fixtures.', key }, null, 2) + '\n');
console.log(`wrote ${order.length} cases to ${path.relative(REPO, OUT)}/ (blind-packet.md, response-form.csv, private/answer-key.json)`);
