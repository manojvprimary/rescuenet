// Builds the blind annotation packet for an independent annotator (instructor feedback, priority 1).
// The packet shows only what a shelter coordinator would see: the report, the photo analysis and each shelter's bid.
// It leaves out every label, score, case description, shelter name and note, because the fixtures' descriptions
// and shelter names hint at the intended answer. Case order and shelter order are shuffled with a fixed seed.
//
//   npx ts-node scripts/make-blind-packet.ts          writes eval/independent/blind-packet.md, response-form.csv
//                                                     blind-form.html and private/answer-key.json (never give the key to the annotator)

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
interface FormCase { code: string; animal: string; report: string; photo: string; rows: string[][] }
const formCases: FormCase[] = [];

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
  const frows: string[][] = [];
  md.push('| Shelter | Distance (km) | Open slots | Vet | Takes this species? | Time to take the animal (min) | Data freshness | Shelter confidence |', '|---|---|---|---|---|---|---|---|');
  bids.forEach((b, i) => {
    const vet = b.hasVetOnSite ? 'on site' : b.vetCanBeArranged ? 'can be arranged' : 'none';
    const species = (b.acceptedSpecies ?? []).map(x => x.toLowerCase()).includes(String(rd.species ?? '').toLowerCase()) ? 'yes' : `no (takes ${(b.acceptedSpecies ?? []).join(', ') || 'unspecified'})`;
    md.push(`| ${LETTERS[i]} | ${b.distanceKm} | ${b.availableSlots} | ${vet} | ${species} | ${b.estimatedIntakeWindowMinutes} | ${b.dataFreshness} | ${b.confidence} |`);
    frows.push([LETTERS[i], String(b.distanceKm), String(b.availableSlots), vet, species, String(b.estimatedIntakeWindowMinutes), b.dataFreshness, String(b.confidence)]);
  });
  formCases.push({ code, animal: String(rd.species ?? 'not stated'), report: rd.reporterSituation ?? 'no description', photo: `species ${rd.imageAnalysis?.species ?? 'unknown'}; injury indicators: ${inj.length ? inj.join(', ') : 'none seen'}`, rows: frows });
  md.push('', '---', '');
});


