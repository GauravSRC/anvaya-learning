# Evaluation record

## First deterministic run

The [frozen protocol](../evaluation/PROTOCOL.md) and [60 transcripts](../evaluation/cases.ts) were committed at ebd6741 before execution. Original, AI-authored, no human adjudication. The case-file fingerprint, actual timestamp, every chosen probe and answer, per-class denominators and both arms are in [first.json](../evaluation/results/first.json). The runner checks the fingerprint and writes retests to separate ignored files. The public table uses only that first file.

| Partition | Method | Exact joint label | Specific conclusion | Wrong family assigned | Non-specific when indicated | Hidden reason found |
|---|---|---|---|---|---|---|
| Development | Answer only | 3/24 | 0/24 | 0/24 | 8/8 | 0/5 |
| Development | Structured workflow | 24/24 | 16/24 | 0/24 | 8/8 | 5/5 |
| Held out | Answer only | 4/36 | 0/36 | 0/36 | 13/13 | 0/5 |
| Held out | Structured workflow | 36/36 | 23/36 | 0/36 | 13/13 | 5/5 |

The baseline always abstains with “unsure”, matching only that exact label. A specific conclusion means a supported reason or a named misconception. False assignments count incorrect specific misconception labels per transcript. Non-specific includes outside scope, possible slip, ambiguity and mixed evidence. Hidden reasons count correct initial answers with a reference misconception.

The first run used eq-1.0 and pairs-1.0, one selected prediction per transcript, 60/60 completed, 127.38 ms total runner time, zero provider requests. This is a consistency test. The same authoring process supplied the structured clarifications, predicted options and reference labels. The workflow gets additional information, including a direct choice among hypotheses. This makes perfect agreement possible without learning anything about natural language. There was no estimation of classroom prevalence, sensitivity, calibration or gains. Do not report this as model accuracy. Disagreements remain possible in real responses.

## Live plan

No live model, version or quota verified. All 12 prespecified paired cases are unrun. Latency, cost, coverage, schema failure rate and agreement are unmeasured. No Sarvam performance or human results. See [pilot](PILOT_PROTOCOL.md).

After confirming available free quota, run one setup smoke, then at most 24 live requests per explicitly authorized batch. The runner under evaluation/live.ts pairs single-pass and workflow proposals, alternates order and gives only the selected prediction to the latter. Both see the same original prompt and untrusted statement. A paired manifest and separate outputs preserve errors, incomplete pairs, unrun cases, observed durations, token counts when returned and invalid-schema counts. Restrict comparisons to completed pairs and report invalid outputs divided by calls attempted. No matched-transcript arm is budgeted. Prespecified paired IDs include a Hindi case. The broader corpus includes matched language variants, but testing language parity requires a separately authorized matched-language run.

## Reproduction

The [earlier workflow](https://github.com/GauravSRC/anvaya-learning/actions/runs/52151316845) passed lint, type checking, 20/20 tests in five files, deterministic replay, a clean Linux production build and 6/6 Chromium journeys. A local Windows production build and 6/6 local journeys also passed. Earlier CI exposed a React purity lint issue and a transient contrast failure during the panel entrance. The final handler uses the form event timestamp. The text is fully opaque throughout the transition. Automated accessibility checks cover the overview and diagnostic pages only. A mocked unavailable integration checks fallback without a real provider.

Run npm ci, npm test, npm run benchmark, npm run build and npm run test:e2e. Tests use PGlite for the migration and a local auth schema stub. Embedded PostgreSQL serializes operations on a single connection. This cannot certify simultaneous independent Postgres connections, hosted Auth, Data API behavior or isolation in an actual Supabase deployment. Keep connected mode off until those live checks pass.

## Release verification · 28 December 2026 IST

[The deployed commit passed verification](https://github.com/GauravSRC/anvaya-learning/actions/runs/52179359422) with 23 unit tests across six files and nine Chromium scenarios. The expanded replay test walks every starting item, all nine selected probes, six transfer tasks and uncertain choices. No live provider or human outcomes were measured. The new local retest also matched 24/24 development and 36/36 held-out references. The frozen cases, protocol and first.json are unchanged.

| Evidence we have | Evidence not yet gathered |
|---|---|
| Deterministic rule replay on authored cases | Independent labels, live Gemini evaluation or language parity |
| Physical root checks and simulated curves | Expert validation of bilingual wording and distractors |
| Browser tests on a public deployment | Usability observations, controlled learning effects and delayed transfer |

No human pilot conducted. The next step is independent bilingual review followed by the [consented usability plan](PILOT_PROTOCOL.md).
