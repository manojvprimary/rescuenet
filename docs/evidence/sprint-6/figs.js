// Generates the three new figures for the full-draft report.
// Heatmap values are read from the committed ablation result file, not typed.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const REPO = process.env.RESCUENET_REPO || path.resolve(__dirname, '..', '..', '..');   // repository root, found relative to this file
const OUT = path.join(__dirname, 'fig');
fs.mkdirSync(OUT, { recursive: true });

const C = {
  ink: '#1B2B27', dark: '#1F4A3A', teal: '#2D6A55', lgreen: '#E6F1EC', line: '#5A6B7B',
  amber: '#B7791F', lamber: '#FDF1DA', red: '#B83A32', lred: '#FBE4E1', blue: '#2B6CB0', lblue: '#E3EDF9',
  grey: '#EEF1F4', gline: '#8A97A3',
};
const F = 'Helvetica, Arial, sans-serif';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function box(x, y, w, h, o) {
  const { fill = C.grey, stroke = C.gline, sw = 1.5, dash = '', title = '', lines = [], tcol = C.ink, tsize = 15, lsize = 12.5, bold = true, rx = 8 } = o;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const total = (title ? 1 : 0) + lines.length;
  const lh = 18;
  let ty = y + h / 2 - ((total - 1) * lh) / 2 + 5;
  if (title) { s += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="${F}" font-size="${tsize}" font-weight="${bold ? 700 : 400}" fill="${tcol}">${esc(title)}</text>`; ty += lh; }
  for (const l of lines) { s += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="${F}" font-size="${lsize}" fill="${tcol}">${esc(l)}</text>`; ty += lh; }
  return s;
}
const arrow = (x1, y1, x2, y2, col = C.line) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2" marker-end="url(#ah)"/>`;
const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.line}"/></marker></defs>`;
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#FFFFFF"/>${defs}${body}</svg>`;
const text = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="${F}" font-size="${o.size || 13}" font-weight="${o.bold ? 700 : 400}" fill="${o.col || C.ink}"${o.italic ? ' font-style="italic"' : ''}>${esc(t)}</text>`;

async function save(name, svg) {
  await sharp(Buffer.from(svg), { density: 192 }).png().toFile(path.join(OUT, name));
  console.log('wrote', name);
}

// ---------- Figure 1: system overview and scope
function overview() {
  const W = 1100, H = 600;
  let b = '';
  b += text(W / 2, 30, 'RescueNet system overview and the part this project changes', { anchor: 'middle', size: 18, bold: true, col: C.dark });
  // clients
  b += text(40, 66, 'CLIENTS', { size: 12, bold: true, col: C.line });
  b += box(40, 76, 300, 62, { fill: C.grey, title: 'Mobile app (Expo / React Native)', lines: ['anonymous report, live case status'] });
  b += box(380, 76, 300, 62, { fill: C.grey, title: 'Slack channels', lines: ['tier-2 shelter coordinators'] });
  b += box(720, 76, 340, 62, { fill: C.grey, title: 'Shelters (bidders)', lines: ['tier 1: live capacity feed, auto bid'] });
  // api
  b += arrow(190, 138, 190, 170); b += arrow(530, 138, 530, 170); b += arrow(890, 138, 890, 170);
  b += box(40, 172, 1020, 44, { fill: C.grey, title: 'AWS AppSync (GraphQL API)  |  Slack webhook', lines: [] , tsize: 14 });
  // blackboard
  b += arrow(550, 216, 550, 246);
  b += box(40, 248, 1020, 78, { fill: C.dark, stroke: C.dark, tcol: '#FFFFFF', title: 'The blackboard: one shared case record per animal (DynamoDB) + event bus (EventBridge)', lines: ['Agents never call each other: each watches the record, writes what it knows, and announces it on the bus.'], tsize: 15, lsize: 12.5 });
  // agents
  b += text(40, 352, 'SPECIALIST AGENTS (AWS Lambda)', { size: 12, bold: true, col: C.line });
  b += arrow(430, 326, 430, 372); b += arrow(700, 326, 700, 372); b += arrow(980, 326, 980, 372);
  const aw = 147, ah = 66, ay = 374, gap = 0;
  const ags = [
    ['intake', 'validate, write case', false], ['image-agent', 'species, injuries', false], ['geocoding', 'coords to place', false],
    ['dedup-agent', 'merge duplicates', false], ['needs-profile', 'classify case, weights', true], ['tier1 / tier2', 'shelter bids', false], ['arbitrator', 'score bids, assign', true],
  ];
  ags.forEach(([t, l, hot], i) => {
    const x = 40 + i * aw;
    b += box(x, ay, aw - 10, ah, hot ? { fill: C.lblue, stroke: C.blue, sw: 2.5, title: t, lines: [l], tcol: C.ink, tsize: 14, lsize: 11.5 } : { fill: C.lgreen, stroke: C.teal, title: t, lines: [l], tsize: 14, lsize: 11.5 });
  });
  // confirmation line
  b += box(40, 456, 1020, 38, { fill: C.lgreen, stroke: C.teal, title: 'confirmation-handler  |  case-stream-publisher (live updates to the app)  |  query Lambdas', lines: [], tsize: 13 });
  // externals
  b += text(40, 526, 'EXTERNAL SERVICES', { size: 12, bold: true, col: C.line });
  b += box(40, 534, 1020, 40, { fill: '#FFFFFF', stroke: C.gline, dash: '5 4', title: 'Amazon Rekognition  |  Amazon Bedrock (Claude Sonnet 4.5)  |  AWS Location Service  |  Amazon S3  |  Slack API', lines: [], tsize: 13, bold: false });
  // legend
  b += `<rect x="560" y="512" width="16" height="14" rx="3" fill="${C.lblue}" stroke="${C.blue}" stroke-width="2"/>` + text(582, 524, 'changed by this project', { size: 12 });
  b += `<rect x="790" y="512" width="16" height="14" rx="3" fill="${C.lgreen}" stroke="${C.teal}" stroke-width="1.5"/>` + text(812, 524, 'unchanged (GRAD 695 system)', { size: 12 });
  return wrap(W, H, b);
}

// ---------- Figure 4: evaluation design
function design() {
  const W = 1100, H = 470;
  let b = '';
  b += text(W / 2, 30, 'Evaluation design: 16 cases, 16 scoring cells, one question', { anchor: 'middle', size: 18, bold: true, col: C.dark });
  b += box(30, 60, 270, 92, { fill: C.lgreen, stroke: C.teal, title: 'Set 1: SYN-01 to SYN-08', lines: ['8 cases, student-designed', 'annotations committed Oct 10'] });
  b += box(30, 168, 270, 92, { fill: C.lamber, stroke: C.amber, title: 'Set 2: SYN-09 to SYN-16', lines: ['8 cases, AI-written, student-approved', 'annotations committed Oct 25'] });
  b += arrow(300, 106, 352, 150); b += arrow(300, 214, 352, 170);
  b += box(354, 98, 250, 124, { fill: '#FFFFFF', stroke: C.gline, title: '12 informative cases', lines: ['one annotated best shelter,', 'at least two eligible shelters', '+ control SYN-16 (right in all cells)', 'excluded: SYN-06, 07, 08'], tsize: 15, lsize: 12 });
  b += arrow(604, 160, 640, 160);
  // grid
  const gx = 660, gy = 84, cw = 84, chh = 38;
  const cols = ['equal', 'v1', 'blend', 'top'], rows = ['F0', 'F1', 'F2', 'F3'];
  b += text(gx + 2 * cw + 20 - 10, 74, 'weighting method (4)', { size: 12.5, bold: true, col: C.line, anchor: 'middle' });
  cols.forEach((c, i) => { b += text(gx + 60 + i * cw + cw / 2 - 8, gy + 14, c, { anchor: 'middle', size: 12.5, bold: true }); });
  rows.forEach((r, j) => {
    b += text(gx + 24, gy + 28 + chh * (j + 1) - 12, r, { anchor: 'middle', size: 13, bold: true });
    cols.forEach((c, i) => { b += `<rect x="${gx + 60 + i * cw}" y="${gy + 28 + j * chh}" width="${cw - 4}" height="${chh - 4}" rx="4" fill="${C.lblue}" stroke="${C.blue}" stroke-width="1"/>`; });
  });
  b += text(gx + 24, gy + 14, 'formula (4)', { anchor: 'middle', size: 12.5, bold: true, col: C.line });
  b += text(gx + 60 + 2 * cw - 2, gy + 28 + chh * 4 + 20, 'each cell: top-scoring shelter = annotated best?', { anchor: 'middle', size: 12 });
  b += arrow(1045, 262, 1045, 330);
  b += box(30, 340, 330, 104, { fill: '#FFFFFF', stroke: C.gline, title: 'Fixed in every cell', lines: ['same hard constraints (vet, species)', 'same bids, same distances', 'recorded model output, replayed offline'], tsize: 14, lsize: 12 });
  b += box(390, 340, 330, 104, { fill: '#FFFFFF', stroke: C.gline, title: 'Decided before any result (git)', lines: ['annotations and pre-registration', 'committed before the first run', 'post-hoc work labelled as such'], tsize: 14, lsize: 12 });
  b += box(750, 332, 320, 124, { fill: C.lred, stroke: C.red, title: 'Outputs', lines: ['correct count out of 12 per cell, Wilson 95% interval', 'one-factor-swap winner-change rates', 'exact sign tests (uncorrected)', 'error analysis of every miss'], tsize: 14, lsize: 11.5 });
  b += arrow(720, 392, 750, 392);
  b += arrow(360, 392, 390, 392);
  return wrap(W, H, b);
}

// ---------- Figure 5: heatmap from the committed result file
function wilson(k, n, z = 1.96) {
  const p = k / n, d = 1 + z * z / n;
  const c = (p + z * z / (2 * n)) / d, h = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d;
  return [c - h, c + h];
}
function heatmap() {
  const a = JSON.parse(fs.readFileSync(path.join(REPO, 'eval/results/ablation.json'), 'utf8'));
  const N = a.summary.informativeCases, cor = a.summary.correct;
  const W = 1000, H = 520; let b = '';
  b += text(W / 2, 30, `Informative cases routed to the annotated best shelter (n = ${N})`, { anchor: 'middle', size: 18, bold: true, col: C.dark });
  const rows = [['F0', 'F0  production formula'], ['F1', 'F1  capacity counted once'], ['F2', 'F2  distance scale 10 km'], ['F3', 'F3  capacity once + 10 km']];
  const cols = [['equal', 'equal weights'], ['v1', 'v1 (LLM-written)'], ['blend', 'v2 blend'], ['top', 'v2 top']];
  const x0 = 270, y0 = 90, cw = 168, ch = 76;
  cols.forEach(([k, l], i) => { b += text(x0 + i * cw + cw / 2 - 4, y0 - 14, l, { anchor: 'middle', size: 13.5, bold: true }); });
  const shade = k => { // sequential single-hue ramp over 7..11
    const t = Math.max(0, Math.min(1, (k - 7) / 4));
    const lo = [230, 241, 236], hi = [31, 74, 58];
    return '#' + lo.map((v, i) => Math.round(v + (hi[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  rows.forEach(([r, l], j) => {
    b += text(x0 - 14, y0 + j * ch + ch / 2 + 5, l, { anchor: 'end', size: 13.5, bold: true });
    cols.forEach(([c], i) => {
      const k = cor[`${r}|${c}`]; const [lo, hi] = wilson(k, N);
      const fill = shade(k), dark = (k - 7) / 4 > 0.45;
      b += `<rect x="${x0 + i * cw}" y="${y0 + j * ch}" width="${cw - 6}" height="${ch - 6}" rx="6" fill="${fill}" stroke="#FFFFFF" stroke-width="1"/>`;
      b += text(x0 + i * cw + (cw - 6) / 2, y0 + j * ch + 34, `${k}/${N}`, { anchor: 'middle', size: 24, bold: true, col: dark ? '#FFFFFF' : C.ink });
      b += text(x0 + i * cw + (cw - 6) / 2, y0 + j * ch + 54, `${lo.toFixed(2)} to ${hi.toFixed(2)}`, { anchor: 'middle', size: 12, col: dark ? '#FFFFFF' : C.line });
    });
  });
  // callouts
  b += `<rect x="${x0 - 4}" y="${y0 - 4}" width="${cw * 4 - 2}" height="${ch - 2}" rx="8" fill="none" stroke="${C.red}" stroke-width="2.5"/>`;
  b += text(x0, y0 + 4 * ch + 22, 'Red outline: with the production formula, all four weighting methods tie, including equal weights.', { size: 13, col: C.red, bold: true });
  b += text(x0, y0 + 4 * ch + 46, 'Weighting methods separate only once capacity is counted once (rows F1 and F3). Intervals overlap in every row.', { size: 13 });
  b += text(40, H - 16, 'Source: eval/results/ablation.json (pre-registered run). Cell = cases where the raw top-scoring shelter equals the annotated best; interval = Wilson 95%. Darker = more cases correct.', { size: 11, col: C.line });
  return wrap(W, H, b);
}

(async () => {
  await save('f1-overview.png', overview());
  await save('f4-design.png', design());
  await save('f5-heatmap.png', heatmap());
})();
