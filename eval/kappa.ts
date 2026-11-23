// Agreement statistics for the independent-annotator check (instructor feedback, priority 1). Pure and deterministic.

/** Cohen's kappa for two raters over nominal categories. Returns null when chance agreement is 1 (kappa undefined). */
export function cohensKappa(a: string[], b: string[]): { n: number; agreement: number; kappa: number | null } {
  if (a.length !== b.length) throw new Error('rater arrays must be the same length');
  const n = a.length;
  if (n === 0) return { n: 0, agreement: 0, kappa: null };
  const cats = Array.from(new Set([...a, ...b]));
  const po = a.filter((x, i) => x === b[i]).length / n;
  const pe = cats.reduce((s, c) => s + (a.filter(x => x === c).length / n) * (b.filter(x => x === c).length / n), 0);
  return { n, agreement: po, kappa: pe >= 1 ? null : (po - pe) / (1 - pe) };
}
