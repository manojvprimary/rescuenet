# Changelog

Format: newest first. Versions are git tags. Each entry lists what changed and what was deliberately not changed.

## Unreleased (final package, 2026-12-06)

### Added
- Report Section 12 (rubric map, resource evaluation, complexity and failure-path analysis, requirement-to-test matrix, quality-of-life analysis, provenance) and the final report `docs/CISC699_Final_Technical_Evidence_Report.{docx,pdf}`, built with `FINAL=1 node build.js` from `docs/evidence/sprint-6/`.
- `test/needs-profile.test.ts` gains 4 tests for the text-aware fallback paths; `test/arbitrator.test.ts`: 9 handler-level tests (missing needs profile escalates; profile arriving during the retry scores normally; present at once; no bids; every bid fails a hard constraint; the bid window opens exactly once under two simultaneous bids; the losing bid does not open a window; other DynamoDB errors are re-thrown).
- `docs/evidence/final/`: jest results (189 of 189), type-check output and the offline comparison output from the 2026-12-06 re-run.
- KI-25 (the arbitrator scored with no hard constraints when the needs profile was missing) and KI-26 (possible duplicate bid window), found by reading the code. Both are fixed (see Changed).
- AI log Entry 34.
- GitHub release `v1.0.0-final` with `rescuenet-final-evidence.zip` attached; the report, README and Appendix A point to it (the submission accepts one PDF).

