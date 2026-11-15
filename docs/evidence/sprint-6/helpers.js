// Document helpers for the full-draft report (docx-js).
const fs = require('fs');
const {
  Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType,
  HeadingLevel, ImageRun, PageBreak, LevelFormat, TabStopType, VerticalAlign,
} = require('docx');

const BODY = 'Times New Roman', SANS = 'Arial', MONO = 'Courier New';
const COL = { dark: '1F4A3A', teal: '2D6A55', band: 'F2F7F4', line: 'B7C9C0', grey: '5A6B7B', amber: 'FDF1DA', red: 'FBE4E1', blue: 'E3EDF9', code: 'F3F5F4' };
const CONTENT_W = 9360; // US Letter, 1 inch margins

// inline markup: **bold**, *italic*, `code`
function runs(text, o = {}) {
  const font = o.font || BODY, size = o.size || 22, color = o.color;
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
  let last = 0, m;
  const mk = (t, extra = {}) => new TextRun({ text: t, font, size, color, bold: o.bold, italics: o.italics, ...extra });
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(mk(text.slice(last, m.index)));
    const tok = m[0];
    if (tok.startsWith('**')) out.push(mk(tok.slice(2, -2), { bold: true }));
    else if (tok.startsWith('`')) out.push(mk(tok.slice(1, -1), { font: MONO, size: Math.max(size - 2, 15) }));
    else out.push(mk(tok.slice(1, -1), { italics: true }));
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(mk(text.slice(last)));
  return out;
}

const P = (text, o = {}) => new Paragraph({
  children: runs(text, o), alignment: o.align || AlignmentType.LEFT,
  spacing: { after: o.after ?? 120, before: o.before ?? 0, line: o.line ?? 268 },
  keepNext: o.keepNext, indent: o.indent, pageBreakBefore: o.pageBreakBefore,
});

const HEADINGS = [];
const heading = (level, text, o = {}) => { HEADINGS.push({ level: level === HeadingLevel.HEADING_1 ? 1 : level === HeadingLevel.HEADING_2 ? 2 : 3, text }); return new Paragraph({
  heading: level, pageBreakBefore: o.pageBreakBefore, keepNext: true,
  spacing: { before: o.before ?? (level === HeadingLevel.HEADING_1 ? 360 : level === HeadingLevel.HEADING_2 ? 240 : 160), after: o.after ?? (level === HeadingLevel.HEADING_1 ? 140 : 90) },
  children: [new TextRun({ text, font: SANS, bold: true, color: COL.dark, size: level === HeadingLevel.HEADING_1 ? 30 : level === HeadingLevel.HEADING_2 ? 24 : 21 })],
}); };
const H1 = (t, o) => heading(HeadingLevel.HEADING_1, t, o);
const H2 = (t, o) => heading(HeadingLevel.HEADING_2, t, o);
const H3 = (t, o) => heading(HeadingLevel.HEADING_3, t, o);

const bullet = (text, o = {}) => new Paragraph({
  numbering: { reference: 'bul', level: o.level || 0 }, children: runs(text, o),
  spacing: { after: o.after ?? 70, line: 265 },
});
const numbered = (text, ref = 'num', o = {}) => new Paragraph({
  numbering: { reference: ref, level: 0 }, children: runs(text, o), spacing: { after: o.after ?? 70, line: 265 },
});

const border = c => ({ style: BorderStyle.SINGLE, size: 4, color: c });
const cellBorders = { top: border(COL.line), bottom: border(COL.line), left: border(COL.line), right: border(COL.line) };

