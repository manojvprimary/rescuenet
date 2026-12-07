# Final package evidence (2026-12-06)

Outputs of the re-run made for the final package. Nothing in this folder changes a result; it records that the committed code still produces them.

| File | What it is | How it was made |
|---|---|---|
| `jest-results.json` | All tests: 185 passed, 0 failed, 11 suites | `npx jest --json --outputFile=docs/evidence/final/jest-results.json` |
| `typecheck.txt` | `tsc --noEmit` output and exit code (0) | `npx tsc --noEmit` |
| `compare-formulas-output.txt` | Offline before/after comparison and its result hash `4889003d…0c2f9` | `npx ts-node scripts/compare-formulas.ts` |

The pre-registered ablation was also re-run to a scratch path and its result hash (`45369f37…947b`) matched the committed `eval/results/ablation.json`.

Environment: Node v25.9.0 locally (the Lambda runtime is Node 20; clean-clone runs under Node 20.20.2 are in `docs/evidence/sprint-2/` and `sprint-4/`), commit `d908829` plus the uncommitted final-package edits.

The report's Section 12.4 reads `jest-results.json` and stops the build if a test it names is missing or not passing.