const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function buildForm(cases: FormCase[]): string {
  const head = ['Shelter', 'Distance (km)', 'Open slots', 'Vet', 'Takes this species?', 'Time to take the animal (min)', 'Data freshness', 'Shelter confidence'];
  const cards = cases.map((c, n) => `
<section class="card" id="${c.code}" data-code="${c.code}">
  <h2>Case ${n + 1} of ${cases.length}</h2>
  <p><b>Animal:</b> ${esc(c.animal)}</p>
  <p><b>Reporter says:</b> &ldquo;${esc(c.report)}&rdquo;</p>
  <p><b>Photo analysis:</b> ${esc(c.photo)}</p>
  <div class="scroll"><table class="bids"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
  ${c.rows.map(r => `<tr>${r.map((x, i) => (i === 0 ? `<th scope="row" data-label="Shelter">Shelter ${esc(x)}</th>` : `<td data-label="${esc(head[i])}">${esc(x)}</td>`)).join('')}</tr>`).join('')}
  </tbody></table></div>
  <fieldset><legend>Which shelter should get this animal?</legend>
  ${[...c.rows.map(r => r[0]), 'TIE'].map(L => `<label class="opt"><input type="radio" name="${c.code}" value="${L}"> ${L === 'TIE' ? 'Tie (about equal)' : 'Shelter ' + L}</label>`).join('')}
  </fieldset>
  <label class="why">Why? One short line <input type="text" name="${c.code}-why" maxlength="300" placeholder="e.g. injured, so the vet matters most"></label>
</section>`).join('\n');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shelter routing review</title>
<style>
:root{--bg:#fff;--fg:#1b2b2e;--mut:#5c6b6e;--card:#f0f6f5;--acc:#1c7c7d;--line:#cfdcdb}
@media (prefers-color-scheme:dark){:root{--bg:#10191b;--fg:#e6efee;--mut:#9fb0b2;--card:#182628;--acc:#4fb3b3;--line:#2c4144}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,Arial,sans-serif}
main{max-width:820px;margin:0 auto;padding:16px}
h1{font-size:1.5rem}h2{font-size:1.15rem;margin-top:0}
.card{background:var(--card);border-radius:12px;padding:16px;margin:16px 0}
.card.missing{outline:2px solid #b83a32}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.9rem}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left}thead th{background:var(--bg)}
fieldset{border:0;padding:0;margin:12px 0}legend{font-weight:600;margin-bottom:6px}
.opt{display:inline-flex;align-items:center;gap:8px;margin:4px 10px 4px 0;padding:10px 14px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--bg);cursor:pointer}
.opt input{width:20px;height:20px;margin:0}
.opt:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 2px var(--acc)}
@media (max-width:640px){
 body{font-size:17px}main{padding:12px}.card{padding:14px;border-radius:10px}
 table.bids,table.bids tbody,table.bids tr,table.bids th,table.bids td{display:block}
 table.bids thead{display:none}
 table.bids tr{background:var(--bg);border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:6px 10px}
 table.bids th[scope=row]{border:0;padding:4px 0 6px;font-size:1.05rem;color:var(--acc)}
 table.bids td{border:0;border-top:1px solid var(--line);padding:6px 0;display:flex;justify-content:space-between;gap:12px;text-align:right}
 table.bids td::before{content:attr(data-label);text-align:left;color:var(--mut);flex:0 0 55%}
 fieldset{margin:12px 0}.opt{display:flex;margin:8px 0;width:100%;box-sizing:border-box}
 .why input,select,#notes{font-size:16px;padding:12px}
 button{width:100%;padding:16px;font-size:1.05rem}
}
.why input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:8px;font:inherit;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}
.bar{position:sticky;top:0;background:var(--bg);padding:8px 0;border-bottom:1px solid var(--line);z-index:2;color:var(--mut)}
button{font:inherit;background:var(--acc);color:#fff;border:0;border-radius:8px;padding:12px 18px;cursor:pointer}
select,.meta input{font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}
#msg{margin-top:12px;color:#b83a32}
</style></head><body><main>
<h1>Shelter routing review</h1>
<p>Thank you for helping. This takes about 20 minutes. There are ${cases.length} made-up cases. For each one you see a report and the bids that several shelters sent. <b>Pick the shelter you think should receive the animal</b>, the way an experienced intake coordinator would, or choose <b>Tie</b> if two or more are about equally good. Add one short line saying why.</p>
<p>Please do not look anything up about this project or ask anyone what the &ldquo;right&rdquo; answers are. There are no trick questions. Shelter letters mean nothing across cases. <b>Distance</b> is km from the animal. <b>Open slots</b> is how many animals the shelter can take now. <b>Vet</b> is on site, can be arranged, or none. <b>Data freshness</b> is how current the shelter&rsquo;s information is, freshest to oldest: LIVE, HUMAN (confirmed by a person), SYNCED, STATIC. <b>Shelter confidence</b> is the shelter&rsquo;s own 0 to 1 confidence in its bid.</p>
<div class="card meta"><h2>About you (3 quick questions)</h2>
<p><label>Shelter or animal-care experience <select id="exp"><option value="">choose</option><option>none</option><option>under 1 year</option><option>1 to 3 years</option><option>over 3 years</option></select></label></p>
<p><label>Had you seen anything about this project, its scoring or its answers before today? <select id="seen"><option value="">choose</option><option>no</option><option>yes, a little</option><option>yes, a lot</option></select></label></p>
<p><label>Anything unclear or odd about the cases? (optional) <input id="notes" type="text" maxlength="400" style="width:100%;box-sizing:border-box"></label></p></div>
<div class="bar" id="bar">0 of ${cases.length} answered</div>
${cards}
<p><button id="done" type="button">Finish and download my answers</button></p>
<p id="msg" role="alert"></p>
<p>When the file downloads, send it back to the person who asked you to do this. Your answers are saved in this browser as you go, so you can close the page and come back.</p>
</main>
<script>
(function(){
var N=${cases.length}, KEY='rn-blind-answers', started=Date.now();
var codes=[].map.call(document.querySelectorAll('.card[data-code]'),function(e){return e.dataset.code;});
function save(){try{var d={};codes.forEach(function(c){var r=document.querySelector('input[name="'+c+'"]:checked');d[c]=[r?r.value:'',document.querySelector('input[name="'+c+'-why"]').value];});d._m=[document.getElementById('exp').value,document.getElementById('seen').value,document.getElementById('notes').value];d._t=(JSON.parse(localStorage.getItem(KEY)||'{}')._t||0)+0;localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
function count(){var n=codes.filter(function(c){return document.querySelector('input[name="'+c+'"]:checked');}).length;document.getElementById('bar').textContent=n+' of '+N+' answered';return n;}
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){codes.forEach(function(c){if(s[c]){var r=document.querySelector('input[name="'+c+'"][value="'+s[c][0]+'"]');if(r)r.checked=true;document.querySelector('input[name="'+c+'-why"]').value=s[c][1]||'';}});if(s._m){document.getElementById('exp').value=s._m[0];document.getElementById('seen').value=s._m[1];document.getElementById('notes').value=s._m[2];}}}catch(e){}
document.addEventListener('input',function(){save();count();});count();
function q(t){return '"'+String(t).replace(/"/g,'""')+'"';}
document.getElementById('done').addEventListener('click',function(){
  var miss=codes.filter(function(c){return !document.querySelector('input[name="'+c+'"]:checked');});
  codes.forEach(function(c){document.getElementById(c).classList.toggle('missing',miss.indexOf(c)>=0);});
  var msg=document.getElementById('msg');
  if(miss.length){msg.textContent='Please answer every case. '+miss.length+' left (outlined in red).';document.getElementById(miss[0]).scrollIntoView({behavior:'smooth'});return;}
  if(!document.getElementById('exp').value||!document.getElementById('seen').value){msg.textContent='Please answer the questions in the About you box.';window.scrollTo(0,0);return;}
  msg.textContent='';
  var rows=['case,choice (letter or TIE),reason (one line)'];
  codes.forEach(function(c){rows.push(c+','+document.querySelector('input[name="'+c+'"]:checked').value+','+q(document.querySelector('input[name="'+c+'-why"]').value));});
  rows.push('META-experience,'+q(document.getElementById('exp').value)+',');
  rows.push('META-seen-project-before,'+q(document.getElementById('seen').value)+',');
  rows.push('META-minutes,'+Math.round((Date.now()-started)/60000)+',(this session only)');
  rows.push('META-notes,'+q(document.getElementById('notes').value)+',');
  var blob=new Blob([rows.join('\\n')+'\\n'],{type:'text/csv'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='response-completed.csv';document.body.appendChild(a);a.click();a.remove();
  msg.style.color='inherit';msg.textContent='Done. response-completed.csv was downloaded. Please send it back.';
});
})();
</script></body></html>`;
}

fs.mkdirSync(path.join(OUT, 'private'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'blind-packet.md'), md.join('\n'));
fs.writeFileSync(path.join(OUT, 'response-form.csv'), 'case,choice (letter or TIE),reason (one line)\n' + order.map((_, i) => `C${String(i + 1).padStart(2, '0')},,`).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'private', 'answer-key.json'), JSON.stringify({ seed: SEED, note: 'Do NOT give this file to the annotator. Maps blind case codes and shelter letters back to fixtures.', key }, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'blind-form.html'), buildForm(formCases));
console.log(`wrote ${order.length} cases to ${path.relative(REPO, OUT)}/ (blind-packet.md, response-form.csv, private/answer-key.json)`);
