# Anvaya · Make reasoning visible

**Two learners can give the same correct answer and need different chemistry lessons.** Anvaya lets them test their reasoning in English or Hindi, then try a new problem.

[Live app](https://anvaya-learning.vercel.app) · [Start diagnostic](https://anvaya-learning.vercel.app/learn) · [Sample classroom](https://anvaya-learning.vercel.app/instructor/demo) · [Evidence](https://anvaya-learning.vercel.app/evidence) · [Source](https://github.com/GauravSRC/anvaya-learning)

[Watch demo · MP4 download, 3 min](https://raw.githubusercontent.com/GauravSRC/anvaya-learning/main/submission/DEMO_FINAL.mp4) · [Pitch PDF](submission/PITCH.pdf) · [Editable deck](submission/PITCH.pptx) · [One-page summary](submission/ONE_PAGE_SUMMARY.pdf)

[![Two possible explanations for a correct answer lead to a conversion detector or concentration meters.](submission/media/github-social-preview-1280x640.png)](https://anvaya-learning.vercel.app/learn)

## Try the first 30 seconds

In [D01](https://anvaya-learning.vercel.app/learn), choose **Both stay steady**. The amounts in the sealed vessel are constant at equilibrium. Now try one of these fictional explanations.

| Selected reason | What Anvaya asks next | What a teacher can check |
|---|---|---|
| “Both reactions have stopped.” | What will a detector count? | Can the learner sketch one conversion each way? |
| “Both concentrations must be equal.” | Will two meters converge? | Can the learner distinguish rates from concentrations? |
| “I’m still unsure.” | Make a prediction or leave it open. | What does “balanced” mean to this learner? |

Start over and change only the reason, or compare the [three fictional reports](https://anvaya-learning.vercel.app/instructor/demo). No account or API key required. The [silent walkthrough](submission/DEMO_FINAL.mp4) has burned-in English captions. [Script and footage notes](submission/DEMO_SCRIPT.md) · [Screenshots](submission/SCREENSHOTS/) · [Hindi mobile view](submission/SCREENSHOTS/07-mobile-hi.png)

## How the lab works

```mermaid
flowchart LR
    A[Answer] --> B[Choose a reason] --> C[Predict on a targeted probe]
    C --> D[Experiment] --> E[Revise] --> F[Transfer] --> G[Report]
```

The learner answers, records confidence and can write in English, Hindi or Hinglish. **The learner selects the reason** in local practice. The writing stays available for review. For each eligible follow-up, the engine counts pairs of explanations that predict different responses. The highest count wins, with authored order breaking ties. An unclear reason can stay unresolved.

Commit a prediction before seeing the experiment. Inspect rates, amounts and concentrations on a graph or in a table. Try a volume or catalyst change. Revise the explanation and tackle a fresh problem, such as whether a labelled atom could later appear in a dimer. The report shows the original prediction, model observation and transfer response. Download JSON or print to PDF.

[![Extent rates overlap at 0.4 mol per litre per second in the simulator.](submission/SCREENSHOTS/04-lab.png)](https://anvaya-learning.vercel.app/sources)

The curriculum has **12 initial items, nine probes and six transfer tasks**. On D11, double the volume and distinguish an immediate concentration jump from later relaxation. D09 leads to a product-rich mixture. Passing a transfer item requires both its answer and its selected justification. One response cannot establish durable mastery.

## What the evidence supports

| Evidence gathered | What remains unknown |
|---|---|
| [Release CI](https://github.com/GauravSRC/anvaya-learning/actions/runs/52179359422) passed 23 unit tests and nine Chromium journeys. | Cross-browser coverage, a comprehensive accessibility assessment and hosted multi-user isolation. |
| [First replay](evaluation/results/first.json) matched 24/24 development and 36/36 held-out authored labels. 13/36 held-out references were non-specific. | Independent agreement with chemistry instructors or interpretation of real learners’ writing. |
| Zero live Gemini calls in the evaluation. No human pilot conducted. | Language-model accuracy, transcription quality, human usability and learning outcomes. |

The synthetic workflow gets a selected reason and a prediction. The answer-only baseline abstains on interpretation. These are unequal inputs. The same authoring process supplied the examples and references, so agreement checks rule consistency. See [protocol](evaluation/PROTOCOL.md), [all cases](evaluation/cases.ts), [evaluation](docs/EVALUATION.md), [submission package CI](https://github.com/GauravSRC/anvaya-learning/actions/runs/52180666665) and [latest main checks](https://github.com/GauravSRC/anvaya-learning/actions/workflows/verify.yml?query=branch%3Amain).

## Architecture and data

![The Next.js client uses local TypeScript rules and browser storage. Optional authenticated server routes gate database and provider calls.](submission/diagrams/architecture.svg)

- **Local** · Next.js App Router, React, TypeScript, Tailwind CSS and SVG. Zod validates a versioned sequence of events. One unencrypted practice session per browser profile. A loaded lesson can continue through connection loss. Fresh loads require the site. [Export or clear practice](https://anvaya-learning.vercel.app/privacy) on shared devices. Downloads persist separately.
- **Chemistry** · Illustrative elementary A₂ ⇌ 2 A at fixed temperature. The solution conserves 2D + M on each closed segment, with D and M in mol. Dimensionless Q and K use a 1 mol/L standard concentration. Bisection independently checks the limiting composition. Scaling both rates leaves K fixed. [Equations and units](docs/CONTENT_AND_SCIENCE.md)
- **Optional, disabled in production** · Server adapters for Gemini interpretation, Sarvam transcription and Supabase assignments. Hosted Auth, quotas, concurrent reservations and classroom isolation need dedicated tests. [Architecture](docs/ARCHITECTURE.md) · [Configuration](.env.example)

## Run locally

Use Node 26.x and npm 12.2.3. The same commands work in PowerShell and on Linux or macOS. If PowerShell blocks npm.ps1, use npm.cmd and npx.cmd.

```sh
git clone https://github.com/GauravSRC/anvaya-learning.git
cd anvaya-learning
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No environment file is required. Only configure optional services after reading [deployment guidance](docs/DEPLOYMENT.md). Keep credentials server-only.

## Reproduce the checks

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

Retests write separate ignored JSON files and preserve the first run. Playwright starts a production server on port 3187 or uses BASE_URL. Use `npm start` to serve the production build. [Media rebuild instructions](submission/source/README.md) cover capture, slides and the demo.

**Production v1.0.0** · [Deployed source a401c90](https://github.com/GauravSRC/anvaya-learning/commit/a401c901ad578aac2abad9f8f85ac78b284ea9d0) · [Preview](https://anvaya-learning-kkqi3cwiz-gauravsrcs-projects.vercel.app) · [Immutable deployment](https://anvaya-learning-60pkpwedg-gauravsrcs-projects.vercel.app) · `dpl_HrRfNYdFLT6TK7qwaSKWydHk9THQ`. Alias verified 27 Dec 2026 22:15 UTC / 28 Dec 03:45 IST. Vercel CLI promotion is independent of GitHub pushes. Automatic Git integration is disconnected. Later media and documentation commits leave the running app unchanged. [Audit](docs/FINAL_AUDIT.md) · [Release checklist](docs/FINAL_RELEASE_CHECKLIST.md)

## What comes next

Independent chemistry, Hindi and fixture review come first. The [pilot plan](docs/PILOT_PROTOCOL.md) starts with 3–5 consenting adults before any controlled study of transfer. [Owner steps](docs/MANUAL_STEPS.md) · [Devpost story](submission/DEVPOST.md) · [Submission fields](submission/DEVPOST_FIELDS.md)

## Credits

Gaurav Singh · Industrial Chemistry, IIT (BHU) · [ConstructEd 2026](https://constructed-2026.devpost.com/) · Understand and Diagnose, supported by Explain and Explore.

Predict–observe–explain, diagnostic questions and misconception mapping have [prior work](docs/RESEARCH.md). Anvaya connects these practices to a testable equilibrium model and an inspectable report. OpenAI Codex assisted research, implementation, original bilingual content, synthetic fixtures, testing, documentation and presentation materials. No student records, external exam bank or other project’s source was imported. [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
