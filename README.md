# RescueNet

**A blackboard multi-agent system for animal rescue routing.**

Anyone who spots a stray, injured, found, or lost animal can file an anonymous report in under a minute from a mobile app. From there, a chain of specialist AI agents — vision, geocoding, needs-assessment, deduplication, arbitration — enrich the case, match it to the best available shelter by live capacity and proximity, and stream every status change back to the reporter in plain language. If no shelter can take the case automatically, it escalates to a human coordinator instead of silently failing.

Full write-up, architecture diagrams, and a screenshot-by-screenshot use-case walkthrough are in [`docs/`](docs/).

---

## Final package (CISC 699, 2026-12-06)

**What this repository contains now.** The original RescueNet system (GRAD 695) plus the CISC 699 work: an AHP-based weighting path behind `WEIGHTING_MODE`, a pre-registered evaluation harness and ablation, a revised scoring formula behind `SCORING_FORMULA`, a classifier fail-safe, an independent-annotation toolkit, and the evidence and report that go with them. The package version is `1.0.0` (`package.json`); see `CHANGELOG.md` for the release notes and `git tag` for tagged states.

**Where to get it.** This repository (branch `sprint-7/hard-stop-6`, tag `v1.0.0-final`). The final report (PDF and DOCX) is in `docs/`. A self-contained evidence archive, `rescuenet-final-evidence.zip` (with a MANIFEST and SHA-256 hashes), is a download on the release page: https://github.com/manojvprimary/rescuenet/releases/tag/v1.0.0-final. Rebuild it from a checkout with `scripts/make-final-archive.sh`.

**Verify it in about two minutes, no AWS account needed** (Node 20 recommended; `nvm use`):

```bash
npm ci
npm run typecheck                        # expect no output
npm test                                 # expect 189 tests in 11 suites, all passing (about 20 s)
npx ts-node scripts/compare-formulas.ts  # offline demo: production vs revised formula on the 12 informative cases
                                         # expect result hash 4889003df6bed984459cc6b9d920a37d07acbf9652e74f1f034a0f558fb0c2f9
npx ts-node scripts/run-ablation.ts      # pre-registered 4 x 4 ablation; expect result hash 45369f37a0ab9a73839786df69899be8d87f1b474a17d964218dcd2fe2af947b
```

**The report** is `docs/CISC699_Final_Technical_Evidence_Report.pdf` (generated; `docs/evidence/sprint-6/README.md` explains how to rebuild it). Section 12 maps the seven rubric criteria to the evidence and holds the resource evaluation, the failure-path analysis, the requirement-to-test matrix, the quality-of-life analysis and the provenance table. `docs/evidence/final/` keeps the outputs of the 2026-12-06 re-run.

**What the evidence shows, and what it does not.** On 12 informative synthetic cases the original scoring formula limited what any weighting could do (7 of 12 correct under every weighting). Counting capacity once, with an open-slot eligibility rule, raised case-specific weightings to 10 or 11 of 12, but the best contrast is 3 to 0 (p = 0.25), so it is not statistically established. The AHP path improves auditability and reproducibility; it is **not** shown to be more accurate. All cases are synthetic; one independent annotator agreed on 13 of 15 (kappa 0.75). Nothing about the revised formula is deployed.

**Known issues and open work.** `KNOWN_ISSUES.md` lists KI-01 to KI-26 with status, including two found in the final review and fixed after the evidence runs (KI-25: escalate instead of scoring without hard constraints; KI-26: open the bid window with a conditional write; KI-23: the remaining fallback paths read the injury words in the report text; all tested only offline or with mocked AWS clients and not deployed). Not done: a fresh independently labelled case set, a second annotator, a real de-identified case, supervisor review, a live run of the revised formula.

**Provenance, AI use and license.** Most of the code, tests and report were written by an AI assistant at the author's direction and verified by execution; `docs/AI_USE_LOG.md` (34 entries) records each use and report Section 12.6 gives a component-by-component table. Third-party packages keep their own licenses. Repository license: see the `LICENSE` file if present; if there is none, all rights are reserved by the author and the code is submitted for academic assessment.

**Credentials.** None are committed. Secrets are read from AWS Secrets Manager at run time; `mobile/.env.example` holds placeholders.

---

## Repository layout

This is two projects in one repo: an AWS CDK backend at the root, and a standalone Expo/React Native mobile app in `mobile/`.

