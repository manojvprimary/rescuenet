# Sprint 7 evidence (Hard Stop 6): revised scoring formula

Responds to Dr. Shaalan's Full Draft feedback, priority 2 (correct the capacity-scoring problem and test safety).

**This is a post-hoc check.** It was made after the pre-registered results (`eval/results/ablation.json`, hash `45369f37a0ab9a73839786df69899be8d87f1b474a17d964218dcd2fe2af947b`) were known, on the same 12 informative synthetic cases, with one annotator. It does not replace those results and is not independent validation.

Reproduce (deterministic, no AWS):

```bash
npx ts-node scripts/compare-formulas.ts          # writes formula-comparison.json, prints the table and a result hash
npx jest test/formula.test.ts                    # 48 tests: flag, eligibility, five regression cases, malformed classifier output
npm test                                         # 185 tests in 11 suites (172 in 9 suites when this folder was written; the independent-annotation kappa tests and the arbitrator handler tests were added after)
```

What `formula-comparison.json` shows (production code paths in `lambda/shared/match.ts`, same inputs):

| weighting | production | revised scoring only (F1) | revised formula (scoring + open-slot rule) | zero-slot awards (production / scoring only / revised) |
|---|---|---|---|---|
| equal | 7/12 | 7/12 | 7/12 | 0 / 0 / 0 |
| v1 | 7/12 | 9/12 | 10/12 | 0 / 1 / 0 |
| blend | 7/12 | 10/12 | 11/12 | 0 / 1 / 0 |
| top | 7/12 | 10/12 | 11/12 | 0 / 1 / 0 |

The script exits with an error if its production and scoring-only winners differ from the pre-registered F0 and F1 cells anywhere (parity check).

Findings:
- Counting capacity once is not enough on its own. Under v1, blend and top weights it moves SYN-04 from a farther shelter to the shelter with **no open slots** (SYN-04, shelter A). The open-slot rule removes that award; with it no case in any cell goes to a shelter without capacity.
- Capacity double counting is a consistent contributor to the five misses, not the sole cause: SYN-11 flips only under the 10 km scale (F3), and SYN-04 is fixed only when the eligibility rule is added.
- The flag `SCORING_FORMULA` defaults to `production`. Nothing is deployed.
