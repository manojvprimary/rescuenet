// Builds the report: node build.js  (writes out/report.docx, converts to PDF, fills the contents page numbers, then copies both to docs/)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const {
  Document, Packer, Paragraph, TextRun, Footer, PageNumber, AlignmentType, TabStopType, LevelFormat,
} = require('docx');
const H = require('./helpers');
const content1 = require('./content1');
const content2 = require('./content2');
const content3 = require('./content3');
const FINAL = process.env.FINAL === '1';

const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

function makeCtx(prev) {
  const refs = {}; let f = 0, t = 0, ta = 0;
  return {
    refs,
    ref: key => (prev && prev[key]) || '??',
    fig: key => { f++; refs[key] = 'Figure ' + f; refs['count.fig'] = String(f); return refs[key]; },
    tbl: key => { t++; refs[key] = 'Table ' + t; refs['count.tbl'] = String(t + ta); return refs[key]; },
    tblA: (key, label) => { ta++; refs[key] = label; refs['count.tbl'] = String(t + ta); return label; },
  };
}

function tocParagraphs(headings, pagemap) {
  const out = [];
  for (const h of headings) {
    const pg = pagemap && pagemap[h.text] ? String(pagemap[h.text]) : '';
    out.push(new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: H.CONTENT_W, leader: 'dot' }],
      spacing: { after: 50, line: 250 },
      children: [new TextRun({ text: h.text, font: H.BODY, size: 21 }), new TextRun({ text: '\t' + pg, font: H.BODY, size: 21 })],
    }));
  }
  return out;
}

function buildDoc(prevRefs, pagemap, prevHeadings) {
  H.HEADINGS.length = 0;
  const ctx = makeCtx(prevRefs);
  const k1 = content1(ctx);
  const k2 = content2(ctx);
  const k3 = FINAL ? content3(ctx) : [];
  const heads = H.HEADINGS.filter(h => h.level === 1);
  let children = [...k1, ...k2, ...k3];
  children = children.flatMap(c => c === '__TOC__' ? tocParagraphs(prevHeadings || heads, pagemap) : [c]);
  const doc = new Document({
    creator: 'Manoj Venkatachalaiah', title: FINAL ? 'Calibrated Multi-Factor Case Routing for RescueNet: Final Technical Evidence Report' : 'Calibrated Multi-Factor Case Routing for RescueNet: Revised Draft of the Final Technical Report',
    description: FINAL ? 'CISC 699 Final Applied Project, final package' : 'CISC 699 Assignment 12, Hard Stop 6 Submission',
    styles: {
      default: { document: { run: { font: H.BODY, size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: H.SANS, size: 30, bold: true, color: H.COL.dark }, paragraph: { spacing: { before: 360, after: 140 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: H.SANS, size: 24, bold: true, color: H.COL.dark }, paragraph: { spacing: { before: 240, after: 90 }, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: H.SANS, size: 21, bold: true, color: H.COL.dark }, paragraph: { spacing: { before: 160, after: 90 }, outlineLevel: 2 } },
      ],
    },
    numbering: H.numberingConfig,
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1200, left: 1440, right: 1440 } } },
      footers: { default: new Footer({ children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: (FINAL ? 'RescueNet final package' : 'RescueNet revised draft') + ' | Manoj Venkatachalaiah | CISC 699 | Page ', font: H.SANS, size: 16, color: H.COL.grey }), new TextRun({ children: [PageNumber.CURRENT], font: H.SANS, size: 16, color: H.COL.grey })],
      })] }) },
      children,
    }],
  });
  return { doc, refs: ctx.refs, heads };
}

async function write(doc, file) { fs.writeFileSync(file, await Packer.toBuffer(doc)); }
function toPdf(file) {
  execSync(`soffice --headless --convert-to pdf --outdir "${OUT}" "${file}"`, { stdio: 'ignore', timeout: 240000 });
}
function pageTexts(pdf) {
  const n = parseInt(execSync(`pdfinfo "${pdf}" | grep Pages | awk '{print $2}'`).toString().trim(), 10);
  const pages = [];
  for (let i = 1; i <= n; i++) pages.push(execSync(`pdftotext -f ${i} -l ${i} -layout "${pdf}" -`).toString().replace(/\s+/g, ' '));
  return pages;
}
function makePageMap(pdf, heads) {
  const pages = pageTexts(pdf);
  const tocPage = pages.findIndex(t => /Contents/.test(t) && /Appendix D/.test(t)); // page that lists the contents
  const map = {};
  for (const h of heads) {
    const needle = h.text.replace(/\s+/g, ' ');
    for (let i = 0; i < pages.length; i++) {
      if (i === tocPage) continue;
      if (pages[i].includes(needle)) { map[h.text] = i + 1; break; }
    }
  }
  return { map, tocPage: tocPage + 1, total: pages.length };
}

(async () => {
  const f = path.join(OUT, 'report.docx');
  // pass 1: collect figure and table numbers
  let r = buildDoc(null, null, null);
  // pass 2: numbers resolved, contents page without page numbers
  r = buildDoc(r.refs, null, r.heads);
  await write(r.doc, f); toPdf(f);
  const heads = r.heads;
  // pass 3: contents page with page numbers from the rendered PDF
  const pm = makePageMap(path.join(OUT, 'report.pdf'), heads);
  const missing = heads.filter(h => !pm.map[h.text]);
  if (missing.length) console.log('WARNING headings not found in PDF:', missing.map(h => h.text));
  r = buildDoc(r.refs, pm.map, heads);
  await write(r.doc, f); toPdf(f);
  const pm2 = makePageMap(path.join(OUT, 'report.pdf'), heads);
  const same = heads.every(h => pm.map[h.text] === pm2.map[h.text]);
  console.log('pages:', pm2.total, '| contents on page', pm2.tocPage, '| page map stable:', same);
  console.log('figures:', r.refs['count.fig'], 'tables:', r.refs['count.tbl']);
  fs.writeFileSync(path.join(OUT, 'pagemap.json'), JSON.stringify(pm2.map, null, 1));
  // publish: copy the finished files next to the other submissions in docs/
  const docs = path.join(process.env.RESCUENET_REPO || path.resolve(__dirname, '..', '..', '..'), 'docs');
  const outName = FINAL ? 'CISC699_Final_Technical_Evidence_Report' : 'CISC699_HardStop6_Revised_Report';
  fs.copyFileSync(f, path.join(docs, outName + '.docx'));
  fs.copyFileSync(path.join(OUT, 'report.pdf'), path.join(docs, outName + '.pdf'));
  console.log('wrote docs/' + outName + '.docx and .pdf');
})().catch(e => { console.error(e); process.exit(1); });