```
rescuenet/
├── bin/
│   └── rescuenet.ts          # CDK app entry point — instantiates and wires all 5 stacks
│
├── lib/
│   ├── constants.ts           # Shared config: table names, event bus name, seeded shelters
│   ├── schema.graphql          # AppSync GraphQL schema (types, queries, mutations, subscriptions)
│   └── stacks/
│       ├── storage-stack.ts    # S3 bucket for report photos
│       ├── database-stack.ts   # DynamoDB tables (cases, shelters, bids, needs, QA sessions) + seed data
│       ├── messaging-stack.ts  # EventBridge bus — the "blackboard" event backbone
│       ├── api-stack.ts        # AppSync GraphQL API, resolvers, data sources
│       └── lambda-stack.ts     # All Lambda functions + their EventBridge/AppSync wiring
│
├── lambda/                     # One folder per Lambda function (handler = index.ts)
│   ├── intake/                 # Entry point: creates a case, mints S3 upload URLs, fires ReportSubmitted
│   ├── image-agent/            # Rekognition — species + injury detection from photos
│   ├── geocoding-agent/        # Resolves coordinates to a place description
│   ├── needs-profile/          # Bedrock (Claude) — turns free text into urgency + hard constraints
│   ├── dedup-agent/            # Proximity + similarity scoring; merges or links duplicate reports
│   ├── tier1-agent/            # Bidding logic for shelters with a live API/capacity feed
│   ├── tier2-agent/            # Slack-based intake conversation for shelters without their own system
│   ├── slack-webhook/          # Inbound endpoint for Slack coordinator replies
│   ├── arbitrator/             # Scores all bids, assigns the winning shelter or escalates
│   ├── confirmation-handler/   # Finalizes or re-routes an assignment based on shelter confirmation
│   ├── case-stream-publisher/  # DynamoDB Streams → AppSync mutation, powers live subscriptions
│   ├── list-nearby-cases/      # Geo-filtered query backing the app's "Live Cases" map
│   ├── get-case-photos/        # Presigned GET URLs for a case's uploaded photos
│   └── shared/
│       ├── utils.ts            # DynamoDB client, EventBridge helper, haversine distance, shared types
│       ├── scoring.ts          # Pure scoring helpers (species match) extracted from the arbitrator for testing
│       ├── weights.ts          # Pure case-specific weight derivation (AHP archetype blend); used by needs-profile when WEIGHTING_MODE is blend or top
│       ├── ahp-weights.json    # AHP vectors per case archetype (v1, built from the adopted judgments in eval/ahp/)
│       ├── ahp.ts              # AHP arithmetic: judgments -> weights, lambda_max, CI, CR, one-step perturbations
│       ├── match.ts            # Pure shelter scoring extracted verbatim from the arbitrator (used by the harness)
│       ├── geo.ts              # Haversine distance (pure; re-exported by utils.ts)
│       └── needs-classifier.ts # v2 classifier prompt/parser, rule-based comparison classifier, v1 prompt (moved verbatim)
│
├── eval/                       # Evaluation harness, fixtures, annotations, AHP judgments, frozen v1 profiles, results
├── scripts/                    # smoke test, harness CLIs, AHP elicit/adopt/build, live Bedrock freeze/classify, evidence capture
├── test/                       # Jest tests (189 in 11 suites); run with `npm test`
│
├── mobile/                     # Expo React Native app (own package.json, deploys independently)
│   ├── app/                    # Screens (file-based routing via Expo Router)
│   │   ├── index.tsx           # Home
│   │   ├── report/[type].tsx   # Report form (stray / found / lost)
│   │   ├── confirmation/[localId].tsx
│   │   ├── case/[caseId].tsx   # Live case tracking timeline
│   │   ├── history.tsx         # "Live Cases" — nearby map + my reports
│   │   └── shelters.tsx        # Nearby shelters list
│   ├── components/             # Shared UI: Button, StatusBadge, IconBadge
│   ├── lib/                    # amplify.ts (API client config), graphql.ts (queries/mutations),
│   │                            #   offlineQueue.ts (local-first submission), theme.ts, geo.ts
│   └── patches/                # patch-package fixes for a native dependency
│
├── scripts/
│   └── demo.sh                 # Interactive CLI walkthrough of a live case through the backend
│
├── docs/
│   ├── rescuenet-architecture.pdf   # 6-slide architecture deck (blackboard model, AWS infra, dataflow)
│   ├── rescuenet-usecases.pdf       # Real screenshots: happy path, dedup, lost & found reunion
│   └── PRESENTATION.md              # Talk-track notes for presenting this project
│
├── cdk.json / tsconfig.json / package.json   # Backend (CDK) project config
└── .gitignore
```

## Architecture, in one paragraph

RescueNet follows the **blackboard pattern**: one shared case record in DynamoDB is the single source of truth, and every specialist Lambda reads from it, does its one job, and writes its findings back — never calling another agent directly. EventBridge is the notification layer: a write to the case fires an event, and whichever agents care about that event wake up. This means agents can be added or removed without touching anything else; the case record itself is the API. See [`docs/rescuenet-architecture.pdf`](docs/rescuenet-architecture.pdf) for the full diagrammed version (blackboard concept → AWS infra → dataflow → case-enrichment lifecycle → frontend integration).

## Tech stack

| Layer | Technology |
|---|---|
| Infrastructure | AWS CDK (TypeScript), 5 stacks |
| API | AWS AppSync (GraphQL) — queries, mutations, live subscriptions |
| Compute | AWS Lambda (Node.js/TypeScript), 12 functions |
| Data | DynamoDB (+ Streams), S3 |
| Eventing | EventBridge |
| AI | Amazon Rekognition (vision), Amazon Bedrock / Claude (reasoning) |
| Human-in-the-loop | Slack (tier-2 shelter coordination) |
| Mobile app | React Native (Expo), Expo Router, Amplify JS (GraphQL client) |