### Changed
- **Application code (three changes made after the evidence runs, none deployed). Changes (1) and (2) are in `lambda/arbitrator/index.ts`:** (1) KI-25: a case is escalated when the needs profile is still missing after the 4 s retry, instead of being scored with a default profile that had no hard constraints; the unused `defaultProfile()` was removed. (2) KI-26: the bid window is opened with one conditional update (`attribute_not_exists(bidWindowScheduled)`) instead of a read followed by an unconditional write, so two simultaneous bids cannot open two windows. (3) KI-23 / B-14: the rule-based comparison classifier (`ruleBasedProbabilities`, `ruleBasedHardConstraints`, and through them the ablation's fixed constraints and the harness fallback) and the v1 default profile in `lambda/needs-profile/index.ts` now read injury words in the report text through `hasInjuryCue`, as the v2 failure path already did. **No result, fixture, annotation or hash changed:** the pre-registered ablation hash `45369f37…`, the post-hoc hash `fe3c7416…` and the comparison hash `4889003d…` were re-run and are identical.
- `KNOWN_ISSUES.md` header and KI-03 (resolved 2026-10-18); `README.md` (final-package section, current test counts); `docs/evidence/sprint-7/README.md` (test count).

### Not changed (deliberately)
- No application code, fixture, annotation, AHP judgment or pre-registered result file. The revised formula and the fail-safe remain off by default and undeployed.

## Hard Stop 6 work (2026-11-18) — responding to Full Draft feedback

### Added
- `SCORING_FORMULA` flag (`production` default, `capacity-once`): capacity counts once in the score and a bid with no open slot is rejected before ranking (`lambda/shared/match.ts`, wired in `lambda/arbitrator/index.ts`, default set in `lib/stacks/lambda-stack.ts`). Off by default; not deployed.
- Failed-classifier fail-safe in the v2 path: free-text injury cues, a vet requirement, and the highest-severity (INJURED_CRITICAL) fallback vector (`failSafeArchetype`, `failSafeHardConstraints`, optional `fallback` argument to `deriveWeights`).
- `test/formula.test.ts` (48 tests) and three handler tests; `scripts/compare-formulas.ts` and `docs/evidence/sprint-7/formula-comparison.json` (post-hoc before/after on the 12 informative cases).

### Changed
- One existing test: a failed classifier on an injured report now expects the INJURED_CRITICAL vector (it expected STABLE_ROUTINE). Affects only `WEIGHTING_MODE=blend|top` on failure, and only when an injury cue is present.

### Not changed (deliberately)
- The production arithmetic when the flag is off (the 216-comparison oracle test still passes), `eval/results/ablation.json` and its hash `45369f37a0ab9a73…`, fixtures and annotations.

---

## v0.5.0-results (2026-11-01) — CISC 699 Results and Limitations Memo

### Added
- `scripts/error-analysis.ts` and `docs/evidence/sprint-5/`: per-case score gaps for the five production-formula misses under every formula (v2 blend weights), plus the two memo figures.
- `docs/CISC699_Results_and_Limitations_Memo.docx`, AI log entries 26 and 27, and a Week 9 engineering-log entry.

### Not changed (deliberately)
- The production scoring formula, the deployed system, fixtures and annotations. The memo records the findings (all five misses are a farther, roomier shelter outranking a nearer one); the fix is still pending.

## v0.4.0-ablation (2026-10-25) — CISC 699 Hard Stop 4

### Added
- `eval/fixtures-set2/` and `eval/annotations-set2.json`: eight new cases, committed before any run.
- `docs/ABLATION_PREREGISTRATION.md`, `eval/ablation.ts`, `scripts/run-ablation.ts`: the 4x4 formula-by-weighting ablation, exact sign test, Wilson intervals; 14 tests.
- `eval/frozen-v1-set2/`, set-2 recorded classifier output: 32 live calls.
- `scripts/capture-evidence-ablation.sh` and `docs/evidence/sprint-4/`: clean-clone evidence, repeat-run hashes, annotation-approval record.
- `docs/STUDENT_REVIEW_GUIDE.md`: questions for the student-led code review.

### Not changed (deliberately)
- The production scoring formula and the deployed system. The ablation compares variants offline; nothing was promoted.

## v0.3.0-midpoint (2026-10-21) — CISC 699 Midpoint Demo and Adjustment Memo

### Added
- `scripts/demo-e2e.sh`: live end-to-end demo for the current tier-1 + tier-2 Slack architecture (replaces the stale `scripts/demo.sh`).
- `scripts/demo-v2-live.ts`: one real Bedrock classification through the v2 weighting and production scoring, no deployment.
- `scripts/measure-v2.py`: latency / error / rollback measurement across `WEIGHTING_MODE` values.
- `docs/evidence/sprint-3/`: pre-deploy snapshot, scrubbed deploy summary, measurement results.

### Changed
- **Deployed** the `RescueNetLambda` stack (13 functions: current code and the `WEIGHTING_MODE` environment variable, default `llm`). Behaviour is unchanged by default; v2 is selectable by setting the variable.

### Not changed (deliberately)
- `WEIGHTING_MODE` stays `llm`: v2 is not promoted. The API stack was not deployed.

## v0.2.0-validation (2026-10-11) — CISC 699 Hard Stop 3

### Added
- `lambda/shared/ahp.ts`: AHP arithmetic (row-average weights as designed, power-iteration eigenvector as cross-check, lambda_max, CI, CR with the verified RI table for n = 1-5, one-step perturbations). 18 tests against independently computed reference values.
- `lambda/shared/match.ts`, `geo.ts`: the arbitrator's scoring and haversine moved into pure modules so the harness uses the exact production arithmetic. A 216-combination oracle test compares them with a verbatim copy of the original code.
- `lambda/shared/needs-classifier.ts`: v2 classifier prompt and strict response parser, `WEIGHTING_MODE` parser, a rule-based comparison classifier, and the v1 prompt moved verbatim (golden-file test).
- `lambda/needs-profile`: `WEIGHTING_MODE` = `llm` (default, unchanged) | `blend` | `top`. In `blend`/`top` the model returns archetype probabilities at temperature 0 and weights are derived in code; any failure lands on the STABLE_ROUTINE AHP vector; the stored profile gains `archetypeProbabilities`, `weightsVersion`, `weightingMode`, `usedFallback`.
- `eval/`: 8 hand-authored synthetic fixtures and their annotations (committed first, `fdb6171`), harness, sensitivity check, AHP judgment store, 7 frozen v1 profiles, recorded live classifier output.
- `scripts/`: `run-eval`, `compare-v1-v2`, `run-sensitivity`, `ahp-elicit`, `ahp-adopt`, `ahp-build-vectors`, `bedrock-eval` (live, billed), `capture-evidence.sh`.
- `lambda/shared/ahp-weights.json`: v1 vectors built from the adopted judgments (all three CR < 0.10).
- 72 new tests (36 -> 108).

### Changed
- `lambda/arbitrator/index.ts`: imports scoring and eligibility from `match.ts`. Same arithmetic; the only visible difference is the log line for an excluded bid now names the failed constraint set generically.
- `lib/stacks/lambda-stack.ts`: adds `WEIGHTING_MODE: 'llm'` to the shared Lambda environment (no behaviour change; nothing deployed).
- `lambda/shared/utils.ts`: `haversineKm` re-exported from `geo.ts`; `NeedsProfile` gains four optional audit fields.

### Not changed (deliberately)
- Nothing deployed; the live pipeline is untouched and `WEIGHTING_MODE` stays `llm`.
- Scoring constants (`/5`, `/120`, `/30`), the freshness table, and the fixtures/annotations committed before the first run.

## v0.1.0-baseline (2026-10-03) — CISC 699 Implementation Sprint I

Baseline for comparing all later sprints against.

### Added
- Jest 29 + ts-jest; `npm test` (36 tests), `npm run typecheck`, `npm run smoke`, `npm run synth`.
- `lambda/shared/weights.ts`: pure, deterministic case-specific weight derivation (convex blend of per-archetype AHP vectors; fallback to the STABLE_ROUTINE vector on invalid classifier output; optional top-archetype mode). Not yet wired into `needs-profile`.
- `lambda/shared/ahp-weights.json`: vectors per archetype, **placeholder equal weights** pending the Week 6 AHP elicitation.
- `lambda/shared/scoring.ts`: `speciesMatchScore` and `extractCaseSpecies`, extracted from the arbitrator so they are testable.
- `scripts/smoke-weights.ts`: runnable smoke test.
- `.nvmrc` (Node 20) and `engines` in `package.json`.
- `CONTRIBUTING.md`, `KNOWN_ISSUES.md`, `docs/RISK_LOG.md`, `docs/ARCHITECTURE_NOTES.md`, this changelog.

### Changed
- `lambda/arbitrator/index.ts`: the species factor now checks that the shelter's accepted list contains the case's species, instead of only checking that a list exists (fixes issue #1). Six-line diff; `cdk synth` still succeeds. Not deployed.
- `package.json`: added `ts-node` as a declared devDependency (it was previously fetched from the network by `npx` on every run, including by `cdk.json`'s app command).

### Not changed (deliberately)
- No deployment, no change to the live AWS account, no change to `needs-profile`, the mobile app, or any CDK stack.
- Hand-picked normalization constants (`/5`, `/120`, `/30`) and the freshness table are untouched (out of scope this term).

## Earlier history
- 2026-10-04: repository made public after a secrets scan of all 19 commits (no keys or tokens found). Known soft exposures: one AWS account ID in the Hard Stop 2 document, and two Slack channel IDs in `lib/constants.ts`; neither is a credential.
- 2026-09-13: private GitHub remote created and pushed; issues #1-#3 opened.
- Initial commit `a352707`: full RescueNet codebase from ISEM 502 / GRAD 695.
