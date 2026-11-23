import { cohensKappa } from '../eval/kappa';

const rep = (a: string, b: string, n: number) => Array.from({ length: n }, () => [a, b]);

describe("Cohen's kappa", () => {
  it('matches the textbook 2 x 2 example (agreement 0.70, chance 0.50, kappa 0.40)', () => {
    const pairs = [...rep('yes', 'yes', 20), ...rep('yes', 'no', 5), ...rep('no', 'yes', 10), ...rep('no', 'no', 15)];
    const r = cohensKappa(pairs.map(p => p[0]), pairs.map(p => p[1]));
    expect(r.n).toBe(50); expect(r.agreement).toBeCloseTo(0.7, 12); expect(r.kappa).toBeCloseTo(0.4, 12);
  });
  it('is 1 for identical raters and about 0 or below for chance-level disagreement', () => {
    const a = ['A', 'B', 'A', 'B'];
    expect(cohensKappa(a, a).kappa).toBeCloseTo(1, 12);
    expect(cohensKappa(a, ['B', 'A', 'B', 'A']).kappa).toBeCloseTo(-1, 12);
  });
  it('is undefined when both raters use one category, and empty input gives n = 0', () => {
    expect(cohensKappa(['A', 'A'], ['A', 'A']).kappa).toBeNull();
    expect(cohensKappa([], []).n).toBe(0);
  });
  it('rejects arrays of different length', () => { expect(() => cohensKappa(['A'], [])).toThrow(); });
});
