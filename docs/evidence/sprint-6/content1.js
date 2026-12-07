// Part 1: front matter and Sections 1 to 5.
const path = require('path');
const H = require('./helpers');
const { P, H1, H2, H3, bullet, numbered, table, callout, code, gap, figure, capRuns, tcap, note, Paragraph, TextRun, AlignmentType, COL, SANS, BODY } = H;
const FIG = (f) => path.join(__dirname, 'fig', f);
const FIGSRC = (d, f) => path.join(__dirname, 'fig', d, f);
const REPO = process.env.RESCUENET_REPO || path.resolve(__dirname, '..', '..', '..');   // repository root, found relative to this file

const FINAL = process.env.FINAL === '1';

module.exports = function content1(ctx) {
  const R = ctx.ref;
  const k = [];

  // ---------------- Title block and abstract
  k.push(new Paragraph({ spacing: { before: 200, after: 60 }, children: [new TextRun({ text: 'CISC 699 Applied Project in Computer Information Sciences', font: SANS, size: 19, color: COL.grey })] }));
  k.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'Calibrated Multi-Factor Case Routing for RescueNet', font: SANS, size: 44, bold: true, color: COL.dark })] }));
  k.push(new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: FINAL ? 'Final technical evidence report (final package)' : 'Revised draft of the final technical report (Hard Stop 6)', font: SANS, size: 26, color: COL.teal })] }));
  k.push(table([2100, 7260], null, [
    ['**Student**', 'Manoj Venkatachalaiah'],
    ['**Instructor**', 'Majid Shaalan, Ph.D.'],
    FINAL ? ['**Assignment**', 'HU14 CISC 699 Final Applied Project Code or Primary Research (due December 6, 2026, 11:59 PM EST). Builds on the Hard Stop 6 revised draft (Assignment 12) and adds Section 12.'] :
    ['**Assignment**', '12 Hard Stop 6: Draft Report, Deck, and Final Test Evidence (due November 22, 2026, 11:59 PM EST). Revises the Assignment 11 Full Draft after the instructor’s feedback of November 17.'],
    ['**Prepared**', FINAL ? 'December 6, 2026' : 'November 22, 2026'],
    ['**Repository**', 'github.com/manojvprimary/rescuenet (public), branch `sprint-7/hard-stop-6`, release tag `v1.0.0-final` (the Full Draft is tag `v0.6.0-full-draft`). The self-contained evidence archive `rescuenet-final-evidence.zip` is a download on the GitHub release page, https://github.com/manojvprimary/rescuenet/releases/tag/v1.0.0-final (Appendix A).'],
  ], { size: 17 }));
  k.push(gap(160));
  k.push(H2('Abstract', { before: 120 }));
  k.push(P("RescueNet is a multi-agent system on AWS that routes reports of stray, injured and lost animals to animal shelters. Shelters bid on each case and an arbitrator scores the bids with a weighted match function. This project hardened that routing decision before any real shelter is asked to depend on it. I audited the deployed scoring function and documented its defects. I replaced the scoring weights that a language model wrote anew for every case with a reproducible design: three Analytic Hierarchy Process (AHP) weight vectors, blended per case by the probabilities a temperature-0 classifier assigns to three case archetypes, and deployed behind a configuration flag so that rollback is a setting change. I then built a pre-registered evaluation harness and ran a 4 × 4 ablation of four scoring formulas against four weighting methods on 16 synthetic cases."));
  k.push(P("The main finding is bounded. On the evaluated synthetic cases, the production scoring formula limited the effect of weighting choices: with it, all four weighting methods, including equal weights, route the same 7 of 12 informative cases to the annotated best shelter. All five misses share one pattern, a farther shelter with more open slots outranking a nearer one, and open capacity entering the score twice is a consistent, identifiable contributor to that pattern. It is not shown to be the only cause: one miss (SYN-11) is fixed only by also changing the distance scale. Correcting the formula revealed differences between weighting methods: counting capacity once raises correct routing to 9 or 10 of 12 when weights are case-specific, and to 11 of 12 when combined with a 10 km distance scale, but no contrast is statistically significant (the best is 3 cases to 0, p = 0.25). A later check found that counting capacity once is unsafe on its own, because it can award a case to a shelter with no open slots; an open-slot eligibility rule prevents that. The cases are synthetic, were labelled by one person (with the independent check described below), and half of them (7 of the 12 informative ones) were written by the AI assistant, so the results are not an estimate of real-world routing accuracy. The v2 path improves auditability and reproducibility; it is not shown to be more accurate than the original."));
  k.push(P("Since the full draft I implemented the corrected formula and the open-slot rule behind a configuration flag that is off by default, added regression and fault tests (189 tests in 11 suites with the agreement and arbitrator tests), made the classifier fail safe toward the highest severity, and compared the revised formula with the production one after the fact. That comparison is post hoc and is reported as a lead, not as validation. One independent annotator has since labelled 15 of the cases blind. They agreed with the existing labels on 13 of 15 (Cohen’s kappa 0.75) and disagreed on SYN-11, one of the five misses (Section 8.7). A fresh case set and a repeated 4 × 4 are still not done."));

  if (FINAL) {
    k.push(gap(60));
    k.push(callout('What changed since the Hard Stop 6 draft', [
      "**Added:** Section 12, which maps the seven rubric criteria and the assignment tasks to this report and adds a resource evaluation, a theoretical and system analysis with failure paths, a requirement-to-test matrix with a 2026-12-06 re-run, a quality-of-life analysis, and a provenance table. AI log Entry 34 records how it was produced.",
      "**Three code changes, made after the evidence runs and not deployed.** KI-25: if the needs profile is still missing when the bid window closes and the 4 s retry finds none, the arbitrator now escalates the case instead of scoring it with a default profile that had no hard constraints. KI-26: the bid window is opened by one conditional write, so two simultaneous bids cannot open two windows. Both are covered by 9 handler tests (`test/arbitrator.test.ts`, mocked AWS clients; the race was never reproduced on real DynamoDB). KI-23 / B-14: the rule-based comparison classifier, the v1 default profile and the ablation's fixed constraints now read injury words in the report text, as the v2 failure path already did; 4 new tests cover it, and the pre-registered ablation hash, the post-hoc hash and the formula-comparison hash were re-run and are unchanged. `KNOWN_ISSUES.md` was also brought up to date (KI-03 is resolved).",
      "**Unchanged:** every result, figure, number and conclusion in Sections 1 to 11. The offline evaluation does not call the arbitrator handler, so none of the three changes affects any of them. The test suite is 189 tests in 11 suites, all passing on 2026-12-06. The open items listed on the next page are still open.",
    ]));
  }
  // ---------------- Response to the Full Draft feedback
  k.push(H2('Response to the Full Draft feedback', { pageBreakBefore: true, before: 0 }));
  k.push(P("Dr. Shaalan’s Full Draft feedback of November 17 set four priorities and two comments on Sections 7 and 9. " + R('t.resp') + " gives what I did about each, its status on November 23, and where it appears. Status is stated plainly: one priority is only partly done."));
  k.push(tcap(ctx.tbl('t.resp') + '.', 'Instructor feedback on the Full Draft and what this revision does about it'));
  k.push(table([2500, 3560, 1500, 1800], ['Feedback', 'What I did', 'Status', 'Where'], [
    ['**P1.** An independent annotator, blind to labels and algorithm output, with Cohen’s kappa; a fresh case set; a repeated 4 × 4 with pre-registered results kept separate', 'One independent annotator (a friend of mine; by their own account over three years of shelter or animal-care experience, and had not seen the project) labelled 15 cases from a blind packet. Agreement with the existing labels is 13 of 15 (87%), kappa 0.75. **Not done:** a fresh case set, a repeated 4 × 4, a second annotator.', '**Partly done**', 'Sections 7.7, 8.7, 10, 11'],
    ['**P2.** Capacity correction as a separate testable function behind a flag; a zero-slot eligibility check; regression tests for SYN-01, 04, 05, 11, 12; classifier-failure and malformed-output tests including the highest-severity fallback', 'Implemented `SCORING_FORMULA` (`production` by default, `capacity-once`), an open-slot eligibility rule, a fail-safe classifier fallback and 48 new tests, two new handler tests and one changed handler test. A post-hoc before/after comparison with a parity check against the pre-registered cells was added. Not deployed.', 'Done in code; not deployed; comparison is post hoc', 'Sections 6.5, 8.6'],
    ['**P3.** Separate verified behavior, observed results and proposed improvements; keep p = 0.25 central; v2 improves auditability and reproducibility but not demonstrated accuracy', 'Section 9 is restructured and opens with a three-way table of findings. The 3-to-0, p = 0.25 contrast is stated as the best pre-registered result. v2’s claim is limited to auditability and reproducibility.', 'Done', 'Sections 2.4, 9.1 to 9.7'],
    ['**P4.** Remove machine-specific paths from the generator, pin `docx` and `sharp`, add one regeneration command and test it in a clean directory; personally review the whole report, bibliography and figures', 'Paths are now resolved relative to the repository; `docx` and `sharp` are pinned with a lockfile; `npm ci && npm run regenerate` was run in a clean copy of the repository and rebuilt the report. **I read the report on November 23; I have not recorded a line-by-line check of the bibliography and figures.**', 'Generator done; read-through done, not line by line', 'Appendix A; Entry 31'],
    ['**Sections 7 and 9.** Keep the claim boundary; soften “single cause” to “a consistent, identifiable contributor”; headline and four-part Section 9', 'The abstract, contributions list, claim box and Section 9 no longer say the misses share a single cause. Section 9 has four parts: primary finding, interaction finding, engineering contribution, limits and next steps.', 'Done', 'Abstract, 2.3, 2.4, 9'],
  ], { size: 15, keep: false }));
  k.push(gap(100));
  k.push(callout('What is still open', [
    "**Most of priority 1, which the instructor named as the top addition.** One independent annotator has checked 15 cases (Section 8.7), but there is no fresh case set, no repeated 4 × 4 and no second independent annotator. Routing results still rest on 12 informative synthetic cases written around the same trade-offs, seven of them drafted by the AI assistant. The revised-formula numbers in Sections 8.6 and 8.7 are post hoc. They are leads, not validation.",
    "**Not done and not claimed:** a real de-identified case, supervisor review, a live run of the revised formula on the deployed stack, validation of the injury-cue word list on real reports.",
  ], COL.amber, '9A6B12'));
  k.push(gap(60));
  k.push(H2('Contents', { pageBreakBefore: true, before: 0 }));
  k.push('__TOC__');

  // ---------------- 1. AI usage log
  k.push(H1('1. AI Usage Log and Academic Integrity', { pageBreakBefore: true, before: 0 }));
  k.push(P("As in my earlier submissions, this section leads. Claude (Anthropic, Claude Sonnet 5.5) assembled the full draft from my earlier submissions and the repository, wrote the report generator and drew the three new figures. For this revision it also edited the report text and generator, wrote the Hard Stop 6 code changes and tests (Entry 30), and rebuilt the report (Entry 31). The argument is the one my earlier submissions made, and I am responsible for every claim in it. **I read this revision on November 23** and did not record which parts I checked line by line. The instructor asked me to review the whole report, bibliography and figures personally (priority 4), and I do not claim a line-by-line review of the bibliography and figures. The “Final student revisions” field of Entry 31 says what I did. The complete cumulative log is Appendix D; Entries 28 to 31 are the ones for this report and the work behind it."));
  k.push(tcap('Entry 28.', 'Full draft of the final report'));
  k.push(table([2300, 7060], ['Field', 'Detail'], [
    ['Tool', 'Claude (Anthropic, Claude Sonnet 5.5)'],
    ['Date / phase', 'Week 11 (2026-11-15), 11 Full Draft Submission'],
    ['Purpose', 'Assemble the full draft of the final report from my earlier submissions and repository evidence, and produce the new figures.'],
    ['Prompt / task summary', 'Read the assignment and rubric; read Hard Stops 1 to 4, the midpoint memo, the results memo, the literature brief, the GRAD 695 report, the known-issues list, the pre-registration and the result files; write the report and its generator; draw the overview, evaluation-design and heatmap figures; generate the case catalog and AHP appendices from committed JSON; embed this log.'],
    ['Output used', 'This document and its PDF, the generator under `docs/evidence/sprint-6/`, and the evidence archive (GitHub release `v1.0.0-final`).'],
    ['Affected section / artifact', 'The whole report. No application code, fixture, annotation or result file was changed.'],
    ['Human verification', 'The generator asserts the headline numbers against `eval/results/ablation.json` and `docs/evidence/sprint-5/error-analysis.json` and stops if they differ. The test suite was re-run on 2026-11-15: 122 tests in 8 suites passed. The Wilson (1927) citation was checked against publisher metadata. Every figure was inspected after rendering and two layout defects were fixed. **Not verified this session:** the other 14 bibliography entries (verified in Weeks 3 and 4, Entries 7 and 10, not re-fetched) and the prose, which was checked against my earlier documents rather than re-derived.'],
    ['Final student revisions', 'On 2026-11-15 I reviewed page 2 (status and feedback request), Section 1 including this entry, Section 10.3 and the limitation box, and requested no changes. I confirmed the two sections named in the feedback request. I have not read the other sections line by line.'],
  ], { size: 16 }));
  k.push(gap(100));
  k.push(tcap('Entry 31.', 'Revised report and generator clean-up (this document)'));
  k.push(table([2300, 7060], ['Field', 'Detail'], [
    ['Tool', 'Claude (Anthropic, Claude Sonnet 5.5)'],
    ['Date / phase', 'Week 12 (2026-11-22), 12 Hard Stop 6'],
    ['Purpose', 'Incorporate the instructor’s Full Draft feedback: soften the cause claim, restructure Section 9, separate finding types, add the post-hoc revised-formula comparison and the SYN-04 eligibility finding, describe the code changes, and make the generator reproducible.'],
    ['Output used', 'This document and its PDF; the generator under `docs/evidence/sprint-6/` with a pinned `package.json` and lockfile; AI log Entry 31.'],
    ['Human verification', 'Executed by the assistant: a clean-copy build succeeded and the generator’s assertions against the committed result files passed; the regenerated text differed from the Full Draft only by log entries added since. **Not verified by the assistant:** whether the student’s read-through checked the bibliography and figures line by line.'],
    ['Final student revisions', 'On 2026-11-23 I read the revised report and asked for no changes before the independent annotation was added. I did not record which parts I checked line by line.'],
  ], { size: 16 }));
  k.push(gap(120));
  if (FINAL) {
    k.push(tcap('Entry 34.', 'Final package: rubric addendum, test matrix, known-issue refresh'));
    k.push(table([2300, 7060], ['Field', 'Detail'], [
      ['Tool', 'Claude (Anthropic, Claude Sonnet 5.5)'],
      ['Date / phase', 'Week 14 (2026-12-06), final applied project package'],
      ['Purpose', 'Add Section 12 (rubric map, resource evaluation, system analysis, test matrix, quality of life, provenance), refresh the known-issues list, and re-run the evidence.'],
      ['Output used', 'Section 12 of this document; `KNOWN_ISSUES.md` (KI-25 and KI-26 added, both later fixed); `docs/evidence/final/`; AI log Entry 34.'],
      ['Affected section / artifact', 'Documentation only. No application code, fixture, annotation, AHP judgment or pre-registered result file was changed.'],
      ['Human verification', 'Executed by the assistant: 189 of 189 tests, type check, both result hashes reproduced, and a credential scan. **Not verified:** the resource assessments in 12.2 (judgments, not re-fetched), the complexity table (read from code, not measured), the KI-25 and KI-26 fixes are tested only with mocked AWS clients, not on the deployed stack.'],
      ['Final student revisions', 'On 2026-12-06 I answered six understanding questions in chat (AHP, the score, SYN-04, how routing is judged and what kappa shows, the AHP claim, and the three code changes made after the evidence runs); my answers are recorded verbatim in `docs/AI_USE_LOG.md` Entry 34. I decided KI-25, KI-26 and B-14 should be fixed (against the assistant\'s lean to leave B-14), chose no LICENSE, and approved the commit, push and tag. I have not read the code diffs line by line.'],
    ], { size: 16 }));
    k.push(gap(100));
  }
  k.push(H3('What the AI did and what I decided across the project'));
  k.push(table([3300, 1900, 4160], ['Decision or step', 'Who', 'Basis'], [
    ['Project scope: harden the router, not replace the architecture', 'Supervisor’s mandate; scoped by the student', 'Hard Stop 1, Section 3; scope capped at three archetype profiles by the supervisor on Sep 27'],
    ['Three-archetype AHP design', 'Student asked the design question; AI drafted; supervisor approved Sep 27', 'Hard Stop 2, Section 2.2'],
    ['The 30 AHP judgments', 'AI proposed from five cited sources; student adopted', 'Single judge; disclosed in every report since Hard Stop 3 (Entry 20)'],
    ['Set 1 cases and annotations (8)', 'Student', 'Committed before any harness existed (`fdb6171`)'],
    ['Set 2 cases and annotations (8); formula variants F1 to F3', 'AI wrote; student read all eight and approved', 'Approval recorded with file hash (`docs/evidence/sprint-4/annotation-approval.txt`); no edits requested'],
    ['Code, tests, harness, this report', 'AI', 'Verified by execution and by the checks above, not by line-by-line reading'],
    ['Revised formula, open-slot rule, classifier fail-safe and 48 tests (Entry 30)', 'AI wrote; student asked for the feedback to be incorporated', 'Verified by execution (189 tests pass, pre-registered hash unchanged, parity check); the student has not yet reviewed the diff'],
    ['Independent annotation of 15 cases (instructor priority 1; Entry 32)', 'A friend of mine labelled; AI built the blind packet, form and agreement tools', 'The annotator’s answers are their own; independence is their self-report plus my not discussing the cases. No fresh case set or second annotator yet'],
    ['Student-led code review', 'Student (replies recorded verbatim)', 'Items 1 to 4 answered in detail; item 5 (ablation and five AHP pairs) answered “looks good to me” without pair-by-pair justification'],
  ], { size: 16 }));
  k.push(gap(100));
  k.push(P("**Two things a reader should know before trusting any number.** The second evaluation set and the formula variants were written by the AI assistant, and I approved them but did not author them. A good score under those variants is a lead, not independent validation. Second, the AHP judgments that produce the v2 weights were proposed by the assistant from cited sources and adopted by me, so the weights are not an independent expert elicitation."));
  k.push(P("**Supervisor review.** The assignments asked for supervisor review of earlier packages. That review has not happened and I have not obtained feedback beyond the instructor’s graded comments. The approval on file is the supervisor’s September 27 response on the archetype design. I record this rather than imply review took place."));

  // ---------------- 2. Introduction
  k.push(H1('2. Introduction'));
  k.push(H2('2.1 Problem and context'));
  k.push(P("When someone finds a stray or injured animal, the useful question is which nearby shelter can take it, quickly, and with what care. RescueNet, built in two earlier courses (Venkatachalaiah, 2026), answers it automatically. A reporter submits a photo, a short description and a location from a mobile app. Specialist agents enrich the case, shelters bid on it, and an arbitrator picks a winner. That final decision is the subject of this project, because a mis-routed injured animal loses treatment time, and the supervisor’s mandate for CISC 699 was to harden routing before any real shelter relies on it."));
  k.push(P("The architecture of the decision is sound: it is the contract-net bid, announce and award pattern (Smith, 1980). The weakness was inside the scoring. A direct code audit of the deployed arbitrator found a species-match term that checked whether a list existed rather than whether it contained the case’s species, a set of hand-picked normalization constants, and a weight vector that a language model invented anew for each case, with no temperature set, so the weights could not be reproduced, audited, or traced to any documented judgment."));
  k.push(H2('2.2 Research questions'));
  k.push(P("The project began as “replace the hand-picked weights with calibrated ones.” The evidence turned it into a sharper question. The report answers three:"));
  k.push(numbered("**RQ1.** For the same cases and hard constraints, does the **scoring formula** or the **weighting method** limit whether the annotated best shelter wins?", 'num'));
  k.push(numbered("**RQ2.** Is a deterministic, auditable AHP archetype blend (v2) at least as accurate as the language-model-written weights it replaces (v1)?", 'num'));
  k.push(numbered("**RQ3.** Can the changed path run on the deployed pipeline without a latency or error regression and with a one-step rollback?", 'num'));
  k.push(H2('2.3 Contributions'));
  k.push(bullet("A reproducible weighting design: three AHP vectors with consistency ratios below 0.04, blended per case by classifier probabilities, with schema validation, a safe fallback, and a configuration flag (Sections 5 and 6)."));
  k.push(bullet("A pre-registered 4 × 4 ablation that separates the formula from the weighting method, with every run reproducible from committed files and identical result hashes across clean-clone runs (Sections 7 and 8)."));
  k.push(bullet("An error analysis showing that all five misses of the production formula share one pattern, a farther shelter with more open slots winning, that capacity counted twice is a consistent, identifiable contributor to it, and which change fixes which miss (Section 8.3)."));
  k.push(bullet("A corrected scoring formula with an open-slot eligibility rule, implemented behind a flag that is off by default, a fail-safe classifier fallback, and regression and fault tests; a post-hoc comparison shows the eligibility rule is needed because correcting the score alone can award a case to a shelter with no open slots (Sections 6.5 and 8.6)."));
  k.push(bullet("An honest account of what the evidence cannot show: it is synthetic, single-annotator and partly AI-authored (Sections 9 and 10)."));
  k.push(H2('2.4 Scope and claim boundary'));
  k.push(callout('The claim this report makes, and does not make', [
    "**It claims:** on the evaluated synthetic cases, the production scoring formula limited the effect of weighting choices; correcting it revealed differences between weighting methods; and capacity counted twice is a consistent, identifiable contributor to the five misses, not shown to be their only cause. The v2 path improves auditability and reproducibility. The deployed v2 path behaves as designed on a demo pipeline, and the corrected formula and fail-safe behave as tested offline.",
    "**It does not claim:** that RescueNet routes real animals correctly, that v2 routes better than v1, that any difference reaches statistical significance (the best is 3 cases to 0, p = 0.25), that the revised formula is validated (its comparison is post hoc), or that the AHP weights are expert-validated. Every routing result comes from 12 informative synthetic cases annotated by one person (one independent annotator later checked 15 cases, Section 8.7), with seven of the twelve drafted by the AI assistant and approved but not authored by me.",
  ], COL.red, 'B83A32'));
  k.push(gap(110));
  k.push(P("Out of scope this term: recalibrating the normalization constants and freshness table, the geocoding Place Index, learned weights (learning-to-rank or reinforcement learning), and any real shelter pilot. These are disclosed limitations, not omissions."));
  k.push(H2('2.5 Organization'));
  k.push(P("Section 3 reviews related work. Section 4 states the requirements and success criteria. Section 5 describes the design and Section 6 the implementation. Section 7 gives the evaluation method and Section 8 the results. Section 9 interprets them, Section 10 states limitations, threats to validity and broader impact, and Section 11 concludes and lists remaining work. Appendices hold the evidence index, the 16-case catalog, the AHP judgments and the cumulative AI-use log."));

  // ---------------- 3. Background and related work
  k.push(H1('3. Background and Related Work'));
  k.push(H2('3.1 The system this project builds on'));
  k.push(P("RescueNet follows the blackboard pattern (Hayes-Roth, 1985; Corkill, 1991). Each case is one shared record. Independent specialist agents watch it, contribute what they know (photo analysis, geocoding, a needs assessment, duplicate detection, bids), and announce the change on an event bus. Agents never call one another, so one can be added or replaced without touching the rest. This matches the multi-agent decomposition argument in Wooldridge (2009) and the event-driven serverless shape that AWS recommends: a durable store of record plus a publish and subscribe bus (Amazon Web Services, 2023; Fowler, 2017). The prior course report describes the full system and its user research (Venkatachalaiah, 2026); this report summarizes only what the routing work needs."));
  k.push(H2('3.2 Task allocation by bidding'));
  k.push(P("The bid, announce and award mechanism that RescueNet’s arbitrator implements is the contract net protocol (Smith, 1980). Dias et al. (2006) survey the wider family of market-based coordination methods. The closest validated analogue is ambulance dispatch, where Schneider et al. (2020) report market-based task allocation evaluated against more than a million real incidents. Two recent sources bear directly on this project’s choices. Zhou et al. (2026) combine auction-based allocation with AHP-derived weighting, the same pairing used here. Hady et al. (2025) survey multi-agent reinforcement learning for resource allocation, the learned-policy direction that this work defers until real outcome volume exists. Amazon Web Services (2025) announced general availability of multi-agent collaboration on Bedrock, the platform the needs-profile and tier-1 bidding agents already use. The consistent message is that market-based allocation is mature; what varies, and what this project addresses, is how the scoring inside it is calibrated."));
  k.push(H2('3.3 Weighting by judgment or by data'));
  k.push(P("Saaty (1980) introduced the Analytic Hierarchy Process, which converts pairwise judgments on a 1 to 9 scale into a weight vector with a built-in consistency check. It suits this project because outcome data is too sparse to calibrate weights empirically. Learning-to-rank (Liu, 2009) is the data-driven alternative, deferred here for that reason. Two-sided stable matching (Uber Stable, 2024) would require shelters to state preferences over cases, which the current bid and award design does not support, so it appears only as a ceiling comparison."));
  k.push(H2('3.4 What shelter software does'));
  k.push(P("Shelterluv, used by more than 2,500 shelters and rescues, and RescueGroups.org, serving over 6,000 partner organizations, are record and workflow tools: intake, medical history, adoption and listings (Shelterluv, 2026; RescueGroups.org, 2026). Their public feature documentation does not describe an automated, evaluable case-routing capability. This is evidence toward this project’s niche, not proof: their internal logic was not audited, and either could implement undocumented matching."));
  k.push(H2('3.5 Evaluating with sparse data'));
  k.push(P("Castells and Moffat (2022) show that offline evaluation of ranking systems depends heavily on how sparse and biased the logged data is, and that no single offline design is uniformly reliable. That supports a plan built from constructed cases when no logs exist, but it also cautions against over-reading it. Their setting is recommender systems with historical interaction logs; this project has no logs, only synthetic cases, so their argument supports the plan only weakly. For uncertainty on small counts I use Wilson score intervals (Wilson, 1927) and exact sign tests."));
  k.push(H2('3.6 Governance'));
  k.push(P("The NIST Generative AI Profile calls for risk identification and evaluation across an AI system’s lifecycle (National Institute of Standards and Technology, 2024), which is relevant to RescueNet’s Bedrock-based reasoning and to the structured AI-use disclosure practiced throughout this project. NIST’s 2026 work on trustworthy AI in critical infrastructure was, at the time of the literature review, only a concept note soliciting input (National Institute of Standards and Technology, 2026). I cite it as a signal of where expectations are heading, not as a requirement the project meets."));
  k.push(H2('3.7 Positioning and gap'));
  k.push(tcap(ctx.tbl('t.lit') + '.', 'How each body of literature maps to this project, and how strongly'));
  k.push(table([1650, 2300, 3860, 1550], ['Theme', 'Sources', 'How this project uses it', 'Strength of the mapping'], [
    ['Bid and award allocation', 'Smith (1980); Dias et al. (2006)', 'The arbitrator already implements contract-net bidding; the architecture is kept, not replaced.', 'Direct'],
    ['Validated analogue', 'Schneider et al. (2020)', 'Ambulance dispatch is the closest real-world evidence that scored allocation to responders works.', 'Strong analogy; different domain and scale'],
    ['Auction plus AHP', 'Zhou et al. (2026)', 'Independent use of the same method pairing.', 'Method-level support; different task'],
    ['Learned allocation', 'Liu (2009); Hady et al. (2025)', 'Named as the later path once outcomes accumulate.', 'Weak; deferred'],
    ['Stable matching', 'Uber Stable (2024)', 'Ceiling comparison only; needs shelter preference input.', 'Weak; out of scope'],
    ['Weighting by judgment', 'Saaty (1980)', 'Three matrices, consistency ratio gate, row-average weights.', 'Direct'],
    ['Sparse-data evaluation', 'Castells & Moffat (2022); Wilson (1927)', 'Justifies synthetic cases when no logs exist; intervals for small counts.', 'Moderate for the plan; no logged data here'],
    ['Existing shelter tools', 'Shelterluv (2026); RescueGroups.org (2026)', 'Context for the niche, from public documentation only.', 'Suggestive, not conclusive'],
    ['Governance', 'NIST (2024; 2026)', 'Lifecycle risk framing behind the disclosure and risk-log practice.', 'Framing; no compliance claim'],
  ], { size: 16 }));
  k.push(note('The mapping-strength column is my own judgment of how closely each source applies to RescueNet, stated so that aspirational sources are not read as support.'));
  k.push(P("**The gap.** The literature shows that bid-based allocation is mature and that AHP is a defensible way to calibrate it when data is scarce. It does not show whether an AHP-calibrated weight vector improves routing in animal-shelter allocation, and it says little about how a flaw in the scoring formula can swamp the effect of calibrating the weights. That second point is where this project’s evidence contributes."));

  // ---------------- 4. Requirements and success criteria
  k.push(H1('4. Requirements and Success Criteria'));
  k.push(P("The success criteria were fixed in the Hard Stop 1 proposal and revised once, in Hard Stop 2, when the design changed (Section 5.6). " + R('t.sc') + " gives each criterion, its target, and its status at this revision, with the evidence limit stated beside the status."));
  k.push(tcap(ctx.tbl('t.sc') + '.', 'Success criteria and status at this revision'));
  k.push(table([620, 3000, 1500, 4240], ['ID', 'Criterion (target)', 'Status', 'Evidence and its limit'], [
    ['SC1', 'Species check uses membership, with a regression test', 'Achieved', '9 tests including a mutation check; deployed 2026-10-18 with the arbitrator.'],
    ['SC2', 'AHP vector per archetype with CR < 0.10; no single judgment change flips 2 or more cases', 'Achieved; validity partial', 'CR 0.034, 0.023, 0.022; 60 one-step perturbations, largest flip count 1. Single judge; judgments AI-proposed; small case set.'],
    ['SC3', 'v2 matches the annotation in at least as many cases as v1; disagreements explained', 'Met, weakly', 'A tie: by raw score v1 and v2 each get 3 of 6 in set 1 and choose the same winners; 7 of 12 each under the production formula across both sets. No real case.'],
    ['SC4', 'Deployed with no regression or added latency (about 30 s); rollback by flag', 'Achieved on a small sample', '13 of 13 cases assigned, 0 error lines, 23.0 to 29.2 s; rollback 7.3 s. One environment; v2 not promoted to default.'],
    ['SC5', 'Documentation accepted by the supervisor', 'Not yet', 'No supervisor review has taken place.'],
    ['NFR7', 'Scoring does not systematically favor a shelter characteristic', 'Cut', 'Deferred; the check was too small to detect bias (Section 10.3).'],
  ], { size: 16 }));
  k.push(gap(80));
  k.push(P("Functional requirements that matter to the argument: score each bid with AHP-derived weights (FR1); make weights a convex combination of the archetype vectors (FR7); validate classifier output and fall back safely (FR8); and keep the decision logic auditable (NFR5) and reproducible, so that the same inputs give the same weights and scores (NFR6). FR1, FR7 and NFR5 are achieved offline and on the deployed pipeline behind the flag. NFR6 and FR8 are achieved offline only: NFR6 by identical result hashes across repeated runs, and FR8 because the live fallback was never exercised (no classifier call returned invalid output). Since the full draft, FR8 also has a safer fallback in code (Section 6.5), unit-tested and not deployed."));

  // ---------------- 5. System design
  k.push(H1('5. System Design'));
  k.push(H2('5.1 The existing system and the routing decision'));
  k.push(P(R('f.overview') + " shows the deployed system. The project changes two components, `needs-profile` (how weights are derived) and the `arbitrator` (how bids are scored), and treats everything else as a stable dependency. A submitted report fans out to the image, geocoding and duplicate-detection agents; once those finish, `CasePublished` fans out again to `needs-profile` and both bidding agents in parallel, and the arbitrator collects bids and assigns the case (" + R('f.flow') + ")."));
  k.push(...figure(FIG('f1-overview.png'), 6.3, capRuns(ctx.fig('f.overview') + '.', 'RescueNet system overview. Blue marks the two components this project changed; green is the GRAD 695 system, unchanged.')));
  k.push(...figure(FIGSRC('HardStop2_DesignReview', '342b7dd9933146c934f5b850de6a782a8f36f052.png'), 6.3, capRuns(ctx.fig('f.flow') + '.', 'Case-routing data flow, drawn from the EventBridge rules. Dashed red marks what this project modified.')));
  k.push(P("Two properties of the data flow shape the design. `needs-profile` and the bidders start at the same moment, so neither can assume the needs profile exists; the code handles this with bounded waits; if the needs profile is still missing when the bid window closes, the arbitrator now escalates the case (earlier it scored with a default profile, KI-25). And bids from tier-1 (live capacity feed) and tier-2 (human coordinators on Slack) are identical `ShelterBid` records by the time they reach the arbitrator, so scoring needs no tier-specific logic."));
  k.push(H2('5.2 The v1 scoring function and its defects'));
  k.push(P("The arbitrator scores each eligible bid as a weighted sum of five factors, scaled by the shelter’s stated confidence and a data-freshness multiplier. The following is the production formula (F0), reproduced from the code."));
  k.push(...code([
    "score = confidence * FRESHNESS[freshness] * ( vet_care*s_vet + pickup_urgency*s_urg",
    "        + species_specialization*s_spec + proximity*s_prox + long_term_care*s_ltc )",
    "",
    "s_vet  = 1.00 if vet on site, 0.60 if a vet can be arranged, else 0",
    "s_slot = min(availableSlots / 5, 1)            s_win = max(0, 1 - intakeWindowMin / 120)",
    "s_urg  = (s_slot + s_win) / 2                  s_ltc = s_slot",
    "s_spec = 0.85 if the shelter accepts the species, else 0.50",
    "s_prox = max(0, 1 - distanceKm / 30)           FRESHNESS = LIVE 1.00, HUMAN 0.88, SYNCED 0.75, STATIC 0.55",
  ]));
  k.push(P("The audit found four defects. (1) **Species match.** The v1 term tested whether the accepted-species array existed, so it was nearly a constant 0.85; it is now a membership test (SC1). (2) **Hand-picked constants.** The divisors 5, 120 and 30 and the freshness table were set without calibration. (3) **Weights nobody can reproduce.** The five weights came from a Bedrock call with no temperature set, so they changed from run to run and had no documented basis. (4) **Capacity counted twice.** `s_slot` feeds both `s_urg` and `s_ltc`, so a shelter with more open slots gains in two of the five weighted terms while distance enters once (" + R('f.fail') + "). Defect 4 was noted in the proposal but its consequences only became clear in the ablation (Section 8.3). The constants and the double count were deliberately left unchanged this term so that results describe the production formula."));
  k.push(...figure(path.join(REPO, 'docs/evidence/sprint-5/fig1-failure-path.png'), 6.0, capRuns(ctx.fig('f.fail') + '.', 'Failure path inside the production scoring function. Open slots (amber) feed both pickup_urgency and long_term_care (red), so a roomier shelter gains twice while distance enters once. No term measures how urgent the case itself is.')));
  k.push(H2('5.3 The v2 weighting design'));
  k.push(P("The key design question was not “constant versus dynamic weights.” RescueNet already weighted every case differently through the Bedrock call. The question was how to keep case-specific behavior while making it reproducible, auditable and grounded in documented judgment. Three options were weighed against the Bedrock baseline (" + R('t.options') + "). The chosen design has three archetypes with one AHP weight vector each; a case’s weights are a probability-weighted blend of the three vectors."));
  k.push(tcap(ctx.tbl('t.options') + '.', 'Options considered for setting the weights'));
  k.push(table([2750, 2250, 2400, 1960], ['Option', 'Strength', 'Weakness', 'Decision'], [
    ['A. One fixed AHP set for every case', 'Simplest; fully auditable; 10 judgments', 'Ignores severity: an injured animal weights vet care no more than a healthy one', 'Last rung of the fallback ladder'],
    ['B. One AHP vector per archetype, blended by classifier probabilities', 'Case-specific and continuous, yet every weight traces to a judgment; reproducible given the probabilities', '30 judgments; adds a classifier that must itself be evaluated', '**Chosen**'],
    ['C. Keep LLM-written weights', 'Most flexible; no elicitation effort', 'Not reproducible, not auditable, no documented basis', 'Kept only as the frozen v1 baseline'],
    ['D. Learned weights (Liu, 2009; Hady et al., 2025)', 'Potentially best long run', 'Needs outcome data that does not exist yet', 'Deferred'],
  ], { size: 16 }));
  k.push(gap(80));
  k.push(P("**Archetypes.** INJURED_CRITICAL (visibly injured or ill, needs a vet soon), URGENT_TRANSIENT (healthy-looking but at risk or mobile, and the reporter cannot hold it), and STABLE_ROUTINE (secured and stable, no immediate danger). Three match the situations the existing prompt already distinguished and keep the elicitation to 30 pairwise judgments."));
  k.push(P("**AHP procedure (Saaty, 1980), run once per archetype.** The judge scores all 10 pairs of the five factors on the 1 to 9 scale. Each column is normalized, and the row averages give the weight vector (an approximation of the principal eigenvector; the harness also computes the eigenvector by power iteration and reports the largest difference, 0.011, so the cheaper method was kept). The consistency index is CI = (λmax − n) / (n − 1) with n = 5, and the consistency ratio is CR = CI / RI with RI(5) = 1.12, re-verified against Saaty’s table. A matrix is accepted only if CR < 0.10. A passing CR shows internal consistency only, not that the judgments are substantively right, which is why a sensitivity check is a second safeguard. " + R('t.ahp') + " gives the adopted vectors."));
  k.push(tcap(ctx.tbl('t.ahp') + '.', 'Adopted AHP weight vectors and consistency (judgments in Appendix C)'));
  k.push(table([2200, 1000, 1150, 1150, 1100, 1260, 700, 800], ['Archetype', 'vet care', 'pickup urgency', 'species match', 'proximity', 'long-term care', 'CR', 'λmax'], [
    ['INJURED_CRITICAL', '0.547', '0.164', '0.087', '0.147', '0.055', '0.034', '5.152'],
    ['URGENT_TRANSIENT', '0.065', '0.387', '0.109', '0.387', '0.053', '0.023', '5.103'],
    ['STABLE_ROUTINE', '0.078', '0.094', '0.255', '0.168', '0.405', '0.022', '5.098'],
  ], { size: 16, align: [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  k.push(note('The hypotheses behind the vectors (vet care dominates for injured cases, and so on) were stated before the elicitation. The magnitudes are the weakest part: the sources the judgments were proposed from support direction, not size (KI-02).'));
  k.push(H2('5.4 Dynamic per-case weights, fallback and flag'));
  k.push(P("The Bedrock call no longer invents weights. At temperature 0 it returns a probability p for each archetype, summing to 1, alongside the hard constraints and urgency level. A pure function then computes the case’s weights as a convex combination:"));
  k.push(...code(["w(case) = p_IC * w_INJURED_CRITICAL + p_UT * w_URGENT_TRANSIENT + p_SR * w_STABLE_ROUTINE"]));
  k.push(P("Each vector sums to 1, so w(case) sums to 1 automatically; a one-hot p returns exactly one archetype’s vector; and given p, the weights and every downstream score are fully deterministic. The only non-deterministic step in the path is the upstream classification that produces p, which is why the classifier’s run-to-run spread is measured separately (Section 7.4) instead of passing through as if it were part of the weighting method. Hard constraints (vet on site, species accepted) are unchanged, so a mandatory need is never overridden by a weighted score."));
  k.push(...figure(FIGSRC('HardStop2_DesignReview', '0707c46e865d4c1e34ab246480c0b7624cb3ecfd.png'), 6.3, capRuns(ctx.fig('f.weights') + '.', 'Dynamic weight derivation, fallback and degradation ladder. Dashed red marks what is new this term.')));
  k.push(P("Classifier output is schema-validated and renormalized; if it is missing, malformed or the call fails, the deployed code falls back to the STABLE_ROUTINE vector (an AHP vector, not a hand-coded constant); the revised code chooses the fallback vector from injury cues (Section 6.5). A `WEIGHTING_MODE` setting selects `llm` (the original behavior, the default), `archetype` (full blend) or `top` (highest-probability archetype only), and the arbitrator reads the same `softWeights` field in every mode, so rollback is a configuration change. The stored needs profile gains `archetypeProbabilities` and `weightsVersion`, so any assignment can be audited after the fact."));
  k.push(P("**A decision from my code review, now implemented in code but not deployed.** Reviewing the fallback, I decided that an unusable classifier result should default to the highest severity (INJURED_CRITICAL) when the report shows signs of injury, not always STABLE_ROUTINE, because under-treating an injured animal is the worse error. That reverses the Hard Stop 2 fallback. It was implemented for Hard Stop 6 (Section 6.5) and is unit-tested, but it has not been deployed, so the evidence in Sections 8.4 and 8.5 describes the original STABLE_ROUTINE fallback."));
  k.push(H2('5.5 Alternatives and edge cases'));
  k.push(P("Six sub-decisions inside the chosen design each had a stated alternative: three archetypes rather than two or five, a soft blend rather than a hard assignment (kept as a ladder rung), the row-average rather than the eigenvector, an LLM classifier at temperature 0 rather than a rule-based one (a rule-based classifier is kept as a cheap comparison), deriving weights in `needs-profile` rather than at scoring time, and an AHP vector as the fallback profile. Edge cases considered: mixed cases (injured and loose in traffic, exercised by SYN-07), malformed or non-normalized classifier output (unit-tested with injected faults), Bedrock errors or throttling (SYN-08), a needs profile that arrives late, no bids or all bids failing hard constraints (existing escalation path, unchanged), and near-ties between shelters (the harness requires a documented tie-break). A confident but wrong classification cannot be eliminated, only measured and bounded by the hard constraints."));
  k.push(H2('5.6 Design changes since the proposal'));
  k.push(P("Two changes were disclosed at the time, not absorbed. First, the proposal framed the work as replacing hand-picked constants with a single AHP weight set; reading the needs-profile code showed that weights were already per case, so the work became the three-archetype blend and its scope grew from the arbitrator alone to the arbitrator plus the weight-derivation step. Second, the species-match defect, a headline fix in the proposal, shrank to a small regression test, because the arbitrator already excludes non-accepting shelters when `needs-profile` emits a species constraint, so the defect distorts scores only for cases without one. Auditing the design package also corrected three earlier errors: a sequential data-flow diagram that the EventBridge rules show to be a fan-out, a mislabelled unused table in the literature brief, and a weaker verification standard that I replaced with reading every rule and call site."));

  return k;
};