## Setup

### Prerequisites
- Node.js 20+, an AWS account with the CLI configured (`aws configure`), and the CDK bootstrapped in your account/region (`npx cdk bootstrap`)
- For the mobile app: Xcode + iOS Simulator (macOS), or Expo Go for a quicker preview without native modules

### Backend (CDK)

```bash
npm install
npx cdk deploy --all --require-approval never   # or: npm run deploy
```

This deploys all 5 stacks and prints the AppSync endpoint URL and API key, which the mobile app needs next.

### Mobile app

```bash
cd mobile
npm install
cp .env.example .env   # fill in EXPO_PUBLIC_APPSYNC_URL / _API_KEY from the CDK output above
npx expo run:ios       # native build + simulator launch (needed once, for native modules like react-native-maps)
# subsequently:
npx expo start          # fast-refresh dev server
```

### Verify the baseline without deploying anything (CISC 699 Sprint I)

These steps need no AWS account and no deployment. They install dependencies, type-check every Lambda, run the unit tests, and run a smoke test of the new weight-derivation code.

```bash
nvm use 20            # reads .nvmrc; Lambda runs Node 20. (Developed on Node 25.9, see docs/RISK_LOG.md R-05)
npm ci                # exact versions from package-lock.json
npm run typecheck     # tsc --noEmit over every Lambda; expect no output
npm test              # Jest; all tests pass (36 at the v0.1.0 baseline, 189 in the final package)
npm run smoke         # runs scripts/smoke-weights.ts; expect "SMOKE TEST PASSED" and exit code 0
```

Optional, needs the AWS CLI configured: `npm run synth` runs `cdk synth` to confirm all 5 stacks still build. It does not deploy.

What is real and what is not at this baseline: the species-match fix and the weight-blend/fallback functions are implemented and tested; the weight vectors are **equal placeholders**, not the AHP judgments (those are elicited in Week 6); the new code is **not wired into the deployed pipeline** and nothing was deployed this sprint. See [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md), [`docs/RISK_LOG.md`](docs/RISK_LOG.md), [`docs/ARCHITECTURE_NOTES.md`](docs/ARCHITECTURE_NOTES.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

### Validate the Sprint II evaluation (CISC 699 Hard Stop 3)

Everything below runs offline from a clone; none of it touches AWS. Use Node 20 (`nvm use`, see `.nvmrc`).

```bash
npm ci
npm run typecheck && npm test            # all tests pass (108 at Hard Stop 3, 189 now)
npm run smoke                            # weight blend + fallback + species check
npx ts-node scripts/run-eval.ts          # harness: 8 synthetic cases, rule-based classifier, current AHP vectors
npx ts-node scripts/run-eval.ts --classifier file:eval/results/classifier-recorded-2026-10-11T01-12-15-757Z.json
                                         # same cases, replaying the recorded live Bedrock classifier output
npx ts-node scripts/compare-v1-v2.ts --classifier file:eval/results/classifier-recorded-2026-10-11T01-12-15-757Z.json
npx ts-node scripts/run-sensitivity.ts --classifier file:eval/results/classifier-recorded-2026-10-11T01-12-15-757Z.json
scripts/capture-evidence.sh docs/evidence/sprint-2/node20-fresh-clone.txt 20   # fresh-clone evidence under Node 20
```

What is real and what is not (current state):
- **Works and is tested:** AHP calculator (`lambda/shared/ahp.ts`), weight blend, `WEIGHTING_MODE` in `needs-profile` (default `llm` = unchanged behaviour), the evaluation harness (`eval/`), and the sensitivity check.
- **Live evidence, recorded once:** 7 frozen v1 profiles (`eval/frozen-v1/`) and 35 classifier calls (`eval/results/classifier-*.json`). Re-running `scripts/bedrock-eval.ts` makes real, billed Bedrock calls; the offline commands above replay the recorded output instead.
- **Not done:** nothing is deployed; `WEIGHTING_MODE` stays `llm` in the CDK stack; the arbitrator's scoring formula is unchanged (and limits the results, see KNOWN_ISSUES KI-11); the AHP judgments are single-judge (KI-02).
- **Pre-registration:** `eval/annotations.json` and the fixtures were committed (`fdb6171`) before the harness existed. Do not edit them to match results.

### Try it without deploying anything

`scripts/demo.sh` drives a full case through an already-deployed backend via the AWS CLI — useful for seeing the agent pipeline run end to end without building the app.

## Environment variables

The mobile app reads three `EXPO_PUBLIC_*` variables from `mobile/.env` (see `mobile/.env.example` for the template). These are public-by-design Expo env vars (bundled into the client) pointing at an API-key-authenticated AppSync endpoint — nothing sensitive is stored in the repo, and `.env` is gitignored everywhere.

The backend takes no `.env` file; all configuration is either a CDK context value in `cdk.json` or a value pulled from AWS Secrets Manager at deploy/runtime (the Slack bot token, for example).
