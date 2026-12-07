# AI-Use Log

Structured, per-instance disclosure of AI assistance, reformatted in CISC 699 Week 1 to match the schema requested in general class feedback: tool, date/phase, purpose, prompt/task summary, output used, affected section/artifact, human verification, final student revisions. Superseded the earlier narrative-only log kept during ISEM 502 and GRAD 695.

---

## Entry 1 — Code Audit

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 1 (2026-09-06), pre-launch-packet code review
- **Purpose:** Identify defects in the arbitrator and geocoding-agent Lambda functions to motivate the CISC 699 project scope.
- **Prompt / Task Summary:** Review `lambda/arbitrator/index.ts` and `lambda/geocoding-agent/index.ts` for logic and calibration issues; verify findings against a live test on the deployed system.
- **Output Used:** Identification of the `specScore` array-existence defect, hand-picked normalization constants, and the unprovisioned AWS Location Service Place Index.
- **Affected Section / Artifact:** Launch packet Sections 1, 3.2, 3.10 (Risks); Appendix A (this log's companion, `ENGINEERING_LOG.md`).
- **Human Verification:** Findings checked directly against source code; the geocoding fallback was independently confirmed by submitting a real test case to the live AWS account and reading the resulting DynamoDB record.
- **Final Student Revisions:** None required — findings were code- and test-verified before being written up.

## Entry 2 — Literature Research

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 1, initial bibliography and post-feedback addition
- **Purpose:** Identify credible, current sources on multi-agent task allocation, AHP, and market-based routing relevant to the arbitrator.
- **Prompt / Task Summary:** Search for and verify real academic/technical sources; after supervisor feedback, specifically verify three named sources (2025 MARL survey, AWS Bedrock multi-agent GA, an auction-plus-AHP task-fitness paper).
- **Output Used:** Nine annotated bibliography entries (launch packet Section 6).
- **Affected Section / Artifact:** Section 6; Section 3.9 (Preliminary Literature).
- **Human Verification:** Each source's real existence, authorship, and publication details were independently confirmed via search before inclusion; no fabricated citation was accepted.
- **Final Student Revisions:** Student selected which candidate sources to keep and directed the specific relevance angle each annotation emphasizes.

## Entry 3 — Charter, Feasibility, and Revision Drafting

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 1, full drafting and post-feedback revision
- **Purpose:** Draft the charter, feasibility review, workspace section, and AHP protocol from student direction.
- **Prompt / Task Summary:** Draft launch-packet Sections 2–5 and the AHP elicitation protocol (Section 3.4) from student-provided project history; revise per supervisor feedback.
- **Output Used:** Full section drafts, later revised.
- **Affected Section / Artifact:** Sections 2, 3, 4, 5.
- **Human Verification:** Reviewed and edited by the student before each submission.
- **Final Student Revisions:** Student redirected the shelter-portal framing from "deferred" to "gated stretch goal" (Section 3.6), and directed the addition of the AHP protocol and new sources after reading supervisor feedback.

## Entry 4 — Feedback Triage and Gap Analysis

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 2 (2026-09-13), pre-drafting for Hard Stop 1
- **Purpose:** Systematically map the instructor's RU-01 rubric feedback (88/100) and general class feedback onto concrete revisions required for the Hard Stop 1 Proposal Approval Package.
- **Prompt / Task Summary:** Given the pasted per-criterion instructor comments on Assignment 1, identify actionable items and cross-reference them against the Hard Stop 1 task list before drafting.
- **Output Used:** The "Response to Week 1 Supervisor Feedback" table (proposal Section 2).
- **Affected Section / Artifact:** Proposal Section 2.
- **Human Verification:** Student confirmed each item against the actual feedback text before marking it addressed; nothing was marked resolved without a corresponding change in the package.
- **Final Student Revisions:** Student decided to resolve the GitHub remote/issue-tracker item this week rather than defer it a second time, given it had already been flagged once.

## Entry 5 — Proposal Drafting (Background, Objectives, Success Criteria, MACP Framing, Project Plan)

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 2, full drafting
- **Purpose:** Revise the Week 1 charter into the formal proposal structure Hard Stop 1 requires, with explicit measurable success criteria and MACP-framed feasibility.
- **Prompt / Task Summary:** Restructure Week 1 charter content under the assignment's required headings; add measurable indicators not present in the Week 1 packet; reframe the feasibility review under Machine/Architecture/Computational/API headings; build a phased project plan aligned to the syllabus's 14-week schedule.
- **Output Used:** Proposal Sections 3 through 7 (Background and Problem Statement; Objectives and Intended Artifact; Success Criteria; MACP Feasibility Framing; Project Plan).
- **Affected Section / Artifact:** Proposal Sections 3, 4, 5, 6, 7.
- **Human Verification:** Reviewed by the student against the actual codebase, the live AWS account, and the syllabus's published 14-week schedule before inclusion.
- **Final Student Revisions:** Student set the specific numeric thresholds in Section 5 (e.g., the CR < 0.10 consistency threshold, the ~30-second latency budget) and decided the four-phase boundary structure in Section 7.

## Entry 6 — Work Breakdown, Risk/Ethics Section, and Approval Brief

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 2, full drafting
- **Purpose:** Produce the week-by-week work breakdown, the expanded risk/ethics/constraints section, and the one-page approval brief.
- **Prompt / Task Summary:** Draft a task backlog from the Section 7 project plan; expand the Week 1 risk list into explicit data-access, environment, ethics/privacy, and external-service-dependency categories; summarize the full proposal into a one-page brief covering what remains conditional and what evidence is expected by the next checkpoint.
- **Output Used:** Proposal Sections 8, 9, 10, and 11.
- **Affected Section / Artifact:** Proposal Sections 8, 9, 10, 11.
- **Human Verification:** Reviewed and edited by the student before submission; risk likelihoods and the approval brief's "conditional" items were checked against the student's own understanding of project status.
- **Final Student Revisions:** Student decided which open items from the Week 1 Supervisor Briefing Note remain genuinely open now that the GitHub item is resolved, and wrote the specific evidence commitments for the Week 4 checkpoint.

## Entry 7 — Literature Verification and Synthesis

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 3 (2026-09-20), literature expansion for RU-03
- **Purpose:** Identify and independently verify credible sources for three themes missing from the Week 1-2 bibliography: competing/comparable systems, evaluation strategy under sparse data, and AI governance/ethics standards.
- **Prompt / Task Summary:** Search for real, current sources on animal-shelter management software, offline/sparse-data evaluation methods for ranking systems, and NIST AI risk-management guidance; verify exact authors, venues, and dates before use.
- **Output Used:** Five new annotated bibliography entries and the literature synthesis narrative, including an explicit gap statement.
- **Affected Section / Artifact:** Literature and Requirements Brief, Sections 2 and 3.
- **Human Verification:** Every new source's real existence, exact title, authorship, and publication/announcement date was independently confirmed via search before inclusion; the NIST critical-infrastructure document was confirmed to be a concept note in development, not a finished profile, and is cited accordingly rather than overstated.
- **Final Student Revisions:** Student selected which five sources to add and directed the specific gap this project fills relative to each theme.

## Entry 8 — Requirements and Use Case Drafting

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 3, full drafting
- **Purpose:** Derive functional and non-functional requirements from the literature and domain context, and formalize the project's existing informal product-walkthrough flows into a structured use-case model.
- **Prompt / Task Summary:** Draft a requirements table tracing each requirement to either a literature source or a stakeholder need; convert the three flows already documented in docs/rescuenet-usecases.pdf into formal use cases (actor, trigger, preconditions, main flow, postcondition); produce one visual use-case diagram.
- **Output Used:** Literature and Requirements Brief, Sections 4 and 5, including the use-case diagram.
- **Affected Section / Artifact:** Sections 4, 5.
- **Human Verification:** Every use case was checked against the real product-walkthrough document and, where applicable, the actual Lambda code path it describes (e.g., dedup-agent's active-status query).
- **Final Student Revisions:** Student decided which requirements were mandatory versus stretch and confirmed the use-case actors matched the real system's actual actors rather than a generic template.

## Entry 9 — Domain Constraints and Data Source Inventory

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 3, full drafting
- **Purpose:** Profile the system's real DynamoDB tables for provenance, schema, and data-quality limitations, and enumerate domain constraints (latency, legal/privacy, data fields, hardware, interface, organizational policy).
- **Prompt / Task Summary:** Read the actual CDK database stack, GraphQL schema, and every Lambda's DynamoDB access pattern to build an accurate data-source inventory rather than a generic description; ground domain constraints in the real deployed system and prior weeks' findings.
- **Output Used:** Literature and Requirements Brief, Sections 6 and 7.
- **Affected Section / Artifact:** Sections 6, 7.
- **Human Verification:** Every table, field, and access pattern listed was confirmed directly against lib/stacks/database-stack.ts, lib/schema.graphql, and each Lambda's source file, not assumed.
- **Final Student Revisions:** Student directed the reframing of the IRB statement as an assumption subject to university policy (per Week 2 supervisor feedback) rather than a settled conclusion, and confirmed which data-quality findings (e.g., the unused caseId-index GSI) were worth disclosing as known limitations.

## Entry 10 — Citation Re-Verification and Correction (Post-Feedback)

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 3 (2026-09-22), post-submission correction following RU-03 instructor feedback
- **Purpose:** Correct a bibliographic error the instructor identified in the Zhou et al. citation, and re-verify it properly this time.
- **Prompt / Task Summary:** Instructor feedback flagged that "the bibliographic details in the student's brief need correction." Re-fetched the actual Frontiers in Physics article page directly (not a search-result summary) to confirm the real author list, title, and publication date.
- **Output Used:** Corrected citation — Zhou, Y., Lan, Q., Yang, X., Wang, L., Li, G., Li, S., & Lyu, T. (2026), "Multi-agent task allocation method based on the cost-effectiveness maximization multi-round auction algorithm," Frontiers in Physics, 13 — replacing a version with the wrong year (2025 vs. actual 2026), a fabricated title, and incorrect middle initials for six of seven authors.
- **Affected Section / Artifact:** Literature and Requirements Brief, Sections 2 and 3.
- **Human Verification:** The original Week 3 verification had confirmed the paper's real existence and DOI but relied on a search-engine summary for the author list and title rather than the source page itself — an insufficient verification standard. This entry documents fetching the actual article page directly as the corrective standard going forward.
- **Final Student Revisions:** Student also directed softening two overstated claims the same feedback flagged: the "competing systems ignore routing" and project-niche conclusions in Sections 2 and 3 now explicitly note they rest on published documentation only, not an audit of undocumented internals.

## Entry 11 — Architecture, Data Flow, and Computational Method Drafting

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4 (2026-09-27), full drafting
- **Purpose:** Translate the approved RU-03 requirements into a formal architecture description, a data-flow diagram scoped to the arbitrator, and reproducible pseudocode for both the corrected scoring function and the AHP weight-derivation procedure.
- **Prompt / Task Summary:** Read the real Lambda source (arbitrator, needs-profile) and CDK stack to build an accurate component/responsibility table and data-flow diagram; derive AHP pseudocode including the verified Saaty random-index table; independently verify the RI(5)=1.12 value rather than assume it from memory.
- **Output Used:** Design Review Package, Sections 3, 4, and 5.
- **Affected Section / Artifact:** Sections 3, 4, 5.
- **Human Verification:** Components and code lines were checked against the Lambda source, but the first draft of the pipeline ordering (Figure 2) was wrong and was corrected after the EventBridge rules were read directly (see Entry 15); the RI(5) value was independently re-verified via search rather than trusted from training knowledge.
- **Final Student Revisions:** Student confirmed the arbitrator scope boundary drawn in Figure 2 matches the charter's Section 9 (Out-of-Scope) boundary exactly, and directed which real Bedrock prompt fields to show as the API contract example.

## Entry 12 — Test and Evaluation Plan, Traceability Matrix

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4, full drafting
- **Purpose:** Design a concrete, evidence-producing test and evaluation plan, including a defined synthetic-case matrix with ground-truth answers, and trace every RU-03 requirement to a design component and test method.
- **Prompt / Task Summary:** Define test types, metrics, acceptance thresholds, and comparison logic for SC1-SC5; construct a concrete synthetic case matrix varying species match, urgency, distance, capacity, and vet availability with expert-annotated expected outcomes; design a sensitivity/perturbation check answering the Week 2 supervisor-feedback request for a fairness check.
- **Output Used:** Design Review Package, Sections 8 and 9.
- **Affected Section / Artifact:** Sections 8, 9.
- **Human Verification:** The synthetic case matrix was checked by the student for domain plausibility before being accepted as ground truth.
- **Final Student Revisions:** Student set the specific perturbation design (±1 Saaty-scale step, one judgment at a time) for the sensitivity check and decided the highest-risk dependency call in Section 10.

## Entry 13 — Environment, API Contracts, and Supervisor Review Drafting

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4, full drafting
- **Purpose:** Document the real environment/toolchain plan and API contracts, and draft a genuine supervisor-review request rather than a self-review disclosure, directly applying the Week 3 feedback that a disclosed self-check does not substitute for the assignment-required review.
- **Prompt / Task Summary:** Confirm real runtime/dependency versions from package.json, tsconfig.json, and the CDK stack; pull a real Bedrock request payload from needs-profile/index.ts as the API contract example rather than a fabricated one; draft a short, sendable message requesting actual supervisor review of this package's highest-risk item before the deadline.
- **Output Used:** Design Review Package, Sections 6, 7, and 11.
- **Affected Section / Artifact:** Sections 6, 7, 11.
- **Human Verification:** Every version number and dependency in Section 6 was confirmed directly against package.json/tsconfig.json/cdk.json, not assumed from the Week 1 environment snapshot.
- **Final Student Revisions:** Student sent the supervisor-review email (Sep 26, 5:55 PM EDT) after the AI-drafted text was shortened and made more conversational at the student's direction; a follow-up on the later design change was sent at 7:14 PM EDT.

## Entry 14 — Design Revision: Dynamic Archetype-Blended Weighting

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4 (2026-09-26), design revision before Hard Stop 2 submission
- **Purpose:** Resolve the student's question of whether routing should use one settled weight set or case-specific weights, by checking what the code actually does and revising the design accordingly.
- **Prompt / Task Summary:** Re-read lambda/needs-profile/index.ts and lambda/arbitrator/index.ts to establish that weights are already generated per case by an unseeded Bedrock call; lay out three design options (single AHP set, AHP per archetype, LLM-only); revise the Design Review Package for the chosen option.
- **Output Used:** Revised Sections 2.2, 3, 4, 5, 7, 8, 9, 10, and 11 of the Design Review Package, including the archetype-blend method, the expanded test plan, and the frozen-v1 comparison design.
- **Affected Section / Artifact:** Most of the Design Review Package; also corrects the Hard Stop 1 framing of "constant hand-picked weights."
- **Human Verification:** The claim that weights are already per-case was verified against the source, not assumed; the species-check defect's real scope was re-checked against the hard-constraint filter and downgraded accordingly.
- **Final Student Revisions:** Student chose the archetype-blending option and directed that the design be as dynamic as possible, accepting the scope expansion into needs-profile. The three archetypes and all thresholds marked provisional are AI proposals for the student and supervisor to confirm or change.

## Entry 15 — Rubric Audit and Corrections

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4 (2026-09-26), audit before Hard Stop 2 submission
- **Purpose:** Check the Design Review Package against the RU-04 rubric and the assignment task list, and close the gaps found.
- **Prompt / Task Summary:** Compare each section with the five rubric criteria and nine tasks; re-read lib/stacks/lambda-stack.ts for the real event wiring; re-check every reader and writer of NEEDS_TABLE; add the missing tradeoff analysis, setup steps, data-validation steps, failure-mode table, interface table, revised success criteria, Figure 3, and the risks, dependencies, and gaps lists.
- **Output Used:** Sections 2.3, 3 (interface table), 5.4, 6.1 to 6.3, 8 (failure modes), 9 (revised success criteria), 11 (three-part lists), Figures 2 and 3; corrections to the RU-03 brief and engineering log.
- **Affected Section / Artifact:** Most of the Design Review Package, the RU-03 repository copy, ENGINEERING_LOG.md.
- **Human Verification:** The event fan-out was read from the EventBridge rules; the unused needs table was confirmed by searching every reference to NEEDS_TABLE. Both showed earlier AI-drafted claims were wrong (Entry 9 said every table and access pattern was confirmed against source, but the duplicated-needs-profile finding had been inferred, not verified), which is why they are disclosed.
- **Final Student Revisions:** Student requested the rubric check. Whether to tell the instructor about the RU-03 correction is the student's decision. Figures 2 and 3 were drawn by the AI as SVG from the verified design.

## Entry 16 — Incorporating the Supervisor's Response

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4 (2026-09-28), revision after supervisor reply
- **Purpose:** Read the supervisor's actual reply to the two emailed requests and revise the design and Section 11 to act on it, rather than only disclosing that a reply was expected.
- **Prompt / Task Summary:** Open and quote the supervisor's Sep 27, 8:59 PM EDT reply approving the three-archetype approach and requiring the blend to be explicit about being deterministic, documented, and reproducible; add that explicit statement to Section 5.3; update Section 11 with the quoted response and what was and was not directly addressed; note the class-wide deadline extension to Sep 29 and that this revision is being made to act on the response, not merely to use extra time.
- **Output Used:** Revised Sections 5.3 and 11 of the Design Review Package.
- **Affected Section / Artifact:** Sections 5.3, 11.
- **Human Verification:** The quoted reply was read directly from Outlook, not paraphrased from memory; the Canvas assignment page was checked directly for the real extended availability date (Sep 29, 11:59 PM) rather than computing it from the announcement's "two days" wording alone.
- **Final Student Revisions:** Student decided that the second-judge and evidence-base questions, not directly addressed in the reply, would be treated as resolved by proceeding rather than re-asked, consistent with the decision to stop emailing and document instead.

## Entry 17 — Fairness-by-Shelter-Characteristic Check

- **Tool:** Claude (Anthropic, Claude Sonnet 5)
- **Date / Phase:** Week 4 (2026-09-29), addition before resubmission
- **Purpose:** Add the second half of the Week 2 fairness/sensitivity request, which the sensitivity check alone did not cover: whether scoring systematically favors a shelter characteristic regardless of case merit.
- **Prompt / Task Summary:** Re-read the exact Week 2 feedback wording to separate its two asks (judgment sensitivity vs. input-factor fairness); design a won-share-vs-eligible-share method by shelter characteristic (tier, vet availability, distance, freshness); add it to Section 8 with an honest statistical-power caveat given only 9 planned cases; add a traceability row and a Week 7 build-order update.
- **Output Used:** New Section 8 subsection, Section 9 row NFR7, Section 11 Week 7 build step, of the Design Review Package.
- **Affected Section / Artifact:** Sections 8, 9, 11.
- **Human Verification:** The Week 2 feedback text was re-read verbatim rather than paraphrased from memory to confirm it named two distinct checks, not one.
- **Final Student Revisions:** Student requested this addition given the extended deadline; the specific characteristics checked and the "reported as counts, not percentages" honesty framing were directed by the student.

## Entry 18 — Implementation Sprint I: Code, Tests, and Engineering Documentation

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 5 (2026-10-03 to 2026-10-04), Implementation Sprint I check-in
- **Purpose:** Build the first runnable baseline of the Hard Stop 2 design: tested weight-derivation code, the species-match fix, test and smoke tooling, and the documentation and risk log the check-in requires.
- **Prompt / Task Summary:** From the approved design (Sections 5.3, 8, 11), generate `lambda/shared/weights.ts`, `scoring.ts`, `ahp-weights.json` (placeholder vectors), 36 Jest tests, a smoke script, a six-line arbitrator change, README/CHANGELOG/KNOWN_ISSUES/CONTRIBUTING/RISK_LOG/ARCHITECTURE_NOTES, and this sprint's reflection and submission package. AI-generated code and documents; no AI-generated measurements or results exist (none have been produced yet).
- **Output Used:** All of the above, committed on branch `sprint-1/baseline` and merged to `main` under tag `v0.1.0-baseline`.
- **Affected Section / Artifact:** The repository (new files plus `lambda/arbitrator/index.ts`, `package.json`, `README.md`); `docs/evidence/sprint-1/`.
- **Human Verification:** Verified by execution rather than reading: type-check clean before and after; 36 tests pass; a mutation check showed the regression tests fail against the original buggy logic; the documented steps were run on a fresh `git clone` in an empty directory (all exit codes 0); `cdk synth` succeeded on the author's machine. Two AI errors were caught and fixed during the sprint: an unpinned `ts-node` dependency, and a first evidence file with a blank exit code and a hand-typed line, which was regenerated from a capture script. Verified later (2026-10-04): the same steps pass under Node 20.20.2 (supplied temporarily via npx) on an anonymous clone of the public repo, with no engine warning; evidence in docs/evidence/sprint-1/node20-output.txt. Still not verified: synth on a machine without the author's AWS setup.
- **Final Student Revisions:** The student set the design and scope (archetype blending, three profiles, as approved by the supervisor on 2026-09-27) and requested this sprint build. The student reviewed the generated code and reported on 2026-10-04 that it looks good, and made no changes to it.

---

## Entry 19 — Implementation Sprint II: Evaluation Harness, Classifier Wiring, and Evidence

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 6 (2026-10-10 to 2026-10-11), Hard Stop 3
- **Purpose:** Build and run the first validation of the Hard Stop 2 design: AHP calculator, evaluation harness over pre-registered fixtures, `WEIGHTING_MODE` wiring in `needs-profile`, live classifier and v1-baseline runs, and the evidence capture.
- **Prompt / Task Summary:** From the approved design (Sections 5.2, 5.3, 8) and the Sprint I reflection plan, generate `lambda/shared/ahp.ts`, `match.ts`, `geo.ts`, `needs-classifier.ts`, the `needs-profile` change, `eval/` (fixtures, annotations, harness, sensitivity), the scripts, 72 new Jest tests, and the documentation updates. AI-generated code and documents. The student chose to run 42 live Bedrock calls (about $0.25) after being told the count and cost.
- **Output Used:** All of the above, on branch `sprint-2/validation`.
- **Affected Section / Artifact:** The repository (`lambda/`, `eval/`, `scripts/`, `test/`, docs); `docs/evidence/sprint-2/`.
- **Human Verification:** Verified by execution rather than reading: type-check clean; 108 tests pass under Node 25.9 and Node 20.20.2; the scoring extraction is pinned by an oracle test against a verbatim copy of the original code (216 comparisons) and the v1 prompt by golden files rendered from the pre-change handler; AHP references were computed in a separate Python implementation; the fixtures and annotations were committed before the harness and their hash re-checked in a fresh clone; three repeated runs per classifier give identical result hashes. Errors found and fixed during the sprint: an expected-winner computation that skipped the tie rule (SYN-08 test failed), a double comma from a scripted edit, a nested `npx` in the evidence script that produced empty hash lines. A metric (raw-score correctness) was added after seeing the first results because the tie rule had flattered v2; it is labelled as post hoc.
- **Final Student Revisions:** The student set the scope (three archetypes, approved by the supervisor on 2026-09-27) and authorised the live calls. The student did not read every generated line of code.

---

## Entry 20 — Evidence-Informed AHP Judgments (Proposed by AI, Adopted by the Student)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5), with web search and page fetch
- **Date / Phase:** Week 6 (2026-10-11), Hard Stop 3
- **Purpose:** Replace the student's own 30-question elicitation with literature-informed judgments, at the student's request ("instead of me having to make the decisions ... derive the weights"), while keeping the student as the judge of record.
- **Prompt / Task Summary:** Research what is known about injured-animal triage, loose-animal response priorities, and shelter capacity; propose a Saaty-scale answer for each of the 30 pairs with a per-pair rationale and source; check consistency (CR) before any harness run. The student asked for forum evidence (r/IndianPets, X); those sites could not be read by any available tool and no forum content is used.
- **Output Used:** `eval/ahp/evidence-informed-proposal.json` (sources, 30 answers, 30 rationales) and the three judgment files saved by `scripts/ahp-adopt.ts --adopt` after the student's decision; v1 vectors in `lambda/shared/ahp-weights.json`.
- **Affected Section / Artifact:** AHP vectors, SC2, KI-02, R-01.
- **Human Verification:** Five sources were read directly (DoveLewis triage guide and the 2010 ASV guidelines as PDFs; Hawaii County Animal Control, Million Cat Challenge, and the University of Illinois pages as web pages); claims taken from search snippets alone were discarded or flagged (for example the 2022 ASV edition and a University of Florida quotation were not relied on). The sources support direction (which factor matters more in which case) but none supports a magnitude on the 1-9 scale; the magnitudes are the AI's reading and the proposal says so. All three matrices passed CR < 0.10 on the first attempt with no tuning, and the proposal was committed (`92373a8`) before the harness was run against it. The student was shown the full table and reasoning before deciding.
- **Final Student Revisions:** The student reviewed the table and reasoning and adopted all 30 judgments unchanged (`93f895a`). The judgments are therefore AI-proposed and student-adopted, not the student's unaided elicitation; this is disclosed in Hard Stop 3 and in KI-02.

---

## Entry 21 — Hard Stop 3 Validation Package (This Document)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 6 (2026-10-11), Hard Stop 3: Early Implementation Validation Package
- **Purpose:** Assemble the submission from the repository's own files and evidence, and write the interpretation memo.
- **Prompt / Task Summary:** Generate this document, its two figures, and its tables from the committed results files (eval/results, eval/ahp, docs/evidence/sprint-2, git history). Every number in the tables is read programmatically from those files by the generator rather than typed. AI-generated text and figures.
- **Output Used:** This document, submitted to Canvas as the third hard-stop deliverable.
- **Affected Section / Artifact:** The whole package; the AI log (Section 1, Appendix A); the engineering log entry for Week 6.
- **Human Verification:** Pages were rendered and inspected; each headline figure was cross-checked against the fresh-clone evidence file (test count, result hashes, annotation hash). Two corrections to my own work are disclosed in Sections 6 and 7 (the raw-score metric added after seeing results; the capture script bug). The interpretation memo states what the evidence does not show. Reddit and X could not be read and are not cited.
- **Final Student Revisions:** The student set the scope, authorised the 42 live calls and the push to GitHub, and adopted the AHP judgments after reading the full table. Any edits the student makes to this document before submitting are not reflected in this entry.

---

## Entry 22 — Midpoint: Non-Production Deployment, Measurement, and Demo Scripts

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 7 (2026-10-18 to 2026-10-21), Midpoint Demo and Adjustment Memo
- **Purpose:** Produce the deployment-level evidence that Hard Stop 3 lacked: deploy the v2 code behind `WEIGHTING_MODE`, measure latency, errors, and rollback on the deployed pipeline, and make the live demo scripts work end to end.
- **Prompt / Task Summary:** Run a read-only `cdk diff`; snapshot the deployed functions; deploy the Lambda stack only; write `scripts/measure-v2.py` (13 cases: 6 under `llm`, 6 under `blend`, rollback, 1 verification case) and `scripts/demo-e2e.sh` / `scripts/demo-v2-live.ts`; run them against the student's AWS account. AI-generated scripts and operation of the AWS CLI.
- **Output Used:** The deployed state, `docs/evidence/sprint-3/` (pre-deploy snapshot, scrubbed deploy summary, `measure-v2.json`), and the three scripts.
- **Affected Section / Artifact:** The deployed `RescueNetLambda` stack (13 functions: new code plus one environment variable, default unchanged); the midpoint package.
- **Human Verification:** The diff was read before deploying (functions only; no IAM, table, or rule changes; the one API-key expiry change was left undeployed by deploying only the Lambda stack). A post-deploy end-to-end run under the unchanged `llm` default passed before any measurement. The measurement read the stored case records and the functions' own CloudWatch REPORT lines rather than relying on the script's printed output; 13 of 13 cases reached ASSIGNED and no error lines appeared in the nine pipeline functions' logs. Rollback was verified by running a case afterwards and checking the stored profile carried no v2 fields. Problems found along the way: the older `scripts/demo.sh` simulated a retired in-app Q&A and could not complete (replaced); my first demo script could not parse the intake response; the first measurement run died on an AWS clock-skew error when the laptop slept (retries added, run repeated from the start; the five cases from the aborted run remain in the table as test data).
- **Final Student Revisions:** I asked the student whether to deploy and which feature to name as the cut. The student declined the question prompt and instead told me, in chat, to go ahead without waiting and report afterwards, and said they did not mind which feature was cut. I therefore chose the options I had recommended (deploy, measure, roll back; cut the fairness check). The student has not reviewed the deployment steps or the scripts line by line.

---

## Entry 23 — Midpoint Package (Memo and Slide-Supported Demo)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 7 (2026-10-21), Midpoint Demo and Adjustment Memo
- **Purpose:** Assemble the midpoint submission: adjustment memo, slide-supported demo with captured evidence, current-state architecture figure, and updated backlog.
- **Prompt / Task Summary:** Generate the memo, the deck, and the figure from the repository's own evidence files (results JSON, `measure-v2.json`, the Hard Stop 3 feedback, the requirement and success-criteria tables from Hard Stop 2); every number is read from a file by the generator rather than typed. AI-generated text, tables, and figure.
- **Output Used:** The memo and the deck, submitted to Canvas.
- **Affected Section / Artifact:** The whole package; `ENGINEERING_LOG.md` Week 7; the backlog and issue log.
- **Human Verification:** Pages and slides were rendered and inspected; each figure was cross-checked against `docs/evidence/sprint-3/measure-v2.json` and the Hard Stop 3 evidence file. The memo states what the deployment evidence does not show (one dominant shelter in the demo roster, no isolated environment, no independent review).
- **Final Student Revisions:** The student set the scope and delegated the choice of the feature to cut. Any edits the student makes before submitting are not reflected here. This package was prepared after the Oct 18 deadline had passed.

---

## Entry 24 — Hard Stop 4: Pre-Registered Ablation, Second Case Set, and Live Calls

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 8 (2026-10-25), Hard Stop 4
- **Purpose:** Answer the question the Hard Stop 3 feedback left open (does the scoring formula or the weighting method limit routing correctness?) with a controlled, pre-registered ablation.
- **Prompt / Task Summary:** Write eight new evaluation cases and their annotations; run 32 live Bedrock calls (8 frozen v1 profiles, 24 temperature-0 classifier calls); write the pre-registration (question, 4x4 design, hypotheses, decision rules, limits); implement the grid runner, its statistics (exact sign test, Wilson intervals) and 14 tests on synthetic inputs; run it; run a labelled post-hoc variant; capture clean-clone evidence. AI-generated cases, annotations, formula variants, code, and analysis.
- **Output Used:** `eval/fixtures-set2/`, `eval/annotations-set2.json`, `docs/ABLATION_PREREGISTRATION.md`, `eval/ablation.ts`, `scripts/run-ablation.ts`, `eval/results/ablation*.json`, `docs/evidence/sprint-4/`.
- **Affected Section / Artifact:** The Hard Stop 4 package; KI-11 (now tested); the backlog items B-01 and B-02.
- **Human Verification:** Order of events is recorded in git: set-2 cases and annotations were committed (`fe064ca`) before any ablation code, and the pre-registration with the runner (`70c3835`) before any result; the run itself used only committed files. The runner's production formula is pinned to the arbitrator's scoring by a test; tests used synthetic inputs only so no result was visible before the pre-registration. Clean-clone evidence under Node 20: 122 tests pass and three runs give identical result hashes for both the pre-registered and the post-hoc variants; both annotation files are byte-identical to the commits that added them. Problems found: the zero-slot bid in set-1 case SYN-04 is one the tier-1 agent never sends in production (found from the ablation output and confirmed in the code; reported, not edited); the clean-clone script initially printed empty hash lines because the runner mishandled absolute output paths (found by reading the output, fixed, re-run). Limits stated in the document: the formula variants and the set-2 cases were written by the same AI and aimed at the same trade-offs, so a good score for them is a lead, not independent validation.
- **Final Student Revisions:** The student read the eight set-2 annotations and replied "approve all" (recorded in `docs/evidence/sprint-4/annotation-approval.txt`); no change was requested. The student was not told the number or cost of the 32 live Bedrock calls (about $0.20) before they were made; the AI ran them under the student's general "go" and reported them afterwards. The student then reviewed five highest-risk areas in a chat session, item by item, with replies recorded verbatim in `docs/evidence/sprint-4/student-review-record.md`: items 1 to 4 (scoring function, weight blend and fallback, classifier path, harness tie rule) were answered in detail and led to decisions and issues KI-23 and KI-24; item 5 (the ablation and five AHP judgments) was answered with a general approval only.

---

## Entry 25 — Hard Stop 4 Technical Evidence Review (This Document)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 8 (2026-10-25), Hard Stop 4
- **Purpose:** Assemble the evidence review from the repository's own files.
- **Prompt / Task Summary:** Generate the document, its figures and tables from the committed results (`eval/results/ablation*.json`, `docs/evidence/sprint-4/`, the measurement and midpoint files). Every number in the tables is read from a file by the generator. AI-generated text, tables, and figures.
- **Output Used:** The submitted document.
- **Affected Section / Artifact:** The whole package; the engineering log (Week 8).
- **Human Verification:** Pages were rendered and inspected; headline numbers were cross-checked against the clean-clone evidence file. The student-review section contains only what the student wrote; it is not filled in by the AI.
- **Final Student Revisions:** The student-review section contains the student's replies exactly as typed. The student set the decisions listed in Section 1.4 of the document. Any other edits the student makes after this entry was written are not reflected here.

---

## Entry 26 — Results and Limitations Memo and Error Analysis (This Document)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 9 (2026-10-31), Results and Limitations Memo
- **Purpose:** Turn the Hard Stop 4 ablation into a results-and-limitations argument and find out why the production formula misses the cases it misses.
- **Prompt / Task Summary:** Write `scripts/error-analysis.ts` (per-case score gaps for every formula under the v2 blend weights); render two figures; draft the memo from `eval/results/`, `KNOWN_ISSUES.md`, `docs/RISK_LOG.md` and the Hard Stop 3 and 4 documents.
- **Output Used:** The script, `docs/evidence/sprint-5/error-analysis.json`, the memo and its two figures.
- **Affected Section / Artifact:** Memo Section 5 (error analysis) is new analysis; the other sections restate earlier evidence. KI-11 and KI-22 are referenced, not changed.
- **Human Verification:** The five missed cases and their winners in the error analysis match the pre-registered `eval/results/ablation.json` exactly; headline counts in the memo are computed from the result files by the document generator, not typed. Supervisor feedback on the memo was not obtained.
- **Final Student Revisions:** The student chose to start this assignment after the Hard Stop 4 submission and set the discussion topic; any later edits the student makes are theirs.

---

## Entry 27 — Discussion 09 Post Draft (Unexpected Result)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 9 (2026-10-31), Discussion 09
- **Purpose:** Draft the required post about one genuine unexpected result, in the format classmates were using.
- **Prompt / Task Summary:** Choose the unexpected result (weighting method irrelevant under the production formula), take every figure from `eval/results/ablation*.json`, and write the five required parts plus a question for classmates.
- **Output Used:** The draft, for the student to review and post themselves.
- **Affected Section / Artifact:** None in the repository.
- **Human Verification:** Every number was checked against the committed result files before the draft was shown.
- **Final Student Revisions:** To be recorded when the student posts; the student posts and may edit before posting.

## Entry 28 — Full Draft of the Final Report (Assignment 11)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 11 (2026-11-15), 11 Full Draft Submission
- **Purpose:** Assemble the full draft of the final technical report from the student's own earlier submissions and repository evidence, and produce the new figures.
- **Prompt / Task Summary:** Read the assignment and rubric; read Hard Stops 1 to 4, the midpoint memo, the results memo, the literature brief, the GRAD 695 report, `KNOWN_ISSUES.md`, the pre-registration, and the result files; write the report text and its generator; draw the system overview, evaluation design and results heatmap (the heatmap is rendered from `eval/results/ablation.json`); generate the case catalog and AHP judgment appendices from the committed JSON; embed this cumulative log.
- **Output Used:** `docs/CISC699_Full_Draft_Final_Report.docx` and its PDF, the generator under `docs/evidence/sprint-6/`, and an evidence archive for audit.
- **Affected Section / Artifact:** The whole report. No application code, fixture, annotation or result file was changed.
- **Human Verification:** The generator asserts the headline numbers against `eval/results/ablation.json` and `docs/evidence/sprint-5/error-analysis.json` and stops if they differ. The test suite was re-run on 2026-11-15 (122 tests in 8 suites passed). The Wilson (1927) citation was checked against publisher metadata. Every figure was inspected after rendering and two layout defects were fixed. Not verified this session: the 14 other bibliography entries were verified in Weeks 3 and 4 (Entries 7 and 10) and were not re-fetched; prose was checked against the source documents, not re-derived.
- **Final Student Revisions:** On 2026-11-15 the student reviewed page 2 (status and feedback request), Section 1 including this entry, Section 10.3 and the limitation box, and requested no changes; the two sections named in the feedback request were confirmed. The remaining sections have not had a line-by-line read by the student.

## Entry 29 — Hard Stop 6 Walkthrough Script and Run Sheet (Draft)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 11 (2026-11-15), preparation for Hard Stop 6
- **Purpose:** Draft the run sheet and talking points for the recorded walkthrough that Hard Stop 6 requires, so the student can record it from structured notes.
- **Prompt / Task Summary:** Read the Hard Stop 6 assignment and rubric and the Hard Stop 4 feedback; run every command the script tells the student to run (`npm run typecheck`, `npm test`, `npm run smoke`, `scripts/run-ablation.ts`, `scripts/error-analysis.ts`) and record the real output and timings; write a timed 10-minute run sheet with a confirmed-versus-unresolved card.
- **Output Used:** `docs/HARDSTOP6_WALKTHROUGH_SCRIPT.docx` and its PDF. The talking points are suggestions for the student to adapt, not a transcript.
- **Affected Section / Artifact:** None in the evidence. Running the ablation script rewrote `eval/results/ablation.json` once (only the `provenance.commit` field changed, results identical); the assistant restored the committed file with `git checkout` and documented the `--out` flag in the script.
- **Human Verification:** Commands were executed and their output checked (122 tests in 8 suites passed; ablation hash `45369f37a0ab9a73…`; error analysis prints "5 of 5 F0 misses are the same pattern"). Line numbers in `match.ts` and `weights.ts` were read from the files. Not verified: the live-demo option was not run (it creates a case in the AWS account and posts to Slack); the remaining-work statuses depend on the student's progress, which the script leaves as blanks. **Revision 2026-11-17:** after the instructor posted Full Draft feedback, the assistant read it from Canvas and rewrote Section 6 of the script around its four priorities, replaced the "all 5 misses share one cause" line with the instructor's "consistent, identifiable contributor" wording (the error analysis agrees: SYN-04 does not flip under F1, F2 or F3), and added the instructor's three-type sort of findings. The same overstated "one cause" wording remains in the submitted Full Draft report (abstract, claim box, contributions list, Section 9) and was corrected in the Hard Stop 6 revised report (Entry 31, 2026-11-22).
- **Final Student Revisions:** To be recorded when the student has recorded the walkthrough. The student should state in the recording that the talking points were drafted with AI assistance.

## Entry 30 — Revised Scoring Formula, Eligibility Rule, Classifier Fail-Safe and Tests (Hard Stop 6)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 12 (2026-11-18), Hard Stop 6, responding to the Full Draft instructor feedback (priority 2)
- **Purpose:** Implement the revised scoring (capacity counted once) as a flagged, testable change with an open-slot eligibility rule; add regression tests for SYN-01, 04, 05, 11, 12; add the planned highest-severity fallback for a failed classifier and tests for malformed classifier output; produce a before/after comparison.
- **Prompt / Task Summary:** The student asked that the instructor's feedback be incorporated into the next deliverable. The assistant read the feedback from Canvas and wrote the code, tests and comparison script described above.
- **Output Used:** `lambda/shared/match.ts`, `lambda/arbitrator/index.ts`, `lambda/shared/weights.ts`, `lambda/shared/needs-classifier.ts`, `lambda/needs-profile/index.ts`, `lib/stacks/lambda-stack.ts`, `test/formula.test.ts`, `test/needs-profile.test.ts`, `scripts/compare-formulas.ts`, `docs/evidence/sprint-7/`, KI-22 and KI-23 updates, changelog.
- **Affected Section / Artifact:** Report Sections 5.4, 6.1, 6.5, 8.3, 8.6 and 9 (revised in Entry 31); evidence under `docs/evidence/sprint-7/` (new). The flag is off by default and nothing is deployed.
- **Human Verification:** Executed by the assistant: `npx tsc --noEmit` clean; `npm test` 172 passed in 9 suites (was 122 in 8); smoke test passed; the pre-registered ablation hash `45369f37a0ab9a73…` is unchanged; the comparison script's parity check passed and its result hash is stable across two runs. One finding the assistant did not expect: the revised scoring alone awards SYN-04 to the zero-slot shelter under three of four weighting methods, which the eligibility rule removes. The change to an existing test (failed classifier on an injured report) is deliberate and listed in the changelog. Not verified: the student has not yet read the diff; the injury-cue word list is a heuristic and is not validated on real reports; the flag has not been exercised against the deployed stack.
- **Final Student Revisions:** To be recorded when the student has reviewed the diff and the comparison table.

## Entry 31 — Revised Final Report (Hard Stop 6) and Generator Clean-Up (This Document)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 12 (2026-11-22), Hard Stop 6, responding to the Full Draft instructor feedback (priorities 3 and 4 and the Section 7 and 9 comments)
- **Purpose:** Revise the full-draft report: soften the single-cause claim, restructure Section 9, separate verified behavior from observed results and proposals, add the post-hoc revised-formula comparison and the SYN-04 eligibility finding, describe the Hard Stop 6 code changes, and make the report generator reproducible.
- **Prompt / Task Summary:** The student asked that the instructor's feedback be incorporated into the next hard stop deliverable. The assistant read the feedback, edited the generator content files, removed machine-specific paths, pinned `docx` and `sharp` in a lockfile, added one regeneration command, and rebuilt the report from a clean copy of the repository.
- **Output Used:** `docs/CISC699_HardStop6_Revised_Report.docx` and its PDF, `docs/evidence/sprint-6/` (generator), and this log entry.
- **Affected Section / Artifact:** Abstract, status and feedback-response section, Sections 1, 2.3, 2.4, 4, 5.4, 6, 7, 8, 9, 10, 11, Appendices A and D.
- **Human Verification:** Executed by the assistant: a clean-copy build (`npm ci`, then `npm run regenerate`) succeeded; the generator's assertions against the committed result files passed; the regenerated text differs from the committed full draft only by the log entries added since. The independent annotation (priority 1) was added after the first build (Entry 32) and the report was rebuilt. Not verified by the assistant: whether the student's read-through checked the bibliography and figures line by line, which the instructor asked for (priority 4).
- **Final Student Revisions:** On 2026-11-23 the student read the revised report and asked for no changes before the independent annotation was added. The student did not record which parts were checked line by line.

## Entry 32 — Independent Annotation Tooling and Re-Scoring (Hard Stop 6)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 12 (2026-11-23), Hard Stop 6, responding to the Full Draft instructor feedback (priority 1)
- **Purpose:** Let a second person label the cases blind, then measure agreement with the existing labels.
- **Prompt / Task Summary:** The student asked for the independent annotator step. The assistant explained that the student could not be independent (author of set 1, approver of set 2, knows the results), then built a blind packet, a single-file web form (also usable on a phone), a Cohen's kappa calculator with unit tests, and an exploratory re-scoring script, ran them on the annotator's returned file, and updated the report. The annotator was a friend of the student, not the assistant and not the student.
- **Output Used:** `scripts/make-blind-packet.ts`, `scripts/annotator-kappa.ts`, `scripts/independent-rescore.ts`, `eval/kappa.ts`, `test/kappa.test.ts` and `eval/independent/` (packet, form, response file, agreement and re-scoring results, answer key). Report Sections 7.7 and 8.7 and the changes they caused in Sections 9, 10, 11 and the appendices.
- **Affected Section / Artifact:** Report Sections 7.7, 8.7, 9, 10, 11, Appendix A; no fixture, annotation, AHP judgment or pre-registered result file was changed.
- **Human Verification:** Executed by the assistant: the packet was checked for leaked ids, names and notes; the form was tested in a browser at desktop and phone width (incomplete submissions are rejected, commas and quotes are escaped); the kappa tool gave 1.00 on a simulated perfect response and passes four unit tests (the suite is now 176 tests in 10 suites); the re-scoring script reproduces the pre-registered F0 and F1 cells and the revised-formula table from the original labels before applying the independent labels. Not verified: the annotator's independence beyond their self-report and the student's statement that they did not discuss the cases; the annotator's experience is self-reported. Result: 13 of 15 agree, kappa 0.75; the two disagreements are SYN-11 and SYN-14.
- **Final Student Revisions:** To be recorded when the student has reviewed Sections 7.7 and 8.7.

## Entry 33 — Rehearsal and Final Package Checklist (Assignment 13)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 13 (2026-11-30), Assignment 13
- **Purpose:** Audit the final package and draft the rehearsal confirmation and package checklist.
- **Prompt / Task Summary:** The student asked what was due in CISC 699. The assistant read the assignment and the Hard Stop 6 feedback, ran automated checks, exported a backup PDF of the deck, and drafted the checklist, including likely questions and open-item plans.
- **Output Used:** `CISC699_Rehearsal_Package_Checklist.docx`, `CISC699_HardStop6_Deck.pdf`, and this log entry.
- **Affected Section / Artifact:** The checklist and the backup deck; no code, data or report content changed.
- **Human Verification:** Executed by the assistant: 176 of 176 tests and the type check passed; the formula comparison reproduced the reported hash; report PDF, DOCX and deck matched the repository byte for byte; the zip passed its integrity test; the four report links returned HTTP 200. Found open: the Hard Stop 6 branch is not on GitHub. Rehearsal times and notes are not produced by the assistant.
- **Final Student Revisions:** To be recorded by the student.

## Entry 34 — Final Package: Rubric Addendum, Test Matrix, Known-Issue Refresh (Assignment 14)

- **Tool:** Claude (Anthropic, Claude Sonnet 5.5)
- **Date / Phase:** Week 14 (2026-12-06), final applied project package
- **Purpose:** Close the gaps between the Hard Stop 6 report and the final rubric: add a resource evaluation, a theoretical and system analysis (complexity, resource use, failure paths), a requirement-to-test matrix with a re-run, a quality-of-life analysis, a provenance table and a rubric-to-section map; refresh the known-issues list; re-run the evidence.
- **Prompt / Task Summary:** The student asked what could be improved before the final submission and where the weakest points in the pipeline are, then asked the assistant to do whatever it could itself and bring the rest to the student one item at a time. The assistant read the code, the known-issues list and the report, re-ran the tests and the offline evaluation, and wrote the additions.
- **Output Used:** Report Section 12 (`docs/evidence/sprint-6/content3.js`) and the final report build; `KNOWN_ISSUES.md` (header and KI-03 refreshed, KI-25 and KI-26 added; KI-25 and KI-26 later marked fixed); `lambda/arbitrator/index.ts` (KI-25 and KI-26 fixes), `lambda/shared/needs-classifier.ts` and `lambda/needs-profile/index.ts` (KI-23 / B-14), and `test/arbitrator.test.ts` and `test/needs-profile.test.ts`; `docs/evidence/final/` (test, type-check and comparison outputs); `docs/evidence/sprint-7/README.md` (test count); `README.md` and `CHANGELOG.md` updates; this entry.
- **Affected Section / Artifact:** Documentation, plus three application-code changes made after the evidence runs (the first two in `lambda/arbitrator/index.ts`; the third in `lambda/shared/needs-classifier.ts` and `lambda/needs-profile/index.ts`): (KI-25) escalate when the needs profile is still missing after the 4 s retry, instead of scoring with a default profile that had no hard constraints, and the unused `defaultProfile()` was deleted; (KI-26) open the bid window with one conditional update; (KI-23 / B-14) the rule-based comparison classifier and the v1 default profile, and through them the ablation's fixed constraints, now read injury words in the report text. The student chose all three fixes over documenting only (for B-14 the assistant had recommended leaving it, because of the pre-registered hashes; the hashes were re-run after the change and are unchanged). None is deployed. No fixture, annotation, AHP judgment or pre-registered result file was changed, and the offline evaluation does not call the handler.
- **Human Verification:** Executed by the assistant on 2026-12-06: `npx jest` 189 of 189 passed in 11 suites (176 of 176 in 10 suites before the arbitrator tests were added); `npx tsc --noEmit` exit 0; `scripts/compare-formulas.ts` reproduced result hash `4889003df6bed984…`; `scripts/run-ablation.ts` reproduced hash `45369f37a0ab9a73…`; the report generator asserts that every test named in the matrix exists and passed; a scan of tracked files found no credentials, keys or AWS account ARNs. **Not verified by the assistant:** the five-criteria assessments in Section 12.2 are the assistant's judgments from the report's own records and were not checked by re-fetching each source; the complexity table is derived from reading the code, not from new measurements; KI-25 and KI-26 come from reading the code; neither was reproduced on the deployed stack, and the fixes are tested only offline or with mocked AWS clients. After the KI-23 / B-14 change the assistant re-ran the ablation (pre-registered hash `45369f37…`, post-hoc hash `fe3c7416…`), the formula comparison (`4889003d…`), the error analysis and the v1-v2 comparison; all were identical.
- **Final Student Revisions:** Understanding check on 2026-12-06, run by the assistant in chat after the final code changes. The assistant explained the pipeline and the scoring formula, then asked six questions one at a time; the student's answers are recorded below exactly as typed, without edits. The assistant answered with clarifications in chat after Q1, Q3, Q4 and Q5 (for example, that AHP compares the five factors, not shelters, and that under F1 the zero-slot shelter wins on proximity, vet and intake window, not on slots); those clarifications are not part of the student's record and the answers were not revised afterward. The student's decisions in this session: KI-25 fixed by escalating; no LICENSE; commit, push and tag v1.0.0-final; KI-26 fixed with a conditional update; B-14 fixed on all three remaining paths (the assistant had recommended leaving B-14 because of the pre-registered hashes; the hashes were re-run and are unchanged). The student has not yet reviewed the code diffs line by line.
  - Q1 (what does AHP contribute, and what does it not decide?):
    > the AHP method combines two different attributes of a shelter (all possible combinations) and weights them against each other, this way we have a normalized weight vector for all attributes and one isn't skewed for a given case
  - Q1 clarification (student, verbatim):
    > right, by weighs them against each other i meant the shelter attributes or factor
  - Q2 (shelter bid with on-site vet, 3 slots, 6 km, LIVE, confidence 0.9: what comes from the shelter, what from the case, what does the final multiplier do?):
    > the factors - on-site vet, 3 open slots, 6 km away LIVE data come from shelter
    > the case provides weights for them based on the requirements (needs profile) - ex: injured animal may need a vet which will be scored higher
    > we first check if the shelter passes the hard constraints, and then multiply raw score of the factors with confidence and data freshness
  - Q3 (why did SYN-04 go to C under F0, and to the zero-slot shelter under F1; what extra rule fixes it?):
    > right so SYN-04 went to C initially because the has slot weight was applied twice to the factors in needs profile - pickup urgency and long term care
    > and F1 - counting once alone would route to the no slot shelter because even counted only once for long term care it's score exceeds the other shelters
    > F1 with a hard constraint for slots fixes the issue
  - Q4 (how do we decide a routing was right/wrong, and what does 13 of 15 agree, kappa 0.75 tell us and not tell us?):
    > it tells us how close an independent annotators responses against our baseline labels, it doesn't tell us if it's right - because our baseline is opinionated
  - Q5 (what evidence supports "improves auditability and reproducibility", what supports "not shown more accurate", and what would have to change to claim AHP is more accurate?):
    > the evidence is the reproducibility of the shelter match scores based on needs profile and bids, nothing's lost
    > and secondly, for a set of independent annotators to review a set of cases, and come up with judgements as to what type of case must be routed to what types of shelters in a given situation, if we could build a baseline on that and compare the AHP results i think that tells us if AHP is accurate or not
  - Q6 (what did we check to be sure the three post-evidence changes did not change any reported result, and what have we not been able to test?):
    > we tested against all existing unit and synthetic test cases, what we haven't yet tested is a real routing scenario

---

## Prior AI Use (ISEM 502 / GRAD 695, narrative summary — predates this schema)

AI-assisted development spanned the earlier coursework this project descends from: code and infrastructure implementation (CDK stacks, Lambda functions, GraphQL schema, mobile app), the GRAD 695 Applied Project Report and its figures, and the ISEM 502 UX Portfolio (personas, heuristic evaluation, prototypes), all drafted from student direction and reviewed by the student. No AI-generated or fabricated user-research data was presented as real at any point; where a course step assumed data unavailable to the student, the constraint was disclosed rather than simulated.
