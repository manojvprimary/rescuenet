// Part 2: Sections 6 to 11, references, appendices.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const H = require('./helpers');
const { P, H1, H2, H3, bullet, numbered, table, callout, code, gap, figure, capRuns, tcap, note, runs, Paragraph, TextRun, AlignmentType, COL, SANS, BODY } = H;
const REPO = process.env.RESCUENET_REPO || path.resolve(__dirname, '..', '..', '..');   // repository root, found relative to this file
const FIG = f => path.join(__dirname, 'fig', f);
const J = f => JSON.parse(fs.readFileSync(path.join(REPO, f), 'utf8'));

module.exports = function content2(ctx) {
  const R = ctx.ref;
  const k = [];
  const abl = J('eval/results/ablation.json');
  const err = J('docs/evidence/sprint-5/error-analysis.json');
  const cor = abl.summary.correct;

  // ---- numbers asserted against the committed result files (the build stops if any differ)
  assert.strictEqual(abl.summary.informativeCases, 12);
  ['equal', 'v1', 'blend', 'top'].forEach(m => assert.strictEqual(cor['F0|' + m], 7));
  assert.deepStrictEqual([cor['F1|equal'], cor['F1|v1'], cor['F1|blend'], cor['F1|top']], [7, 9, 10, 10]);
  assert.deepStrictEqual([cor['F2|equal'], cor['F2|v1'], cor['F2|blend'], cor['F2|top']], [7, 8, 8, 9]);
  assert.deepStrictEqual([cor['F3|equal'], cor['F3|v1'], cor['F3|blend'], cor['F3|top']], [8, 10, 11, 11]);
  assert.strictEqual(abl.summary.weightSwapPairs, 288);
  assert.strictEqual(Math.round(abl.summary.weightSwapDiffRate * 1000) / 10, 11.1);
  assert.strictEqual(Math.round(abl.summary.formulaSwapDiffRate * 1000) / 10, 20.8);
  assert.strictEqual(abl.summary.casesWhereWeightsChangeWinner, 6);
  assert.strictEqual(abl.summary.casesWhereFormulaChangesWinner, 6);
  assert.strictEqual(abl.summary.controlsAllCorrect, true);
  assert.strictEqual(err.length, 5);
  assert.ok(err.every(e => e.capacityOverProximity === true), 'all 5 misses must be capacity-over-proximity');
  assert.deepStrictEqual(err.map(e => e.id), ['SYN-01', 'SYN-04', 'SYN-05', 'SYN-11', 'SYN-12']);

  // ---------------- 6. Implementation
  k.push(H1('6. Implementation'));
  k.push(H2('6.1 Code organization'));
  k.push(P("The system is a TypeScript AWS CDK backend (Node 20 on Lambda, strict type checking) with an Expo mobile client. The routing work lives in a small number of pure, AWS-free modules so that exactly the production arithmetic can be tested and replayed offline. " + R('t.modules') + " lists them with their tests."));
  k.push(tcap(ctx.tbl('t.modules') + '.', 'Modules built or changed for this project'));
  k.push(table([2750, 4310, 2300], ['Module', 'Role', 'Tests'], [
    ['`lambda/shared/match.ts`', 'Production scoring extracted verbatim from the arbitrator (eligibility, `computeMatchScore`, ranking) so the harness scores cases with the exact production arithmetic. Since the full draft it also holds the `SCORING_FORMULA` option (`production` default, `capacity-once`) and the open-slot eligibility rule.', '`match.test.ts`: oracle comparison with a verbatim copy of the original on 216 combinations of bid, species and weights (all identical); `formula.test.ts`: 48 tests (Section 6.5)'],
    ['`lambda/shared/scoring.ts`', 'Species extraction and the membership-based species score (SC1).', '`scoring.test.ts`: 9, including a mutation check'],
    ['`lambda/shared/ahp.ts`, `ahp-weights.json`', 'AHP arithmetic: pairwise matrix, weights, λmax, CI, CR; the three adopted vectors with a version string.', '`ahp.test.ts`: 18'],
    ['`lambda/shared/weights.ts`', 'Pure blend of archetype vectors; vector validation; STABLE_ROUTINE fallback; `weightsVersion`.', '`weights.test.ts`: 27, including property tests (sums to 1, bounds, one-hot)'],
    ['`lambda/shared/needs-classifier.ts`', 'Classifier prompt, strict response parser, `WEIGHTING_MODE` parsing, and the original v1 prompt.', '`needs-profile.test.ts`: 26, including golden files that pin the v1 prompt byte for byte, and handler tests with Bedrock mocked'],
    ['`lambda/needs-profile`, `lambda/arbitrator`', 'Handler wiring behind the flag; arbitrator now calls the pure scoring module.', 'Covered through the modules above'],
    ['`eval/harness.ts`, `ablation.ts`, `sensitivity.ts`, `ahp-store.ts`', 'Replay harness with a documented tie rule; the formula × weighting grid; one-step sensitivity; storage of the judgments.', '`harness.test.ts`, `ablation.test.ts`, `sensitivity.test.ts`'],
    ['`scripts/`', 'Runners for the evaluation, ablation, sensitivity, comparison, error analysis, the post-hoc before/after formula comparison (`compare-formulas.ts`), the billed classifier run, and the clean-clone evidence capture.', 'Outputs are the committed result files'],
  ], { size: 16, keep: false }));
  k.push(gap(80));
  k.push(P("The full suite is now 189 tests in 11 suites (122 in 8 at the full draft): 50 new tests and one changed test for the formula work (Section 6.5) 4 for the agreement calculation (Section 7.7) and 9 for the arbitrator handler (KI-25 and KI-26, Section 12.4). The previous count was re-run on 2026-11-15, and the current count is re-run for this revision (Appendix A). Two checks make a green result meaningful rather than assumed: the scoring oracle test described above, and the golden files that pin the v1 prompt to the pre-change handler. Most of the pipeline outside these modules has no automated tests (KI-04); the evidence for those components is the deployed measurement in Section 8.5."));
  k.push(H2('6.2 Toolchain and reproducibility'));
  k.push(P("Lambda runs Node 20 while the development machine defaults to Node 25.9, so a result could pass locally and differ in production. Every evidence capture therefore clones the committed repository into a temporary directory and runs the checks under Node 20.20.2, writing exit codes from the script rather than typing them. The check covers install from the lockfile, type-check, the test suite, a smoke test, the AHP consistency check, three repeated runs of each evaluation with identical result hashes, and a comparison of the annotation hash with the first commit that added it. Two warnings are recorded rather than hidden: `npm audit` reports 37 advisories, all test-time except one in a bundled CDK dependency (KI-15), and `cdk synth` was not verified on a machine without my AWS configuration (KI-06)."));
  k.push(H2('6.3 Deployment behind a flag'));
  k.push(P("The v2 path was deployed to the existing AWS account on 2026-10-18 behind `WEIGHTING_MODE`, with the default left at `llm` so production behavior is unchanged. The arbitrator’s scoring call goes through the pure module, whose behavior is pinned to the original. Section 8.5 reports what was measured on the deployed pipeline. The v2 mode has not been promoted to the default, and I do not recommend promoting it until the formula problem in Section 8.3 is addressed. The corrected formula (Section 6.5) exists behind a second flag, `SCORING_FORMULA`, whose default is `production`; it is not deployed."));
  k.push(H2('6.4 Engineering problems and how they were handled'));
  k.push(table([3500, 5860], ['Problem', 'How it was found and handled'], [
    ['A fixture (SYN-04) contains a zero-slot bid that the tier-1 agent never sends in production (KI-21)', 'Found from the ablation output, where the empty shelter won under capacity-once formulas. Confirmed in the tier-1 agent code. The fixture was left unchanged because it was pre-registered, and a labelled post-hoc variant without such bids was added (Section 8.2).'],
    ['The harness computed the expected winner for the fault-injection case without the tie rule that the actual winner used', 'A test failed; both now share one function. No annotation or fixture was touched.'],
    ['The first clean-clone capture printed empty hash lines with exit code 1', 'Found by reading the captured output, not trusting the exit code. Cause: an absolute output path joined onto the repository path, then a nested `npx` under Node 20. The script was fixed and re-run on the final commit.'],
    ['A raw-score metric was added after the first results showed two cases won only through the near-tie rule', 'Added as a second metric and labelled post hoc wherever it appears; the pre-registered rule and annotations were not changed.'],
    ['The AI assistant ran 32 live model calls before telling me the count and cost', 'Reported afterwards (about $0.20); disclosed in the Hard Stop 4 log. Count and cost are now agreed before any live run.'],
  ], { size: 16, keep: false }));

  k.push(H2('6.5 Changes for Hard Stop 6: corrected formula, eligibility rule and fail-safe'));
  k.push(P("The instructor’s feedback asked for the capacity correction as a separate, testable function behind a flag, a zero-slot eligibility check, regression tests for the five misses, and tests of classifier failure. All four exist in the repository on branch `sprint-7/hard-stop-6`. None is deployed, and the default behavior is unchanged."));
  k.push(bullet("**Scoring option.** `SCORING_FORMULA` is `production` (default) or `capacity-once`; only the exact string `capacity-once` turns it on. Under `capacity-once`, open slots feed only the long-term-care term and no longer feed pickup urgency, which then uses the intake window alone. This is the pre-registered F1, now in production code."));
  k.push(bullet("**Eligibility rule.** Under `capacity-once`, a bid with no open slot is rejected before ranking. This is the minimum-capacity rule that Section 8.3 said was needed. The production tier-1 agent normally does not submit such bids (KI-21), but the arbitrator did not exclude them itself."));
  k.push(bullet("**Classifier fail-safe.** If the classifier call fails or returns malformed output, the fallback vector is chosen from the report: INJURED_CRITICAL when the photo analysis lists injury indicators or the free text contains an injury cue, otherwise STABLE_ROUTINE. A negation guard stops phrases such as “no visible injuries” from counting as cues. Hard constraints add a vet requirement on a text cue. The cue word list is a heuristic and has not been validated on real reports."));
  k.push(bullet("**Tests.** `test/formula.test.ts` adds 48 tests: flag parsing; equality of the default with the 216-combination oracle; equality of `capacity-once` with F1 on a 33-comparison grid; eligibility, including a check over 16 fixtures and 4 weighting methods that no zero-slot bid is ranked; a five-case regression for SYN-01, 04, 05, 11 and 12; 12 malformed-classifier-output cases; and injury-cue and negation cases. Two handler tests were added and one changed on purpose, because the old test expected the routine fallback for an injured report. The formula work brought the suite to 172 tests in 9 suites; the agreement calculation added 4 more."));
  k.push(P("**What this does and does not show.** The tests show the code does what the specification says. They do not show that the corrected formula routes real animals better: its effect on the evaluation cases is the post-hoc comparison in Section 8.6. The flag has not been exercised on the deployed stack."));

  // ---------------- 7. Evaluation method
  k.push(H1('7. Evaluation Method'));
  k.push(P("This section is written so that another reader can repeat every number, and it states plainly where the evidence is weakest. It is the section I most want challenged."));
  k.push(H2('7.1 Question, design and hypotheses'));
  k.push(P("**Question (RQ1).** For the same cases and the same hard constraints, does changing the scoring formula change which shelter wins more often than changing the weighting method does, and which changes make the annotated best shelter win more often? The design is a 4 × 4 grid (" + R('f.design') + "). Every cell is run on the same cases with the same hard constraints, so each comparison changes exactly one thing."));
  k.push(...figure(FIG('f4-design.png'), 6.4, capRuns(ctx.fig('f.design') + '.', 'Evaluation design. Sixteen cases give 12 informative ones; each of 16 formula and weighting cells records whether the top-scoring shelter equals the annotated best.')));
  k.push(bullet("**Formulas.** F0 is the production formula, pinned to the arbitrator’s code by a test. F1 counts capacity once (`pickup_urgency` uses only the intake-window term). F2 changes the proximity scale from 30 km to 10 km. F3 combines F1 and F2. F1 to F3 are hypotheses about known weaknesses (the capacity double count and the uncalibrated distance constant), written before any run."));
  k.push(bullet("**Weighting methods.** `equal` (0.2 each, no case-specific weighting at all), `v1` (language-model-written weights, frozen from live calls), `blend` (v2, AHP vectors blended by recorded classifier probabilities) and `top` (v2 using only the highest-probability archetype)."));
  k.push(bullet("**Primary metric.** The raw top-scoring shelter equals the annotated best, with no tie rule. Counts, not percentages, with Wilson 95% intervals (Wilson, 1927)."));
  k.push(P("Five hypotheses and their decision rules were committed before the first run. **H1:** formula swaps change winners more often than weighting swaps. **H2:** counting capacity once is at least as good as the production formula under every weighting method and strictly better under one. **H3:** under the production formula, `blend` is at least as good as `v1`. **H4:** the control case is right in all 16 cells; failure would mean a broken cell, not a bad method. **H5:** cases excluded as uninformative count neither for nor against any method. The analysis plan used paired discordant counts with an exact two-sided sign test and no correction for multiple comparisons, and committed to reporting the result even if it contradicted every hypothesis."));
  k.push(H2('7.2 Cases and annotations'));
  k.push(P("There are 16 synthetic cases in two sets of eight (catalog in Appendix B). Each is a hand-authored JSON fixture, typed against the real `ShelterBid` interface, with bids for several shelters that differ in distance, open slots, vet availability and data freshness. Run-time tests check non-negative distances and slots, unique shelter ids per case, a valid freshness class and matching case ids, and a privacy test scans the fixtures for phone numbers and email addresses (none are present; the reports are synthetic)."));
  k.push(bullet("**Set 1 (SYN-01 to SYN-08).** Designed and annotated by me in Hard Stop 2, with annotations committed on October 10 before the harness existed (`fdb6171`)."));
  k.push(bullet("**Set 2 (SYN-09 to SYN-16).** Written by the AI assistant from stated animal needs and annotated by it, committed on October 25 before any ablation run. I read all eight and approved them without edits; the approval is recorded with the file hash. Each set-2 case has exactly two eligible shelters after the hard constraints, and SYN-16 is a control."));
  k.push(P("**Informative cases (12).** A case is informative if it has one annotated best shelter and at least two eligible shelters. Excluded: SYN-06 (a near-tie), SYN-07 (decided by a hard constraint, one eligible shelter) and SYN-08 (the fault-injection case). SYN-16 is the control and is reported separately. The design planned one real case in addition to the synthetic ones; there is none, because adding one needs a personal-information review first (KI-16)."));
  k.push(H2('7.3 The AHP judgments'));
  k.push(P("The 30 pairwise judgments (Appendix C) were proposed by the AI assistant from five cited veterinary and shelter-standards sources and adopted by me as sole judge. The proposal was committed before any harness run on it, and the adopted file was committed after. The sources support the direction of each judgment but not its magnitude (KI-02), and nothing validates the weights for New York rescue practice. A one-step sensitivity check (Section 8.4) is the safeguard beside the consistency ratio, not a substitute for independent judgment."));
  k.push(H2('7.4 The classifier'));
  k.push(P("The v2 classifier is the deployed model (`us.anthropic.claude-sonnet-4-5-20250929-v1:0`, region us-east-1) called at temperature 0. For set 1, each of seven cases was classified five times (35 live calls); for set 2, each case was classified three times. Responses are validated strictly. Recorded responses are committed and replayed offline, so every offline result is repeatable even though temperature 0 does not guarantee identical output on another day. The v1 weights come from one live call per case at the model’s default temperature, run with the deployed prompt exactly as production sends it (a golden-file test pins that prompt), and frozen."));
  k.push(H2('7.5 Pre-registration and what changed afterwards'));
  k.push(P("The order of events is recoverable from git (" + R('t.prereg') + "). The annotations precede the harness; the pre-registration precedes every ablation result; and the adopted AHP judgments precede every result computed from them."));
  k.push(tcap(ctx.tbl('t.prereg') + '.', 'What was fixed before results existed'));
  k.push(table([1100, 1900, 6360], ['Commit', 'Time (EDT)', 'What it fixed'], [
    ['`fdb6171`', 'Oct 10, 06:04 AM', 'Set-1 fixtures and annotations, before the harness existed'],
    ['`4e37ec8`', 'Oct 10, 08:55 PM', 'AHP calculator, harness, `WEIGHTING_MODE` behind a flag'],
    ['`8ecd4bc`', 'Oct 10, 10:35 PM', 'Frozen v1 profiles and live classifier results (42 Bedrock calls)'],
    ['`92373a8`, `93f895a`', 'Oct 11, 02:42 and 02:47 PM', 'AHP proposal with sources, then the adopted judgments, both before any result computed from them'],
    ['`fe064ca`, `70c3835`', 'Oct 25, 05:49 and 05:53 AM', 'Set-2 fixtures and annotations, then the pre-registration, runner and tests'],
    ['`d009c46`', 'Oct 25, 05:55 AM', 'Record of my approval of the set-2 annotations'],
    ['`59bb42d`', 'Oct 25, 01:31 PM', 'First commit of ablation results'],
  ], { size: 16 }));
  k.push(gap(80));
  k.push(P("**Changes after results were seen, all disclosed where they appear:** the raw-score metric (added after the first set-1 run); the post-hoc variant without zero-slot bids (after the pre-registered ablation); the post-hoc before/after comparison of the revised formula (Section 8.6, run after the pre-registered result on the same cases); and two bug fixes (the harness tie-rule function and the evidence script path). No fixture, annotation or AHP judgment was edited after any result was computed. The p-values are uncorrected."));
  k.push(H2('7.6 Reproducibility'));
  k.push(...code([
    "git clone https://github.com/manojvprimary/rescuenet.git && cd rescuenet && git checkout sprint-7/hard-stop-6",
    "nvm use && npm ci && npm test            # 189 tests, 11 suites (122 and 8 at the full-draft tag)",
    "npx ts-node scripts/run-ablation.ts      # pre-registered run; prints the tables",
    "npx ts-node scripts/run-ablation.ts --production-bids   # labelled post-hoc variant",
    "npx ts-node scripts/error-analysis.ts    # error analysis (Section 8.3)",
    "npx ts-node scripts/compare-formulas.ts # post-hoc before/after comparison (Section 8.6)",
    "cd docs/evidence/sprint-6 && npm ci && npm run regenerate   # rebuilds this report",
  ]));
  k.push(P("The ablation’s result hashes were identical across three clean-clone runs under Node 20. The repository is public and the same files are in the self-contained archive on the GitHub release page (https://github.com/manojvprimary/rescuenet/releases/tag/v1.0.0-final; Appendix A). A reader cannot reproduce two things: the live model calls (their recorded output is committed and replayed) and the annotations (which are judgments)."));

  k.push(H2('7.7 Independent annotation: protocol and what was done'));
  k.push(P("The instructor named an independent annotator as the most valuable addition. One has now labelled 15 of the cases; the rest of the protocol is not done. The result is in Section 8.7."));
  k.push(bullet("**Material.** A blind packet of 15 cases (all 16 except SYN-08, which tests malformed classifier output and has no human label), built by `scripts/make-blind-packet.ts`. For each case it shows the report, the photo analysis and each shelter’s bid, in shuffled case and shelter order. It leaves out every label, score, case description, shelter name and note, because the descriptions and names hint at the intended answer. The annotator answered in a single-file web form that returns a CSV."));
  k.push(bullet("**Annotator.** A friend of mine. By their own answers on the form they have over three years of shelter or animal-care experience, had not seen anything about this project, and took 24 minutes. They picked a shelter or marked a tie, with one line of reasoning per case."));
  k.push(bullet("**Independence is limited.** It rests on the annotator’s self-report and on my not discussing the cases with them before they answered. I cannot verify it further, and a friend is not a neutral stranger."));
  k.push(bullet("**Agreement.** Raw agreement and Cohen’s kappa (pooled over shelter ids, with TIE as its own category), with every disagreement listed (`scripts/annotator-kappa.ts`, with four unit tests). With 15 cases the intervals are wide."));
  k.push(P("**Not done:** a fresh case set written by someone other than the assistant and labelled before any algorithm is run on it; the repeated 4 × 4 grid with the revised formula as a fifth formula, pre-registered before it is run and reported in its own table; and a second independent annotator. Until those exist, the revised-formula figures stay leads."));

  // ---------------- 8. Results
  k.push(H1('8. Results'));
  k.push(H2('8.1 Overview by question'));
  k.push(tcap(ctx.tbl('t.overview') + '.', 'Strongest results to date, organized by question, with denominators and the strength of each'));
  k.push(table([2350, 3700, 1500, 1810], ['Question', 'Result (with denominator)', 'Strength', 'Source'], [
    ['Q1. Does the weighting method or the scoring formula limit correct routing?', 'Production formula: 7/12 under all four weighting methods. One-factor swaps change the winner in 11.1% of 288 pairs for weights and 20.8% of 288 for formulas.', 'Directional; no contrast significant', '`eval/results/ablation.json`'],
    ['Q2. Does counting capacity once help?', 'F1 vs F0: 3 cases gained, 0 lost under blend and top (p = 0.25), 2 gained under v1 (p = 0.50), none under equal weights. Best pre-registered cell 11/12.', 'Directional; 12 cases', 'same'],
    ['Q3. Is v2 at least as good as v1?', 'A tie under the production formula (7/12 each); differs by one case (SYN-12) under F1.', 'Weak: a tie', 'same'],
    ['Q4. Does the classifier read cases as the annotator does?', '7 of 7 set-1 cases agree with the annotated archetype (SYN-08 is the fault case); maximum probability spread 0.05 over 5 repeats; 0 invalid outputs in 35 set-1 calls and in 59 later temperature-0 calls.', 'Reasonable for n = 7; probabilities near one-hot (KI-13)', '`eval/results/classifier-*.json`'],
    ['Q5. Is the result sensitive to one AHP judgment?', '60 one-step perturbations of 30 judgments; the largest flip count was 1 case, for both classifiers.', 'Met a provisional threshold', '`eval/results/sensitivity-*.json`'],
    ['Q6. Does the deployed pipeline work end to end?', '13 of 13 cases assigned in both modes; 0 error lines across nine functions; median 24.1 to 24.7 s; rollback 7.3 s and verified.', 'Indicative only (KI-17, KI-18)', '`docs/evidence/sprint-3/measure-v2.json`'],
    ['Q7. Can another reader reproduce the numbers?', 'Identical result hashes across three repeated runs of each evaluation, and of the ablation on a clean clone under Node 20.', 'Strong for the offline code', '`docs/evidence/sprint-4/node20-ablation.txt`'],
  ], { size: 15, keep: false }));
  k.push(H2('8.2 The ablation'));
  k.push(...figure(FIG('f5-heatmap.png'), 6.2, capRuns(ctx.fig('f.heat') + '.', 'Result of the pre-registered ablation: informative cases routed to the annotated best shelter, by formula and weighting method, with Wilson 95% intervals. Source: `eval/results/ablation.json`.')));
  k.push(P("**The first row is flat.** With the production formula, the four weighting methods are indistinguishable: all route the same 7 of 12 cases correctly, including equal weights, which use no case-specific information at all. The columns separate only once the formula changes. Counting capacity once (F1) lifts the case-specific methods to 9 (v1) and 10 (blend and top) while equal weights stay at 7; the best pre-registered cells are F3 with blend or top at 11 of 12. The control SYN-16 is right in all 16 cells (H4 holds). Intervals overlap everywhere, so none of these differences is statistically established."));
  k.push(P("**Which factor changes the winner more often (H1).** Swapping the weighting method alone changes the winner in 11.1% of 288 cell pairs (in 6 of 12 cases it ever does); swapping the formula alone changes it in 20.8% of 288 (also 6 of 12). H1 is supported by the pre-registered rule, but the gap is modest and the weight-swap rate is not small, because weights change winners only in cells where the formula allows it: the two factors interact."));
  k.push(tcap(ctx.tbl('t.contrasts') + '.', 'Pre-registered paired contrasts on the 12 informative cases (exact two-sided sign test, uncorrected)'));
  k.push(table([4100, 1700, 1800, 1760], ['Contrast', 'Only first right', 'Only second right', 'p'], [
    ['F1 vs F0 under v1', '2', '0', '0.500'],
    ['F1 vs F0 under blend', '3', '0', '0.250'],
    ['F1 vs F0 under top', '3', '0', '0.250'],
    ['F1 vs F0 under equal weights', '0', '0', '1.000'],
    ['blend vs v1 under F0 (H3)', '0', '0', '1.000'],
    ['blend vs v1 under F1', '1', '0', '1.000'],
    ['blend vs equal under F0', '0', '0', '1.000'],
  ], { size: 16, align: [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  k.push(gap(80));
  k.push(P("H2 holds (F1 is never worse than F0 under any method and is strictly better under three), and H3 holds as a tie. No contrast reaches conventional significance: the best is 3 cases to 0 (p = 0.25). With 12 cases this is directional evidence only."));
  k.push(tcap(ctx.tbl('t.sets') + '.', 'The two case sets separately (cases routed to the annotated best)'));
  k.push(table([4260, 1000, 1000, 1000, 1000, 1100], ['Set', 'F0 equal / blend', 'F1 v1', 'F1 blend', 'F3 equal', 'F3 blend'], [
    ['Set 1 (my annotations, written first), n = 5', '2/5, 2/5', '4/5', '4/5', '4/5', '4/5'],
    ['Set 2 (AI-written, I approved), n = 7', '5/7, 5/7', '5/7', '6/7', '4/7', '7/7'],
  ], { size: 16, align: [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  k.push(gap(80));
  k.push(P("Both sets move in the same direction. Set 1 predates every formula variant, so its gain (2 of 5 to 4 of 5 under F1 with case-specific weights) is the less circular evidence. Set 2 was written around the same capacity and distance trade-offs the variants address, so its gain should be discounted."));
  k.push(P("**Post-hoc variant (labelled post hoc).** The zero-slot bid in SYN-04 cannot occur in production. A variant without zero-slot bids, run after the pre-registered result, leaves F0 at 7 of 12 under every weighting method; F1 gives 10, 11 and 11 of 12 (v1, blend, top) and F3 gives 11, 12 and 12. A perfect score is a lead, not validation, because the variants and most of the cases share an author."));
  k.push(H2('8.3 Error analysis: capacity outranks proximity'));
  k.push(note('Reading this section: capacity counted twice is a consistent, identifiable contributor to the five misses. It is not shown to be their single cause, because SYN-11 is fixed only by also changing the distance scale and SYN-04 only by adding an eligibility rule.'));
  k.push(P("Of the 12 informative cases, the production formula misses 5 under every weighting method: SYN-01, SYN-04, SYN-05, SYN-11 and SYN-12. The weights cannot be the cause, because four different weighting methods give the same winners. For each miss I compared the annotated best shelter with the shelter that won (" + R('t.miss') + ") and traced the difference to the formula (" + R('f.fail') + "). The numbers below come from `docs/evidence/sprint-5/error-analysis.json`."));
  const missRows = err.map(e => {
    const b = e.bestBid, w = e.winnerBid;
    const slots = n => `${n} slot${n === 1 ? '' : 's'}`;
    const fx = e.fixedBy.length ? e.fixedBy.join(', ') : 'none of F1 to F3; only the open-slot rule (Section 8.6)';
    return [e.id, `${e.best}: ${b.km} km, ${slots(b.slots)}, ${b.vet ? 'vet' : 'no vet'}`, `${e.f0Winner}: ${w.km} km, ${slots(w.slots)}, ${w.vet ? 'vet' : 'no vet'}`, e.gap.F0.toFixed(3), e.gap.F3.toFixed(3), fx];
  });
  k.push(tcap(ctx.tbl('t.miss') + '.', 'The five production-formula misses (v2 blend weights; gap = annotated best minus strongest rival, negative means the annotated best loses)'));
  k.push(table([900, 2150, 2150, 900, 900, 2360], ['Case', 'Annotated best', 'Won under F0', 'Gap F0', 'Gap F3', 'Which change fixes it'], missRows, { size: 16, align: [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.LEFT] }));
  k.push(gap(80));
  k.push(bullet("In 5 of 5 misses the winner is farther away and has more open slots than the annotated best. No miss goes the other way."));
  k.push(bullet("Three misses are near-ties (SYN-01, SYN-04 and SYN-05, gap under 0.025) and two are clear misses (SYN-11 and SYN-12, gap about 0.15 to 0.17). The clear misses are the ones where the nearer shelter has one or two slots, which the formula treats as poor capacity even though one slot is enough for one animal."));
  k.push(bullet("Counting capacity once (F1) flips SYN-01, SYN-05 and SYN-12; adding the 10 km scale (F3) also flips SYN-11. SYN-04 is not fixed by any of F1 to F3 in the pre-registered grid. Its nearest shelter has zero open slots, and the production tier-1 agent never submits such a bid (KI-21). The later comparison in Section 8.6 shows it is fixed once an open-slot eligibility rule is added, so the zero-slot bid is not only a fixture artifact: the production arbitrator would not exclude it by itself."));
  k.push(bullet("Counting capacity once is not safe on its own: in SYN-04 and SYN-11 it leaves the annotated best behind, and without an eligibility rule it can award the case to a shelter with no open slots (KI-22). Section 8.6 measures that."));
  k.push(...figure(path.join(REPO, 'docs/evidence/sprint-5/fig2-gaps.png'), 6.0, capRuns(ctx.fig('f.gaps') + '.', 'Score gap between the annotated best shelter and its strongest rival, per miss, under v2 blend weights. Above zero the annotated best wins. SYN-04 is never fixed because its nearest shelter has zero slots (KI-21).')));
  k.push(P("**What I checked and did not.** Checked: that the pattern holds under all four weighting methods and not only the blend; that the five misses match the pre-registered run exactly; and that the post-hoc variant leaves F0 at 7 of 12. Not checked: whether the three near-tie misses are errors of the formula or of the annotation, which needs a second annotator; and whether the fix generalizes to cases written by someone else."));
  k.push(H2('8.4 Classifier, v1 versus v2, and sensitivity'));
  k.push(P("**Classifier.** On set 1, all seven classified cases agreed with the annotated archetype in five of five repeats, and the largest probability spread between repeats was 0.05. The probabilities were nearly one-hot: only SYN-07 was a genuine mixture (0.65 injured, 0.35 urgent), so `blend` behaved almost like `top` (KI-13). That weakens the design’s “continuous weights” argument even though nothing is wrong mechanically."));
  k.push(P("**v1 against v2 (set 1, single-best cases, n = 6).** By raw top score, v1 (the live language-model weights) and v2 both choose the annotated best in 3 of 6 and pick the same winner in all six. With the near-tie rule v2 reaches 5 of 6 and v1 3 of 6, but the two extra wins (SYN-04 and SYN-05) are near-ties decided by an alphabetical tie-break, so the pre-registered tie rule favors v2 only by convention (KI-12). SC3 is met in both views, by a tie rather than a gain. The v1 weights already vary by case, for example 0.50 on vet care for SYN-01 and 0.50 on pickup urgency for SYN-04, so v1 is not a fixed-weight strawman."));
  k.push(P("**Sensitivity.** Each of the 30 judgments was moved one Saaty step up and one step down, one at a time, the vector rebuilt and all eight set-1 cases re-run: 60 perturbations. The largest number of cases whose winner changed under any single perturbation was 1 for the live classifier output and 1 for the rule-based classifier, which meets the criterion of fewer than 2. Four of the eight cases are near-ties, so a flip there is partly the tie rule’s arbitrariness, and with eight cases a pass is weak evidence of robustness."));
  k.push(H2('8.5 The deployed pipeline'));
  k.push(table([3300, 6060], ['Check', 'Result'], [
    ['Deployed end to end, v2 behind `WEIGHTING_MODE`', '13 of 13 cases assigned; 0 error lines across the nine pipeline functions; median 24.1 to 24.7 s to a scored assignment in both modes (range 23.0 to 29.2 s) against the roughly 30 s baseline; rollback by flag took 7.3 s and was verified.'],
    ['Bedrock', 'About 100 live calls in total, none throttled: 42 in Hard Stop 3 (about $0.25), 32 in Hard Stop 4 (about $0.20), and the rest in demonstrations. 0 invalid classifier outputs in 35 set-1 calls and in 59 later temperature-0 calls.'],
    ['Schema validation and retries', 'Classifier output is parsed strictly. Twelve malformed-output cases and six handler cases with Bedrock mocked (valid, malformed, a thrown throttling exception, top mode, unknown mode value) all land on valid weights or the fallback.'],
    ['Failure-case probe', 'A zero-capacity bid (SYN-04): the production arbitrator would score it; only the tier-1 agent keeps it out (KI-21, KI-22).'],
  ], { size: 16 }));
  k.push(gap(60));
  k.push(P("Two limits apply to every figure here. The seeded shelter roster has one dominant shelter (most slots, vet on site, widest radius) that won all 13 measured cases in both modes, so live runs cannot discriminate between weighting methods (KI-17). And the measurement ran in the only deployed account, on cold functions, not an isolated environment, so latency is indicative and not a production benchmark (KI-18)."));

  k.push(H2('8.6 The revised formula in code: a post-hoc before/after comparison'));
  const cmp = J('docs/evidence/sprint-7/formula-comparison.json');
  const T = cmp.tally;
  ['equal', 'v1', 'blend', 'top'].forEach(m => {
    assert.strictEqual(T[m].before, cor['F0|' + m], 'comparison parity with the pre-registered F0 cell, ' + m);
    assert.strictEqual(T[m].scoringOnly, cor['F1|' + m], 'comparison parity with the pre-registered F1 cell, ' + m);
  });
  assert.deepStrictEqual(['equal', 'v1', 'blend', 'top'].map(m => T[m].after), [7, 10, 11, 11]);
  assert.deepStrictEqual(['equal', 'v1', 'blend', 'top'].map(m => T[m].zeroSlotAwardsScoringOnly), [0, 1, 1, 1]);
  assert.ok(['equal', 'v1', 'blend', 'top'].every(m => T[m].zeroSlotAwardsBefore === 0 && T[m].zeroSlotAwardsAfter === 0));
  k.push(P("**This comparison is post hoc.** It was run after the pre-registered results were known, on the same 12 informative cases, with the same single annotator. It uses the production code paths (`lambda/shared/match.ts`) and the same recorded inputs as the ablation, and it checks itself: its production and scoring-only columns must equal the pre-registered F0 and F1 cells, and the script stops if they do not (they matched). It does not replace the pre-registered results and it is not independent validation. Its result hash is `" + cmp.resultHash.slice(0, 16) + "…`."));
  k.push(tcap(ctx.tbl('t.cmp') + '.', 'Production formula, revised scoring only, and the full revised formula (post hoc, 12 informative cases)'));
  const cmpRow = (m, label) => [label, `${T[m].before}/12`, `${T[m].scoringOnly}/12`, `${T[m].after}/12`, `${T[m].zeroSlotAwardsBefore} / ${T[m].zeroSlotAwardsScoringOnly} / ${T[m].zeroSlotAwardsAfter}`];
  k.push(table([2400, 1500, 1700, 1900, 1860], ['Weighting', 'Production', 'Scoring only (F1)', 'Revised formula (scoring + open-slot rule)', 'Zero-slot awards (each column)'], [
    cmpRow('equal', 'equal weights'), cmpRow('v1', 'v1 (LLM weights)'), cmpRow('blend', 'v2 blend'), cmpRow('top', 'v2 top'),
  ], { size: 16, align: [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  k.push(gap(80));
  k.push(bullet("**Counting capacity once is not enough on its own.** Under v1, blend and top weights, the scoring change alone moves SYN-04 from a farther shelter to the shelter with no open slots, which is the regression the instructor asked me to rule out. The open-slot rule removes that award; with it, no case under any of the four weighting methods goes to a shelter with no capacity."));
  k.push(bullet("**The rule adds correct cases.** SYN-04 is routed to the annotated best under v1, blend and top once the rule is applied, which takes the counts from 9, 10 and 10 to 10, 11 and 11 of 12. Equal weights stay at 7 of 12."));
  k.push(bullet("**What is still missed.** SYN-11 is missed under every method (it flips only under the 10 km distance scale, F3), and under v1 SYN-12 is also missed. So the corrected formula does not fix every miss, which is why capacity counted twice is described as a consistent, identifiable contributor and not as the single cause."));
  k.push(bullet("**Strength.** The gain from 7 to 11 of 12 is directional, on cases written around these trade-offs and labelled by one person. The eligibility rule was added after the pre-registered results were known. I treat 11 of 12 as a lead to test on a fresh, independently labelled set (Section 7.7), not as an accuracy figure."));

  k.push(H2('8.7 Independent annotation result (exploratory)'));
  const agr = J('eval/independent/agreement-result.json');
  const rs = J('eval/independent/rescore.json');
  assert.strictEqual(agr.n, 15); assert.strictEqual(Math.round(agr.agreement * 15), 13); assert.ok(Math.abs(agr.kappa - 0.75) < 0.01);
  assert.strictEqual(Math.round(agr.set1.agreement * agr.set1.n), 7); assert.strictEqual(Math.round(agr.set2.agreement * agr.set2.n), 6);
  assert.deepStrictEqual(rs.changedLabels.map(c => c.case), ['SYN-11', 'SYN-14']);
  assert.strictEqual(rs.original.n, 12); assert.strictEqual(rs.independent.n, 11);
  ['equal', 'v1', 'blend', 'top'].forEach(m => { assert.strictEqual(rs.original.byMethod[m].F0, cor['F0|' + m]); assert.strictEqual(rs.original.byMethod[m].F1, cor['F1|' + m]); assert.strictEqual(rs.original.byMethod[m].revised, T[m].after); });
  k.push(P("**This section is exploratory and post hoc.** The independent annotator’s labels were collected after every result above, and the re-scoring below was not pre-registered. It does not replace the pre-registered results."));
  k.push(bullet("**Agreement.** The annotator’s choice matched the existing label in 13 of 15 cases (87%, Wilson 95% interval 62% to 96%); Cohen’s kappa 0.75. All 7 set-1 cases matched (kappa 1.00); 6 of 8 set-2 cases matched (kappa 0.52). Both disagreements are in set 2, the AI-written set, which is the direction the limitation in Section 10 predicts, but two cases cannot establish it."));
  k.push(tcap(ctx.tbl('t.dis') + '.', 'The two disagreements (annotator’s own words)'));
  k.push(table([900, 1550, 1550, 1700, 3660], ['Case', 'Existing label', 'Independent', 'Production formula picks', 'Annotator’s reason'], [
    ['SYN-11', 'shelter A', 'shelter B', 'shelter B (all four weightings)', '“Vet can have a look regardless.”'],
    ['SYN-14', 'shelter B', 'tie', 'shelter B (all four weightings)', '“both are almost the same, except distance and open slots.”'],
  ], { size: 16 }));
  k.push(gap(80));
  k.push(P("**What changes.** On SYN-11 the independent annotator chose the shelter the production formula chooses. SYN-11 was one of the five misses and one of the two clear ones (a gap of about 0.15), so it is not confirmed as a miss, and the earlier statement that only the 10 km scale fixes it describes a label that one independent person did not share. SYN-14 is a tie for the independent annotator, so it drops out of the denominator. Re-scoring the same cells against the independent labels gives " + R('t.rescore') + "."));
  k.push(tcap(ctx.tbl('t.rescore') + '.', 'Cases routed to the annotated best shelter: original labels (n = 12) and independent labels (n = 11), exploratory'));
  const rr = (m, lab) => [lab, `${rs.original.byMethod[m].F0} / 12`, `${rs.independent.byMethod[m].F0} / 11`, `${rs.original.byMethod[m].F1} / 12`, `${rs.independent.byMethod[m].F1} / 11`, `${rs.original.byMethod[m].F3} / 12`, `${rs.independent.byMethod[m].F3} / 11`, `${rs.original.byMethod[m].revised} / 12`, `${rs.independent.byMethod[m].revised} / 11`];
  k.push(table([1500, 960, 960, 960, 960, 960, 960, 1050, 1050], ['Weighting', 'F0 orig.', 'F0 indep.', 'F1 orig.', 'F1 indep.', 'F3 orig.', 'F3 indep.', 'Revised orig.', 'Revised indep.'], [rr('equal', 'equal'), rr('v1', 'v1'), rr('blend', 'v2 blend'), rr('top', 'v2 top')], { size: 14, align: [AlignmentType.LEFT, ...Array(8).fill(AlignmentType.CENTER)] }));
  k.push(gap(80));
  k.push(bullet("**What survives.** With the independent labels the production formula is still flat at 7 of 11 under every weighting method, counting capacity once still lifts the case-specific methods (9 to 10 of 11) and the revised formula with the open-slot rule is 10 to 11 of 11. So the main pattern, that the formula limited the effect of weighting choices and correcting it revealed differences, does not depend on the one label that changed."));
  k.push(bullet("**What weakens.** The 10 km distance scale (F3) loses its advantage: it falls from 10 or 11 of 12 to 8 or 9 of 11, because its gain came from SYN-11. The count of misses under the production formula is four, not five, on these labels. The revised formula reaching 11 of 11 under blend and top is a post hoc figure on a label set that changed after the fact, and I do not present it as an accuracy estimate."));
  k.push(bullet("**Limits.** One annotator, 15 cases, and a friend rather than a stranger. The cases are still synthetic and were written around these trade-offs. A single changed label moved a headline number, which shows how much a small evaluation depends on its labels."));

  // ---------------- 9. Discussion
  k.push(H1('9. Discussion'));
  k.push(P("**Headline.** On the evaluated synthetic cases, the production formula limited the effect of weighting choices; correcting it revealed differences between weighting methods; and v2’s benefit is auditability and reproducibility, not demonstrated accuracy. The best pre-registered contrast is 3 cases to 0 (p = 0.25), so nothing below is statistically established."));
  k.push(H2('9.1 Findings by type'));
  k.push(P("The instructor asked that three kinds of statement be kept apart. " + R('t.types') + " does that: what I verified about behavior, what I observed in results, and what I propose but have not shown."));
  k.push(tcap(ctx.tbl('t.types') + '.', 'Findings sorted into verified behavior, observed results and proposed improvements'));
  k.push(table([1900, 4660, 2800], ['Type', 'Statement', 'Basis and strength'], [
    ['Verified behavior', 'The production scoring function counts open slots in two terms, and the pure scoring module reproduces the arbitrator’s arithmetic exactly.', 'Code audit and an oracle test over 216 combinations; strong'],
    ['Verified behavior', 'The v2 weights are a convex combination of three AHP vectors, are deterministic given the classifier probabilities, and reproduce byte for byte (identical result hashes across repeated clean-clone runs).', 'Tests and hashes; strong for the offline code'],
    ['Verified behavior', 'The revised formula and open-slot rule behave as specified, never rank a zero-slot bid, and the fail-safe returns the highest-severity vector for injury cues. The flag defaults to the production behavior.', '189 tests in 11 suites; strong for the code, not deployed'],
    ['Observed result', 'With the production formula, all four weighting methods, including equal weights, route the same 7 of 12 informative cases correctly.', 'Pre-registered grid; 12 synthetic cases, one annotator; directional'],
    ['Observed result', 'Counting capacity once gains 2 or 3 cases under case-specific weights and none under equal weights; the best contrast is 3 to 0, p = 0.25.', 'Pre-registered; not significant; the least-established of the observed results'],
    ['Observed result', 'Counting capacity once alone can award a case to a shelter with no open slots; with an eligibility rule the post-hoc count is 10, 11 and 11 of 12 under v1, blend and top.', 'Post hoc, same cases; a lead, not validation'],
    ['Observed result', 'An independent annotator agreed with the existing labels on 13 of 15 cases (kappa 0.75) and chose the production formula’s winner on SYN-11. Against their labels the production formula scores 7 of 11 and the revised formula 10 to 11 of 11.', 'Exploratory; one annotator, a friend; 15 cases; labels collected after the results'],
    ['Proposed improvement', 'Adopt counting capacity once plus the open-slot rule as the production formula; test the 10 km distance scale; promote v2 weights afterwards.', 'Not shown: needs a fresh case set and a second annotator (Section 7.7)'],
    ['Proposed improvement', 'Learned weights, calibrated normalization constants, real-case pilot.', 'Out of scope; no outcome data yet'],
  ], { size: 15, keep: false }));
  k.push(gap(80));
  k.push(H2('9.2 Primary finding'));
  k.push(P("Under the production formula the weighting method made no difference on these cases: equal weights, the model’s own weights and both AHP variants all route 7 of 12 correctly. The five misses share one pattern, a farther shelter with more open slots winning, and capacity counted twice is a consistent, identifiable contributor to it. I no longer describe it as the single cause. SYN-11 is fixed only when the distance scale also changes, and SYN-04 only when an eligibility rule is added, so other terms and rules also contribute. This is a defect in the prototype formula, not a design choice, and it is supported on 12 synthetic cases directionally. An independent annotator chose the production formula’s winner on SYN-11 (Section 8.7), so on their labels there are four misses, not five; the pattern in the other four holds."));
  k.push(H2('9.3 Interaction finding'));
  k.push(P("Once the formula stops double-counting capacity, the weighting method starts to matter. Under F1 the case-specific methods gain 2 or 3 cases while equal weights gain none, and F1 was never worse than F0 in the pre-registered grid. This is the least-established of my findings, because of how the case sets were written, and the contrast is 3 to 0 (p = 0.25), which is not significant. It is a hypothesis for the next evaluation, not a result."));
  k.push(H2('9.4 Engineering contribution'));
  k.push(P("The v2 path improves auditability and reproducibility. Every weight traces to a documented judgment, the offline results reproduce byte for byte, the new path runs behind a flag with a measured rollback of 7.3 s, and the pre-registration and recorded outputs make the evaluation inspectable. Since the full draft the corrected formula, the eligibility rule and the safer fallback are also in code, behind a flag, with regression and fault tests. v2 ties v1 on routing, so I claim no accuracy gain for it."));
  k.push(H2('9.5 Answers to the research questions'));
  k.push(table([1300, 8060], ['Question', 'Answer, with its limit'], [
    ['RQ1', 'On these cases the formula limited correctness more than the weighting method did (20.8% against 11.1% winner-change rates, the pre-registered rule for H1). The two interact: weights matter only once the formula stops double-counting capacity. No contrast is significant.'],
    ['RQ2', 'v2 matches v1 and does not beat it (a tie by raw score in set 1, and 7 of 12 each under the production formula across both sets). The gain is auditability and reproducibility.'],
    ['RQ3', 'Yes on a small sample: 13 of 13 assigned, no errors, latency within the 30 s baseline, rollback in 7.3 s. One environment, cold functions, one dominant shelter, v2 not promoted.'],
  ], { size: 16 }));
  k.push(H2('9.6 Interpretation'));
  k.push(P("The finding runs against the framing of my Hard Stop 1 proposal, which centered on replacing hand-picked weights. A weighted-sum model with AHP weights assumes that its criteria are distinct. Here two of the five weighted terms share one input, so the model credits open capacity twice, and no choice of weights can undo that, because every weight vector still multiplies the same redundant term. This is a general property of weighted-sum scoring, not a finding from the literature I reviewed, and I state it as my interpretation. It is consistent with, and does not contradict, the auction-plus-AHP pairing in Zhou et al. (2026): the pairing can work once the scoring terms it weights are not redundant."));
  k.push(P("The practical consequence reorders the work. The formula and its eligibility rule move to the front; classifier calibration, further AHP work and promoting `WEIGHTING_MODE` move behind it, because their effect cannot be seen while the formula masks it. The 10 km scale in F2 and F3 is itself an uncalibrated hypothesis, so I treat counting capacity once plus the eligibility rule as the candidate fix and the distance scale as a lead."));
  k.push(H2('9.7 Limits and next steps'));
  k.push(P("The limits are in Section 10. The next steps, in order of how much they would raise confidence, and what would change my conclusions:"));
  k.push(bullet("**More independent annotation** (Sections 7.7 and 8.7). One independent annotator agreed on 13 of 15 and disagreed on SYN-11, which moved the F3 result. A second annotator, and a fresh case set written by someone other than the assistant, would show how much of the remaining gain depends on my labels."));
  k.push(bullet("**A fresh case set** not written by the assistant, with the revised formula as a fifth formula and the repeated 4 × 4 pre-registered before it is run, reported apart from the results above."));
  k.push(bullet("**Shelter-expert formula variants** that perform differently from mine would show how much the result depends on my hypotheses."));
  k.push(bullet("**A real de-identified case set,** even a small one, to show whether capacity outranks proximity in practice or only in cases written to probe it."));

  // ---------------- 10. Limitations
  k.push(H1('10. Limitations, Threats to Validity and Broader Impact'));
  k.push(H2('10.1 Limitations and what each means for claims'));
  k.push(tcap(ctx.tbl('t.lim') + '.', 'Limitations and their consequence for what can be claimed'));
  k.push(table([1500, 4260, 3600], ['Area', 'Limitation', 'Consequence for claims'], [
    ['Data', 'The evaluation has 16 synthetic cases (12 informative) and no real case (KI-16). One annotator wrote set 1; set 2 was drafted by the AI and approved by me (KI-20).', 'Every number is a count on a small set. Nothing supports an estimate of real-world accuracy.'],
    ['Sample bias', 'Both sets were designed around capacity, distance and vet trade-offs, the same trade-offs the formula variants address. The seeded roster has one dominant shelter that won all 13 measured cases (KI-17).', 'The ablation measures the variants on cases that probe them; live runs cannot tell weighting modes apart.'],
    ['Implementation shortcuts', 'Capacity is counted twice in the deployed formula (KI-11) and is a score term, not an eligibility rule (KI-22); the corrected formula and rule exist behind a flag that is off by default. Ties resolve alphabetically (KI-12). Injury cues in the free text are read by every fallback path (the v2 failure path, the rule-based classifier, the v1 default profile and the fixed constraints of the ablation; KI-23 and B-14, fixed after the evidence runs) with an unvalidated word list. Classifier probabilities are near one-hot (KI-13).', 'Results describe the current prototype formula, not the design. The double count is a known defect, not a design choice. Revised-formula results are post hoc.'],
    ['Independent annotation', 'One independent annotator (a friend) labelled 15 cases: 13 of 15 agreed, kappa 0.75, Wilson interval 62% to 96%. No fresh case set and no second annotator. Seven of the twelve informative cases were drafted by the AI assistant.', 'A single independent check on 15 cases is thin; routing results are still largely conditional on my labels (Sections 7.7 and 8.7).'],
    ['Runtime and integration', 'Median 24 s to a scored assignment, in a demo account on cold functions (KI-18). Slack-based shelters carry a freshness penalty of about 30%. Single model and region.', 'Latency is indicative. Whether the freshness penalty is fair is untested.'],
    ['Model variability', 'v1 weights come from one live call per case at default temperature, frozen for repeatability; classifier probabilities are the first valid response of repeated temperature-0 calls.', 'Another day’s output could differ. Offline results are repeatable but not independent of that one sample.'],
    ['Human review', 'The AHP judgments were AI-proposed and adopted. My code review answered items 1 to 4 in detail but approved the ablation hypotheses and five AHP pairs without pair-by-pair justification.', 'The weights are a documented starting point, not an independent expert elicitation.'],
  ], { size: 15, keep: false }));
  k.push(H2('10.2 Threats to validity'));
  k.push(bullet("**Internal.** A post-hoc variant was run after the pre-registered result; p-values are uncorrected; fixtures were written by the same author as the harness, so I cannot rule out writing cases the method happens to handle; one fixture contains a bid that production never sends."));
  k.push(bullet("**Construct.** “Annotated best” is one person’s judgment, and the second set’s labels are the assistant’s. Three of the five misses are near-ties where the annotation itself may be the weak side, and the independent annotator disagreed with the label on SYN-11, a clear miss."));
  k.push(bullet("**External.** No real cases and no shelter-expert review. The synthetic roster is not representative of shelter diversity or scale. Nothing here supports generalization beyond the prototype."));
  k.push(bullet("**Statistical.** Twelve cases give wide intervals (for example 0.32 to 0.81 for 7 of 12), and no contrast is significant."));
  k.push(H2('10.3 Broader impact'));
  k.push(P("**Safety.** A mis-routed injured animal loses treatment time. The deployed fallback sends an unusable classifier result to the least severe profile. My review decided it should default to the highest severity when the report shows signs of injury; that change is implemented and unit-tested but not deployed, and its word list for free-text injury cues is a heuristic that has not been checked on real reports. A second safety finding came from the revised formula: counting capacity once without an eligibility rule can award a case to a shelter with no open slots, so the rule is part of the change and not optional."));
  k.push(P("**Fairness.** Treating capacity as a score term favors large shelters, and the freshness penalty favors shelters that publish live data over those that do not. Both can disadvantage small or low-resource shelters for reasons unrelated to whether they can care for the animal. The shelter-characteristic fairness check (NFR7) was cut, and the won-share check I did run was too small to detect bias, so this is a design concern, not a measured finding."));
  k.push(P("**Privacy.** A report carries the reporter’s location, photos and free text, which are sent to a hosted model and posted to shelter Slack channels. Reports are anonymous by design, which I state as a design assumption subject to university and institutional policy, not as a settled legal conclusion. No real reporters were involved; a real deployment would need retention limits and consent wording."));
  k.push(P("**Cost and sustainability.** About 100 live model calls were made across the project, at about $0.45 for the two billed batches. A real deployment would pay per case for the classifier call, so repeated or duplicate reports would need caching."));
  k.push(P("**Maintainability and human authority.** The flag allowed a measured rollback in 7.3 s, and pre-registration plus recorded outputs make results auditable. The routing is a recommendation: shelters keep their autonomy preference, and nothing here justifies removing a human from the loop."));
  k.push(callout('The limitation this report must state', [
    "Every routing result comes from 12 informative synthetic cases annotated by one person (one independent annotator later checked 15 cases and agreed on 13), with seven of the twelve (all of set 2) drafted by the AI assistant and approved but not authored by me, and with the formula variants designed around the same trade-offs. The results show how much the formula and the weights each change the winner on those cases. They are not an estimate of how well RescueNet routes real animals, and the best cells (12 of 12 in the zero-slot post-hoc variant, 11 of 12 in the revised-formula comparison) are leads, not validation.",
  ], COL.red, 'B83A32'));

  // ---------------- 11. Conclusion
  k.push(H1('11. Conclusion and Remaining Work'));
  k.push(P("I set out to make RescueNet’s routing decision reproducible and calibrated. The reproducibility goal is met: every weight now traces to a documented judgment, the offline results reproduce byte for byte, and the new path runs behind a flag with a measured rollback. The calibration goal produced a more useful result than expected. Under the production scoring formula the weighting method made no difference on the evaluated cases, because capacity is counted twice and a farther, roomier shelter wins five of twelve informative cases whatever the weights. Capacity counted twice is a consistent, identifiable contributor to that, not shown to be the only cause. Correcting the formula revealed differences between weighting methods, and the correction needs an open-slot eligibility rule to be safe. That correction now exists in code behind a flag that is off by default."));
  k.push(P("What I cannot say is how well the corrected router would do on real animals. The evidence is synthetic, single-annotator and partly AI-authored, and it should be read as a pre-registered, honest pilot that identifies one defect with a traceable cause, not as validation. The most valuable next steps are the ones that remove my authorship from the evidence."));
  k.push(tcap(ctx.tbl('t.remaining') + '.', 'Remaining work, in order, with status at this revision'));
  k.push(table([4000, 1700, 3660], ['Item', 'Status', 'Note'], [
    ['Hard Stop 6 package (revised report, deck, final test evidence, recorded walkthrough), due Nov 22', 'This revision is the report', 'The walkthrough recording was the criterion missed in Hard Stop 4; it needs a real recording.'],
    ['My own read-through of the whole report, bibliography and figures (instructor priority 4)', 'Read on Nov 23; not line by line', 'Recorded in Entry 31.'],
    ['Supervisor review with a meeting record (B-04)', 'Open', 'No review has taken place; stated in Section 1.'],
    ['A second independent annotator; a fresh case set; the repeated 4 × 4 pre-registered (B-03, Sections 7.7 and 8.7)', 'Partly done: one annotator, 15 cases', 'The fresh set and the pre-registered re-run are the confirmatory steps.'],
    ['Counting capacity once plus an open-slot rule (KI-22): implemented behind `SCORING_FORMULA`; run it on the deployed stack and on a fresh case set', 'Implemented in code, off by default, not deployed', 'The offline comparison is post hoc; a fresh-set run is the confirmatory test.'],
    ['Default to highest severity on classifier failure; read free-text injury cues on all fallback paths (B-14, KI-23)', 'Implemented in code, unit-tested, not deployed', 'The injury-cue word list is not validated on real reports.'],
    ['A real de-identified case with a privacy review (KI-16)', 'Open', 'Needed before any claim about real routing.'],
    ['Reproducibility study of agent-generated weights (B-15)', 'Not started', 'Needs live calls; count and cost to be agreed first.'],
    ['Isolated or warm non-production measurement; plan for the npm advisories (KI-18, KI-15)', 'Open', 'Latency is currently indicative only.'],
  ], { size: 15 }));
  k.push(gap(60));
  k.push(P("Canvas deadlines after this revision: Hard Stop 6 on November 22, the rehearsal and final package checklist on November 29, and the final applied-project code and results on December 6 (all 11:59 PM EST)."));

  // ---------------- References
  k.push(H1('References', { pageBreakBefore: true, before: 0 }));
  const refs = [
    "Amazon Web Services. (2023). *Serverless applications lens: AWS Well-Architected Framework*. Amazon Web Services.",
    "Amazon Web Services. (2025, March 10). Amazon Bedrock multi-agent collaboration is now generally available. *AWS News Blog*.",
    "Castells, P., & Moffat, A. (2022). Offline recommender system evaluation: Challenges and new directions. *AI Magazine, 43*(2), 225–238.",
    "Corkill, D. D. (1991). Blackboard systems. *AI Expert, 6*(9), 40–47.",
    "Dias, M. B., Zlot, R., Kalra, N., & Stentz, A. (2006). Market-based multirobot coordination: A survey and analysis. *Proceedings of the IEEE, 94*(7), 1257–1270.",
    "Fowler, M. (2017). What do you mean by “Event-Driven”? *martinfowler.com*.",
    "Hady, D. A., Hu, Y., Pratama, M., Cao, Z., & Kowalczyk, R. (2025). A survey of multi-agent reinforcement learning for resource allocation and dynamic decentralized systems. *arXiv:2504.21048*.",
    "Hayes-Roth, B. (1985). A blackboard architecture for control. *Artificial Intelligence, 26*(3), 251–321.",
    "Liu, T.-Y. (2009). Learning to rank for information retrieval. *Foundations and Trends in Information Retrieval, 3*(3), 225–331.",
    "National Institute of Standards and Technology. (2024). *Artificial intelligence risk management framework: Generative artificial intelligence profile* (NIST AI 600-1). U.S. Department of Commerce.",
    "National Institute of Standards and Technology. (2026, April 7). *Concept note: AI RMF profile on trustworthy AI in critical infrastructure*.",
    "RescueGroups.org. (2026). *Animal management software*. https://rescuegroups.org/",
    "Saaty, T. L. (1980). *The Analytic Hierarchy Process: Planning, priority setting, resource allocation*. McGraw-Hill.",
    "Schneider, E., Poulton, M., Drake, A., Smith, L., Roussos, G., Parsons, S., & Sklar, E. I. (2020). The application of market-based multi-robot task allocation to ambulance dispatch. *arXiv:2003.05550*.",
    "Shelterluv. (2026). *Shelterluv: Shelter and rescue management software*. https://www.shelterluv.com/",
    "Smith, R. G. (1980). The contract net protocol: High-level communication and control in a distributed problem solver. *IEEE Transactions on Computers, C-29*(12), 1104–1113.",
    "*Uber Stable: Formulating the rideshare system as a stable matching problem*. (2024). arXiv:2403.13083.",
    "Venkatachalaiah, M. (2026). *RescueNet: A blackboard multi-agent system for animal rescue routing* [Applied project report, GRAD 695]. Harrisburg University.",
    "Wilson, E. B. (1927). Probable inference, the law of succession, and statistical inference. *Journal of the American Statistical Association, 22*(158), 209–212.",
    "Wooldridge, M. (2009). *An introduction to multiagent systems* (2nd ed.). John Wiley & Sons.",
    "Zhou, Y., Lan, Q., Yang, X., Wang, L., Li, G., Li, S., & Lyu, T. (2026). Multi-agent task allocation method based on the cost-effectiveness maximization multi-round auction algorithm. *Frontiers in Physics, 13*. https://doi.org/10.3389/fphy.2025.1617607",
  ];
  refs.forEach(r => k.push(new Paragraph({ children: runs(r, { size: 21 }), spacing: { after: 90, line: 255 }, indent: { left: 540, hanging: 540 } })));

  // ---------------- Appendix A
  k.push(H1('Appendix A. Evidence Index and How to Reproduce It', { pageBreakBefore: true, before: 0 }));
  k.push(P("The repository is public (github.com/manojvprimary/rescuenet), and a self-contained archive of the same files, `rescuenet-final-evidence.zip`, is a download on the GitHub release page (https://github.com/manojvprimary/rescuenet/releases/tag/v1.0.0-final). It holds the fixtures and annotations for both sets, every result file, the frozen v1 profiles and recorded classifier outputs, the AHP judgments, the source modules and scripts the results come from, the test suite, the evidence files below, the pre-registration, the known-issues and risk logs, and the cumulative AI-use log. " + R('t.a1') + " maps each result in this report to its file and the command that regenerates it."));
  k.push(tcap(ctx.tblA('t.a1', 'Table A1') + '.', 'Where each result comes from'));
  k.push(table([2500, 3560, 3300], ['Result', 'File in the archive', 'Regenerate with / note'], [
    ['Ablation grid, contrasts, heatmap (Section 8.2)', '`eval/results/ablation.json`', '`npx ts-node scripts/run-ablation.ts`; result hash `45369f37a0ab9a73…` identical across three clean-clone runs'],
    ['Post-hoc variant without zero-slot bids', '`eval/results/ablation-posthoc-production-bids.json`', '`… run-ablation.ts --production-bids`; hash `fe3c7416c0e2f687…`'],
    ['Error analysis (Section 8.3)', '`docs/evidence/sprint-5/error-analysis.json`', '`npx ts-node scripts/error-analysis.ts`'],
    ['Classifier, set 1 (live and recorded)', '`eval/results/classifier-2026-10-11T01-12-15-757Z.json`, `…-recorded-….json`', 'Live run is billed (`scripts/bedrock-eval.ts`); the recorded file is replayed offline; replay hash `97acbd168db6883a…`'],
    ['Classifier, set 2', '`eval/results/classifier-set2-2026-10-25T09-50-59-925Z.json`, `…-recorded-….json`', 'Same'],
    ['Harness results and v1 vs v2', '`eval/results/harness-live.json`, `harness-rule.json`, `comparison.json`', '`scripts/run-eval.ts`, `scripts/compare-v1-v2.ts`'],
    ['Sensitivity (60 perturbations)', '`eval/results/sensitivity-live.json`, `sensitivity-rule.json`', '`scripts/run-sensitivity.ts`'],
    ['Deployed pipeline measurement (Section 8.5)', '`docs/evidence/sprint-3/measure-v2.json`, `deploy-summary.txt`, `cdk-deploy-output.txt`, `pre-deploy-snapshot.txt`', 'Live measurement; cannot be regenerated offline'],
    ['Clean-clone captures under Node 20', '`docs/evidence/sprint-2/node20-fresh-clone.txt`, `sprint-4/node20-ablation.txt`', '`scripts/capture-evidence.sh`, `capture-evidence-ablation.sh`'],
    ['Set-2 approval record', '`docs/evidence/sprint-4/annotation-approval.txt`', 'File hash recorded with my approval'],
    ['Student code-review record', '`docs/evidence/sprint-4/student-review-record.md`', 'My replies, verbatim'],
    ['Pre-registration', '`docs/ABLATION_PREREGISTRATION.md`', 'Commit `70c3835`'],
    ['Independent annotation (Sections 7.7 and 8.7)', '`eval/independent/` (`blind-packet.md`, `blind-form.html`, `response-completed.csv`, `agreement-result.json`, `rescore.json`, `private/answer-key.json`)', '`scripts/make-blind-packet.ts`, `annotator-kappa.ts`, `independent-rescore.ts`; re-scoring hash `0c88e26bafaac798…`; the answer key is for me and was not shown to the annotator'],
    ['Revised formula comparison, post hoc (Section 8.6)', '`docs/evidence/sprint-7/formula-comparison.json`, `README.md`', '`npx ts-node scripts/compare-formulas.ts`; result hash `4889003df6bed984…`; parity check against the pre-registered F0 and F1 cells'],
    ['Report generator (Section 1)', '`docs/evidence/sprint-6/` with `package.json` and lockfile', '`npm ci && npm run regenerate` (needs LibreOffice and poppler); built from a clean copy of the repository'],
    ['Test suite', '`test/`', '`npm test`: 189 tests, 11 suites (122 and 8 at the full-draft tag); includes `formula.test.ts` and `kappa.test.ts`'],
    ['Known issues and risks', '`KNOWN_ISSUES.md`, `docs/RISK_LOG.md`', 'KI-01 to KI-24 (KI-22 and KI-23 updated; KI-23 later fixed), R-01 to R-12'],
  ], { size: 15 }));

  // ---------------- Appendix B: case catalog (generated)
  k.push(H1('Appendix B. Case Catalog (16 Synthetic Cases)', { pageBreakBefore: true, before: 0 }));
  k.push(P("Generated from `eval/annotations.json`, `eval/annotations-set2.json`, the fixtures, and the ablation result file. “Archetype” is the annotated case archetype; “Annotated best” is the shelter I (set 1) or the assistant (set 2) judged best. Shelter names are synthetic."));
  const rows = [];
  const byId = Object.fromEntries(abl.rows.map(r => [r.id, r]));
  const allIds = [...Object.keys(J('eval/annotations.json').cases), ...Object.keys(J('eval/annotations-set2.json').cases)];
  for (const id of allIds) {
    const set2 = /^SYN-(09|1[0-6])$/.test(id);
    const ann = J(set2 ? 'eval/annotations-set2.json' : 'eval/annotations.json').cases[id];
    const fx = J((set2 ? 'eval/fixtures-set2/' : 'eval/fixtures/') + id + '.json');
    const r = byId[id];
    const role = r && r.control ? 'Control' : r && r.informative ? 'Informative' : ({ 'SYN-06': 'Excluded: near-tie', 'SYN-07': 'Excluded: hard constraint decides', 'SYN-08': 'Excluded: fault injection' }[id] || 'Excluded');
    const best = ann.nearTie ? 'tie (tie rule applies)' : ann.expectFallback ? 'STABLE_ROUTINE fallback' : String(ann.bestShelter).replace('shelter-', '');
    const archs = (ann.archetype || []).map(a => a.replace('_', ' ').toLowerCase()).join(' + ') || 'none (malformed output)';
    rows.push([id, set2 ? '2' : '1', fx.description, archs, best, role]);
  }
  // ablation rows exclude nothing, but make sure all 16 are present
  assert.strictEqual(rows.length, 16, 'case catalog must list 16 cases (got ' + rows.length + ')');
  k.push(tcap(ctx.tblA('t.b1', 'Table B1') + '.', 'The 16 cases'));
  k.push(table([760, 560, 4000, 1900, 1100, 1040], ['Case', 'Set', 'Description (fixture)', 'Archetype', 'Annotated best', 'Role'], rows, { size: 14 }));

  // ---------------- Appendix C: AHP judgments (generated)
  k.push(H1('Appendix C. AHP Judgments', { pageBreakBefore: true, before: 0 }));
  k.push(P("The 30 pairwise judgments, read from `eval/ahp/*.judgments.json`. A value v for pair (A, B) means A is v times as important as B on Saaty’s 1 to 9 scale; a value below 1 (for example 0.5) means B is more important. Judge: Manoj Venkatachalaiah (sole judge); the values were proposed by the AI assistant from five cited sources and adopted by me (Entry 20). The sources and per-pair reasoning are in `eval/ahp/evidence-informed-proposal.json`."));
  const arch = ['INJURED_CRITICAL', 'URGENT_TRANSIENT', 'STABLE_ROUTINE'];
  const js = arch.map(a => J(`eval/ahp/${a}.judgments.json`));
  const fac = js[0].factors;
  const label = f => ({ vet_care: 'vet care', pickup_urgency: 'pickup urgency', species_specialization: 'species match', proximity: 'proximity', long_term_care: 'long-term care' }[f] || f);
  const jrows = js[0].judgments.map((j, idx) => {
    const fmt = v => { if (v >= 1) return String(v); const d = Math.round(1 / v); assert.ok(Math.abs(1 / d - v) < 1e-9, 'unexpected reciprocal ' + v); return '1/' + d; };
    const vals = js.map(x => { const q = x.judgments.find(y => y.i === j.i && y.j === j.j); assert.ok(q, 'missing judgment'); return fmt(q.value); });
    return [`${label(fac[j.i])} vs ${label(fac[j.j])}`, ...vals];
  });
  assert.strictEqual(jrows.length, 10);
  k.push(tcap(ctx.tblA('t.c1', 'Table C1') + '.', 'Pairwise judgments per archetype (10 pairs each, 30 in total)'));
  k.push(table([2880, 2160, 2160, 2160], ['Pair (A vs B)', 'INJURED_CRITICAL', 'URGENT_TRANSIENT', 'STABLE_ROUTINE'], jrows, { size: 15, align: [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  k.push(note('Consistency ratios of the resulting matrices: 0.034, 0.023 and 0.022 (all below the 0.10 gate). Consistency does not show that the judgments are right; it shows they do not contradict one another.'));

  // ---------------- Appendix D: cumulative AI log (parsed from the repository file)
  k.push(H1('Appendix D. Cumulative AI-Use Log', { pageBreakBefore: true, before: 0 }));
  k.push(P("Embedded in full, copied from `docs/AI_USE_LOG.md` in the repository at the commit this report was built from, so the log is part of this submission and not only referenced. Entries 28 and 31 are the entries for this report and its revision."));
  const log = fs.readFileSync(path.join(REPO, 'docs/AI_USE_LOG.md'), 'utf8');
  const entries = log.split(/\n(?=## )/).filter(s => /^## Entry \d+/.test(s));
  assert.ok(entries.length >= 28, 'expected at least 28 log entries, got ' + entries.length);
  for (const e of entries) {
    const lines = e.split('\n');
    const title = lines[0].replace(/^##\s*/, '');
    const fields = [];
    for (const l of lines.slice(1)) {
      const m = l.match(/^- \*\*([^*]+?):\*\*\s*(.*)$/);
      if (m) fields.push([m[1], m[2]]);
      else if (l.trim() && !l.startsWith('---') && fields.length) fields[fields.length - 1][1] += ' ' + l.trim();
    }
    k.push(H3(title, { before: 200 }));
    k.push(table([2000, 7360], null, fields.map(([a, b]) => ['**' + a + '**', b]), { size: 14 }));
  }
  const prior = log.split(/\n(?=## Prior AI Use)/)[1];
  if (prior) {
    const ptxt = prior.split('\n').slice(1).filter(l => l.trim()).join(' ');
    k.push(H3('Prior AI Use (ISEM 502 / GRAD 695, narrative summary, predates this schema)', { before: 200 }));
    k.push(P(ptxt, { size: 18 }));
  }
  return k;
};