function table(widths, head, rows, o = {}) {
  const size = o.size || 17;
  const total = widths.reduce((a, b) => a + b, 0);
  const keepAll = o.keep !== undefined ? o.keep : rows.length <= 8 && head !== null;
  const mkCell = (txt, i, hdr, ri) => {
    const paras = (Array.isArray(txt) ? txt : [txt]).map(t =>
      new Paragraph({ children: runs(String(t), { font: SANS, size, bold: hdr, color: hdr ? 'FFFFFF' : undefined }), spacing: { after: 30, line: 240 }, keepNext: keepAll && ri < rows.length - (hdr ? 0 : 1) ? true : undefined, alignment: o.align && o.align[i] ? o.align[i] : AlignmentType.LEFT }));
    return new TableCell({
      children: paras, width: { size: widths[i], type: WidthType.DXA }, borders: cellBorders, verticalAlign: VerticalAlign.TOP,
      shading: hdr ? { fill: COL.dark, type: ShadingType.CLEAR, color: 'auto' } : (o.fills && o.fills[ri] ? { fill: o.fills[ri], type: ShadingType.CLEAR, color: 'auto' } : (ri % 2 === 1 ? { fill: COL.band, type: ShadingType.CLEAR, color: 'auto' } : undefined)),
      margins: { top: 50, bottom: 40, left: 90, right: 90 },
    });
  };
  const trs = [];
  if (head) trs.push(new TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => mkCell(h, i, true, 0)) }));
  rows.forEach((r, ri) => trs.push(new TableRow({ cantSplit: true, children: r.map((c, i) => mkCell(c, i, false, ri)) })));
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths, rows: trs });
}

// one-cell shaded call-out box
function callout(title, paras, fill = COL.band, edge = COL.teal) {
  const kids = [];
  if (title) kids.push(new Paragraph({ children: runs(title, { font: SANS, size: 19, bold: true, color: COL.dark }), spacing: { after: 70 } }));
  paras.forEach(p => kids.push(typeof p === 'string' ? new Paragraph({ children: runs(p, { font: BODY, size: 21 }), spacing: { after: 70, line: 260 } }) : p));
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W],
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      children: kids, width: { size: CONTENT_W, type: WidthType.DXA },
      shading: { fill, type: ShadingType.CLEAR, color: 'auto' },
      borders: { top: border(edge), bottom: border(edge), right: border(edge), left: { style: BorderStyle.SINGLE, size: 24, color: edge } },
      margins: { top: 110, bottom: 80, left: 180, right: 160 },
    })] })],
  });
}

const code = lines => (Array.isArray(lines) ? lines : [lines]).map((l, i, a) => new Paragraph({
  children: [new TextRun({ text: l === '' ? ' ' : l, font: MONO, size: 16 })],
  spacing: { after: i === a.length - 1 ? 140 : 0, line: 235 },
  shading: { fill: COL.code, type: ShadingType.CLEAR, color: 'auto' }, indent: { left: 180, right: 120 },
  keepLines: true, keepNext: i < a.length - 1,
}));

const gap = (after = 100) => new Paragraph({ children: [], spacing: { after } });

function pngSize(file) { // read IHDR
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
function figure(file, widthIn, captionRuns) {
  const { w, h } = pngSize(file);
  const pxW = Math.round(widthIn * 96), pxH = Math.round(pxW * h / w);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: pxW, height: pxH }, altText: { title: 'figure', description: 'figure', name: 'figure' } })] }),
    new Paragraph({ children: captionRuns, spacing: { after: 200, line: 250 }, alignment: AlignmentType.LEFT }),
  ];
}
const capRuns = (label, text) => [...runs(label + ' ', { font: SANS, size: 17, bold: true, color: COL.dark }), ...runs(text, { font: SANS, size: 17, color: '333333' })];
const tcap = (label, text) => new Paragraph({ children: capRuns(label, text), keepNext: true, spacing: { before: 140, after: 70, line: 250 } });
const note = (text) => new Paragraph({ children: runs(text, { font: SANS, size: 16, color: COL.grey }), spacing: { before: 50, after: 160, line: 240 } });

const numberingConfig = {
  config: [
    { reference: 'bul', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } }] },
    ...['num', 'num2', 'num3', 'num4', 'num5'].map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] })),
  ],
};

module.exports = { HEADINGS, P, H1, H2, H3, bullet, numbered, table, callout, code, gap, figure, capRuns, tcap, note, runs, numberingConfig, BODY, SANS, MONO, COL, CONTENT_W, PageBreak, Paragraph, TextRun, AlignmentType, TabStopType };
