// Part 1: front matter and Sections 1 to 5.
const path = require('path');
const H = require('./helpers');
const { P, H1, H2, H3, bullet, numbered, table, callout, code, gap, figure, capRuns, tcap, note, Paragraph, TextRun, AlignmentType, COL, SANS, BODY } = H;
const FIG = (f) => path.join(__dirname, 'fig', f);
const FIGSRC = (d, f) => path.join(__dirname, 'fig', d, f);
const REPO = '/Users/manoj/Downloads/rescuenet';

module.exports = function content1(ctx) {
  const R = ctx.ref;
  const k = [];

  // ---------------- Title block and abstract
  k.push(new Paragraph({ spacing: { before: 200, after: 60 }, children: [new TextRun({ text: 'CISC 699 Applied Project in Computer Information Sciences', font: SANS, size: 19, color: COL.grey })] }));
  k.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: 'Calibrated Multi-Factor Case Routing for RescueNet', font: SANS, size: 44, bold: true, color: COL.dark })] }));
  k.push(new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: 'Full draft of the final technical report', font: SANS, size: 26, color: COL.teal })] }));
  k.push(table([2100, 7260], null, [
    ['**Student**', 'Manoj Venkatachalaiah'],
    ['**Instructor**', 'Majid Shaalan, Ph.D.'],
    ['**Assignment**', '11 Full Draft Submission (due November 15, 2026, 11:59 PM EST)'],
    ['**Prepared**', 'November 15, 2026'],
    ['**Repository**', 'github.com/manojvprimary/rescuenet (private), branch `sprint-6/full-draft`, tag `v0.6.0-full-draft`. A self-contained evidence archive is submitted with this report (Appendix A).'],
  ], { size: 17 }));
  k.push(gap(160));
  k.push(H2('Abstract', { before: 120 }));
  k.push(P("RescueNet is a multi-agent system on AWS that routes reports of stray, injured and lost animals to animal shelters. Shelters bid on each case and an arbitrator scores the bids with a weighted match function. This project hardened that routing decision before any real shelter is asked to depend on it. I audited the deployed scoring function and documented its defects. I replaced the scoring weights that a language model wrote anew for every case with a reproducible design: three Analytic Hierarchy Process (AHP) weight vectors, blended per case by the probabilities a temperature-0 classifier assigns to three case archetypes, and deployed behind a configuration flag so that rollback is a setting change. I then built a pre-registered evaluation harness and ran a 4 × 4 ablation of four scoring formulas against four weighting methods on 16 synthetic cases."));
  k.push(P("The main finding is negative and bounded. With the production formula, all four weighting methods, including equal weights, route the same 7 of 12 informative cases to the annotated best shelter, so the weighting method was not what limited correctness. All five misses share one pattern: a farther shelter with more open slots outranks a nearer one, because open capacity enters the score twice. Counting capacity once raises correct routing to 9 or 10 of 12 when weights are case-specific, and to 11 of 12 when combined with a 10 km distance scale, but no contrast is statistically significant (the best is 3 cases to 0, p = 0.25). The cases are synthetic, were annotated by one person, and half of them (7 of the 12 informative ones) were written by the AI assistant, so the results are not an estimate of real-world routing accuracy. The deployed v2 path is auditable and reproducible. It is not shown to be more accurate than the original."));

  // ---------------- Draft status and feedback request
  k.push(H2('Draft status and feedback request', { pageBreakBefore: true, before: 0 }));
  k.push(callout('Status of this draft', [
    "**Complete:** all sections of the report are written from the project’s committed evidence, with " + R('count.fig') + " figures, " + R('count.tbl') + " tables, a full reference list, and four appendices (evidence index, case catalog, AHP judgments, the cumulative AI-use log). Every number traces to a committed result file (Appendix A).",
    "**Honestly still open:** no real case has been evaluated; the supervisor review has not taken place; there is no second annotator; the formula fix the evidence points to is designed but not implemented; the deck and the recorded walkthrough for Hard Stop 6 are separate deliverables and are not part of this draft. Section 11 lists each item with its status. Nothing in this draft is placeholder text.",
  ]));
  k.push(gap(120));
  k.push(callout('Where I most need feedback (two sections)', [
    "**1. Section 7, Evaluation Method (and its limits in Section 10).** This is the section that currently weakens the report’s credibility most. Every routing result rests on 12 informative synthetic cases, one annotator, formula variants and a second case set written by the AI assistant, and AHP judgments proposed by the assistant and adopted by me. Is the claim boundary I state in Section 2.4 the right one, and which single addition (an independent annotator, a real de-identified case, or shelter-expert formula variants) would most raise confidence?",
    "**2. Section 9, Discussion.** I frame the headline as “the scoring formula, not the weighting method, limited correctness, and v2 is auditable rather than more accurate.” Given that the weighting method matters once the formula stops double-counting capacity, should the final report keep that framing, or lead with the pre-registered method and treat the interaction as the finding?",
  ], COL.amber, '9A6B12'));
  k.push(note('Supervisor prompt from the assignment: which section currently weakens the report’s credibility the most? My answer is Section 7, for the reasons above.'));
  k.push(H2('Contents', { before: 200 }));
  k.push('__TOC__');

  // ---------------- 1. AI usage log
  k.push(H1('1. AI Usage Log and Academic Integrity', { pageBreakBefore: true, before: 0 }));
  k.push(P("As in my earlier submissions, this section leads. Claude (Anthropic, Claude Sonnet 5.5) assembled this draft from my own earlier submissions and the repository, wrote the report generator, and drew the three new figures. The argument is the one my earlier submissions already made, and I am responsible for every claim in it; I have reviewed page 2, this section, Section 10.3 and the limitation box, and the other sections have not had a line-by-line read by me (see “Human verification” below). The complete cumulative log is Appendix D; Entry 28 is the entry for this document."));
  k.push(tcap('Entry 28.', 'Full draft of the final report'));
  k.push(table([2300, 7060], ['Field', 'Detail'], [
    ['Tool', 'Claude (Anthropic, Claude Sonnet 5.5)'],
    ['Date / phase', 'Week 11 (2026-11-15), 11 Full Draft Submission'],
    ['Purpose', 'Assemble the full draft of the final report from my earlier submissions and repository evidence, and produce the new figures.'],
    ['Prompt / task summary', 'Read the assignment and rubric; read Hard Stops 1 to 4, the midpoint memo, the results memo, the literature brief, the GRAD 695 report, the known-issues list, the pre-registration and the result files; write the report and its generator; draw the overview, evaluation-design and heatmap figures; generate the case catalog and AHP appendices from committed JSON; embed this log.'],
    ['Output used', 'This document and its PDF, the generator under `docs/evidence/sprint-6/`, and the evidence archive.'],
    ['Affected section / artifact', 'The whole report. No application code, fixture, annotation or result file was changed.'],
    ['Human verification', 'The generator asserts the headline numbers against `eval/results/ablation.json` and `docs/evidence/sprint-5/error-analysis.json` and stops if they differ. The test suite was re-run on 2026-11-15: 122 tests in 8 suites passed. The Wilson (1927) citation was checked against publisher metadata. Every figure was inspected after rendering and two layout defects were fixed. **Not verified this session:** the other 14 bibliography entries (verified in Weeks 3 and 4, Entries 7 and 10, not re-fetched) and the prose, which was checked against my earlier documents rather than re-derived.'],
    ['Final student revisions', 'On 2026-11-15 I reviewed page 2 (status and feedback request), Section 1 including this entry, Section 10.3 and the limitation box, and requested no changes. I confirmed the two sections named in the feedback request. I have not read the other sections line by line.'],
  ], { size: 16 }));
  k.push(gap(120));
  k.push(H3('What the AI did and what I decided across the project'));
  k.push(table([3300, 1900, 4160], ['Decision or step', 'Who', 'Basis'], [
    ['Project scope: harden the router, not replace the architecture', 'Supervisor’s mandate; scoped by the student', 'Hard Stop 1, Section 3; scope capped at three archetype profiles by the supervisor on Sep 27'],
    ['Three-archetype AHP design', 'Student asked the design question; AI drafted; supervisor approved Sep 27', 'Hard Stop 2, Section 2.2'],
    ['The 30 AHP judgments', 'AI proposed from five cited sources; student adopted', 'Single judge; disclosed in every report since Hard Stop 3 (Entry 20)'],
    ['Set 1 cases and annotations (8)', 'Student', 'Committed before any harness existed (`fdb6171`)'],
    ['Set 2 cases and annotations (8); formula variants F1 to F3', 'AI wrote; student read all eight and approved', 'Approval recorded with file hash (`docs/evidence/sprint-4/annotation-approval.txt`); no edits requested'],
    ['Code, tests, harness, this report', 'AI', 'Verified by execution and by the checks above, not by line-by-line reading'],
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
  k.push(bullet("An error analysis showing that all five misses of the production formula share one cause, capacity counted twice, and which change fixes which miss (Section 8.3)."));
  k.push(bullet("An honest account of what the evidence cannot show: it is synthetic, single-annotator and partly AI-authored (Sections 9 and 10)."));
  k.push(H2('2.4 Scope and claim boundary'));
  k.push(callout('The claim this report makes, and does not make', [
    "**It claims:** on 12 informative synthetic cases, the production scoring formula makes the weighting method irrelevant, the five misses share one traceable cause, and counting capacity once is the change that lets case-specific weights matter. The deployed v2 path behaves as designed on a demo pipeline.",
    "**It does not claim:** that RescueNet routes real animals correctly, that v2 routes better than v1, that any difference reaches statistical significance, or that the AHP weights are expert-validated. Every routing result comes from 12 informative synthetic cases annotated by one person, with seven of the twelve drafted by the AI assistant and approved but not authored by me.",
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
  k.push(P("The success criteria were fixed in the Hard Stop 1 proposal and revised once, in Hard Stop 2, when the design changed (Section 5.6). " + R('t.sc') + " gives each criterion, its target, and its status at this draft, with the evidence limit stated beside the status."));
  k.push(tcap(ctx.tbl('t.sc') + '.', 'Success criteria and status at this draft'));
  k.push(table([620, 3000, 1500, 4240], ['ID', 'Criterion (target)', 'Status', 'Evidence and its limit'], [
    ['SC1', 'Species check uses membership, with a regression test', 'Achieved', '9 tests including a mutation check; deployed 2026-10-18 with the arbitrator.'],
    ['SC2', 'AHP vector per archetype with CR < 0.10; no single judgment change flips 2 or more cases', 'Achieved; validity partial', 'CR 0.034, 0.023, 0.022; 60 one-step perturbations, largest flip count 1. Single judge; judgments AI-proposed; small case set.'],
    ['SC3', 'v2 matches the annotation in at least as many cases as v1; disagreements explained', 'Met, weakly', 'A tie: by raw score v1 and v2 each get 3 of 6 in set 1 and choose the same winners; 7 of 12 each under the production formula across both sets. No real case.'],
    ['SC4', 'Deployed with no regression or added latency (about 30 s); rollback by flag', 'Achieved on a small sample', '13 of 13 cases assigned, 0 error lines, 23.0 to 29.2 s; rollback 7.3 s. One environment; v2 not promoted to default.'],
    ['SC5', 'Documentation accepted by the supervisor', 'Not yet', 'No supervisor review has taken place.'],
    ['NFR7', 'Scoring does not systematically favor a shelter characteristic', 'Cut', 'Deferred; the check was too small to detect bias (Section 10.3).'],
  ], { size: 16 }));
  k.push(gap(80));
  k.push(P("Functional requirements that matter to the argument: score each bid with AHP-derived weights (FR1); make weights a convex combination of the archetype vectors (FR7); validate classifier output and fall back safely (FR8); and keep the decision logic auditable (NFR5) and reproducible, so that the same inputs give the same weights and scores (NFR6). FR1, FR7 and NFR5 are achieved offline and on the deployed pipeline behind the flag. NFR6 and FR8 are achieved offline only: NFR6 by identical result hashes across repeated runs, and FR8 because the live fallback was never exercised (no classifier call returned invalid output)."));

  // ---------------- 5. System design
  k.push(H1('5. System Design'));
  k.push(H2('5.1 The existing system and the routing decision'));
  k.push(P(R('f.overview') + " shows the deployed system. The project changes two components, `needs-profile` (how weights are derived) and the `arbitrator` (how bids are scored), and treats everything else as a stable dependency. A submitted report fans out to the image, geocoding and duplicate-detection agents; once those finish, `CasePublished` fans out again to `needs-profile` and both bidding agents in parallel, and the arbitrator collects bids and assigns the case (" + R('f.flow') + ")."));
  k.push(...figure(FIG('f1-overview.png'), 6.3, capRuns(ctx.fig('f.overview') + '.', 'RescueNet system overview. Blue marks the two components this project changed; green is the GRAD 695 system, unchanged.')));
  k.push(...figure(FIGSRC('HardStop2_DesignReview', '342b7dd9933146c934f5b850de6a782a8f36f052.png'), 6.3, capRuns(ctx.fig('f.flow') + '.', 'Case-routing data flow, drawn from the EventBridge rules. Dashed red marks what this project modified.')));
  k.push(P("Two properties of the data flow shape the design. `needs-profile` and the bidders start at the same moment, so neither can assume the needs profile exists; the current code handles this with bounded waits and then a default profile, and v2 replaces that default with an AHP vector. And bids from tier-1 (live capacity feed) and tier-2 (human coordinators on Slack) are identical `ShelterBid` records by the time they reach the arbitrator, so scoring needs no tier-specific logic."));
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
  k.push(P("Classifier output is schema-validated and renormalized; if it is missing, malformed or the call fails, the case falls back to the STABLE_ROUTINE vector (an AHP vector, not a hand-coded constant). A `WEIGHTING_MODE` setting selects `llm` (the original behavior, the default), `archetype` (full blend) or `top` (highest-probability archetype only), and the arbitrator reads the same `softWeights` field in every mode, so rollback is a configuration change. The stored needs profile gains `archetypeProbabilities` and `weightsVersion`, so any assignment can be audited after the fact."));
  k.push(P("**A decision from my code review that is not yet implemented.** Reviewing the fallback, I decided that an unusable classifier result should default to the highest severity (INJURED_CRITICAL), not STABLE_ROUTINE, because under-treating an injured animal is the worse error. That reverses the Hard Stop 2 fallback, changes tests and the deployed function, and is scheduled (B-14) after this submission, so the evidence in this report describes the original STABLE_ROUTINE fallback."));
  k.push(H2('5.5 Alternatives and edge cases'));
  k.push(P("Six sub-decisions inside the chosen design each had a stated alternative: three archetypes rather than two or five, a soft blend rather than a hard assignment (kept as a ladder rung), the row-average rather than the eigenvector, an LLM classifier at temperature 0 rather than a rule-based one (a rule-based classifier is kept as a cheap comparison), deriving weights in `needs-profile` rather than at scoring time, and an AHP vector as the fallback profile. Edge cases considered: mixed cases (injured and loose in traffic, exercised by SYN-07), malformed or non-normalized classifier output (unit-tested with injected faults), Bedrock errors or throttling (SYN-08), a needs profile that arrives late, no bids or all bids failing hard constraints (existing escalation path, unchanged), and near-ties between shelters (the harness requires a documented tie-break). A confident but wrong classification cannot be eliminated, only measured and bounded by the hard constraints."));
  k.push(H2('5.6 Design changes since the proposal'));
  k.push(P("Two changes were disclosed at the time, not absorbed. First, the proposal framed the work as replacing hand-picked constants with a single AHP weight set; reading the needs-profile code showed that weights were already per case, so the work became the three-archetype blend and its scope grew from the arbitrator alone to the arbitrator plus the weight-derivation step. Second, the species-match defect, a headline fix in the proposal, shrank to a small regression test, because the arbitrator already excludes non-accepting shelters when `needs-profile` emits a species constraint, so the defect distorts scores only for cases without one. Auditing the design package also corrected three earlier errors: a sequential data-flow diagram that the EventBridge rules show to be a fan-out, a mislabelled unused table in the literature brief, and a weaker verification standard that I replaced with reading every rule and call site."));

  return k;
};
