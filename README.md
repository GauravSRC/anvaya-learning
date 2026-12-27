# Anvaya · Make reasoning visible

[Open the lab](https://anvaya-learning.vercel.app) · [Sample classroom](https://anvaya-learning.vercel.app/instructor/demo) · [Evaluation](https://anvaya-learning.vercel.app/evidence) · [GitHub](https://github.com/GauravSRC/anvaya-learning)

[Silent walkthrough](submission/WALKTHROUGH.mp4) · [Narration script](submission/DEMO_SCRIPT.md) · [Demo screenshots](submission/SCREENSHOTS/)

**A correct answer can hide a misconception.** A learner says the amounts stay steady at equilibrium because both reactions have stopped. Another gives the same answer because they expect equal concentrations. Their teacher needs different next questions.

Anvaya is an English and Hindi diagnostic lab for senior-secondary and introductory university chemistry. The learner can write in English, Hindi or Hinglish. Local practice uses authored choices and preserves writing for review. No account or API key is needed.

![Anvaya overview](submission/SCREENSHOTS/01-overview.png)

## Try the five-minute diagnostic

1. Open [D01](https://anvaya-learning.vercel.app/learn). Select “Both stay steady”, report your confidence and explain your thinking.
2. Choose “Both reactions have stopped.” Predict what a conversion detector will record. Try “No conversions.”
3. Inspect both extent rates, switch to concentrations and compare the two. Change the volume or catalyst setting to start a new curve from the cursor.
4. Revise the explanation and answer the labelling problem without hints. The transfer check uses an answer and a selected justification. The written explanation stays available for human review.
5. Inspect the evidence, save JSON or print to PDF. Revisit the diagnostic to resume, or [clear local practice](https://anvaya-learning.vercel.app/privacy) on a shared device.

The [sample classroom](https://anvaya-learning.vercel.app/instructor/demo) uses three fictional transcripts. Compare A with B to see a different probe after the same choice. Sample C illustrates unresolved evidence. To try a different question, start over and open “Choose another question.” D09 tests a product-rich transfer and D11 tests amount versus concentration after expansion.

![The detector prediction](submission/SCREENSHOTS/03-predict.png)

## How it works

Next.js App Router and React serve one application. TypeScript domain logic handles 12 initial items, nine separating probes, six transfers and six misconception families. Zod validates submitted events. Each probe has authored expected responses for different hypotheses. The engine selects the first probe separating the most candidate pairs. A prediction precedes the experiment. The learner's response provides diagnostic evidence. The chemical outcome is deterministic.

The model uses an idealized elementary gas reaction A₂ ⇌ 2 A at constant temperature. It integrates mass action exactly and checks the endpoint by bisection. The chart includes rates, amounts, concentrations, Q, K, an accessible readings table and segment changes. No fitted learner probabilities or claims of lasting mastery.

![Lab readings](submission/SCREENSHOTS/04-lab.png)

| Mode | Boundary |
|---|---|
| Local practice | One versioned session per browser profile. Typed work remains during a connection loss. A fresh load requires the site. |
| Sample classroom | Read-only synthetic examples with report inspection, grouping, next lesson and export. |
| Connected classroom | Optional Supabase Auth, RLS and server-side replay. Disabled on the public build. Hosted isolation checks pending. |
| Interpretation | Optional Gemini structured quotes checked locally. Disabled, no live benchmark. |
| Speech | Optional Sarvam short recording and transcript review. Disabled, no credit verified. |

## Run locally

Use Node 26.x and npm 12.2.3. For a clean install, run the following in the repository.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. No environment file is required. For a production build use npm run build followed by npm start. To enable an optional integration see [deployment](docs/DEPLOYMENT.md). Never expose provider credentials through NEXT_PUBLIC variables.

```sh
npm run lint
npm run typecheck
npm run check:content
npm test
npm run benchmark
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite runs a production server on port 3187 or uses BASE_URL. To recapture media, run npm run start -- -p 3187 and use npm run capture in another terminal. Add -- --video to capture a raw WebM. The included silent MP4 was trimmed and transcoded with FFmpeg. Only run npm run test:connected in a dedicated disposable test project. npm run smoke and npm run benchmark:live require verified quota and explicit opt-in.

## What has been measured

- 20/20 unit tests passed locally across five files. These include the five exact equilibrium fixtures, kinetic and conservation checks, content validation, evidence replay, provider failures and a local PostgreSQL policy exercise.
- 6/6 Chromium scenarios passed locally, including a narrow dark-mode screen, keyboard, Hindi, a failed opt-in, saved work, transfer, classroom comparison and targeted accessibility scans. These checks do not certify WCAG compliance.
- [First offline replay](evaluation/results/first.json) completed 24/24 development and 36/36 held-out transcripts. The workflow matched 36/36 authored held-out labels, including 13 non-specific cases. The structured reasons encode much of the reference information. The replay checks consistency on synthetic data with additional learner evidence. AI accuracy and educational impact remain unknown.
- Live providers, hosted database access and a human pilot remain unmeasured. The content, translations and benchmark labels await independent review.

## Further reading

[Architecture](docs/ARCHITECTURE.md) · [Chemistry and provenance](docs/CONTENT_AND_SCIENCE.md) · [Prior work](docs/RESEARCH.md) · [Evaluation](docs/EVALUATION.md) · [Pilot protocol](docs/PILOT_PROTOCOL.md) · [Remaining steps](docs/MANUAL_STEPS.md) · [Submission](submission/DEVPOST.md) · [Pitch](submission/PITCH.pdf) · [Mobile view](submission/SCREENSHOTS/07-mobile-hi.png)

Gaurav Singh · ConstructEd 2026 · Understand and Diagnose. OpenAI Codex assisted research, software implementation, original question and translation drafts, synthetic fixtures, testing and documentation. No student data or outside question bank was imported. See [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
