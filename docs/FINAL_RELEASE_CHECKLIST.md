# ConstructEd 2026 · Release gates

[![Current main verification](https://github.com/GauravSRC/anvaya-learning/actions/workflows/verify.yml/badge.svg?branch=main&event=push)](https://github.com/GauravSRC/anvaya-learning/actions/workflows/verify.yml?query=branch%3Amain)

The app release is [a401c901ad578aac2abad9f8f85ac78b284ea9d0](https://github.com/GauravSRC/anvaya-learning/commit/a401c901ad578aac2abad9f8f85ac78b284ea9d0). The [main run list](https://github.com/GauravSRC/anvaya-learning/actions/workflows/verify.yml?query=branch%3Amain) identifies the latest verification including the documentation commit. The final handoff records its exact SHA and run URL after the push. A commit cannot contain its own future run number.

| Gate | Result | Evidence or boundary |
|---|---|---|
| Source control | PASS | Clean a9ca8e0 checkpoint, ten commits. Individual pushes to GauravSRC/anvaya-learning main with local/remote SHA checks. This release record is commit 17 of at most 19. Confirm current history with git rev-list --count HEAD. |
| GitHub Actions | PASS | [Application verification](https://github.com/GauravSRC/anvaya-learning/actions/runs/52179359422) and [submission package](https://github.com/GauravSRC/anvaya-learning/actions/runs/52180666665) passed. Use the live badge and linked run list above for the final documentation revision. |
| Local verification | PASS | npm ci with Node 26 and npm 12.2.3, lint, typecheck, check:content, 23 unit tests, benchmark, production build, Chromium install and nine Playwright journeys. No skips or relaxed assertions. |
| Public judge path | PASS | Final preview 9/9. Production 9/9 on unchanged rerun after connection resets. Report reload, JSON contents, print PDF, choice branching, transfer, Hindi input, dark and light modes, mobile, reduced motion and keyboard exercised. |
| Production release | PASS | [Live](https://anvaya-learning.vercel.app) and [immutable](https://anvaya-learning-60pkpwedg-gauravsrcs-projects.vercel.app), dpl_HrRfNYdFLT6TK7qwaSKWydHk9THQ. Public health 200, local true, three optional flags false. Metadata and OG bytes checked. [Deployment record](DEPLOYMENT.md) |
| Chemistry | PASS | Analytic fixtures, bisection, mass conservation, catalyst, Q/K, jumps and chart table checked. Idealized reaction only. |
| Evidence | PASS | 24/24 development and 36/36 held-out rule replay agreements, 13/36 held-out non-specific. Frozen cases and first run unchanged. Unequal inputs documented. |
| Real-world validation | NOT TESTED | No live Gemini evaluation, no Sarvam calls, no human pilot or learning-gain data. Chemistry, Hindi and labels await human review. |
| Hosted security | NOT TESTED | Connected classrooms disabled. Local PGlite and API tests only. No disposable hosted project, credentials or verified quota used. |
| Accessibility beyond checked journeys | NOT TESTED | No screen-reader, native device or full WCAG assessment. Chromium 200% zoom Hindi journey and targeted axe scans passed. |
| README and GitHub About | PASS | Description, homepage and eight topics read back via GitHub. Setup, science, source links, two-path example, current counts and limitations in README. |
| Presentation | PASS | PowerPoint reopened the editable eight-slide deck. Exported 16:9 PDF, embedded fonts, plots, diagrams, speaker notes and rendered pages inspected. [Contact sheet](../submission/PITCH_CONTACT_SHEET.png) |
| Demonstration | PASS | 180 seconds, 1920 × 1080, 25 fps, H.264 yuv420p, silent. Burned-in English, SRT, original backup and [frame review](../submission/DEMO_CONTACT_SHEET.png). |
| Public video embed | NOT TESTED | Owner upload and public embed check pending. [Guide](../submission/VIDEO_UPLOAD_GUIDE.md) |
| Gallery | PASS | 12 unique PNGs, seven legacy paths, 1200 × 800 thumbnail, 1280 × 640 social preview. Each below 5 MB. |
| Form preparation | PASS | 31/60 title, 162/200 pitch, 12 tags up to 64 characters each, six public links and approximately 835 words of [project story](../submission/DEVPOST.md). |
| Additional attachment | PASS | [JUDGES_PACKET.zip](../submission/JUDGES_PACKET.zip), 658,546 bytes, six allowlisted files, CRC and byte comparison checked. |
| Devpost draft, preview and submission | NOT TESTED | No authenticated draft changes or submission. Owner must review [fields and steps](../submission/DEVPOST_FIELDS.md) and submit personally. |

## Push log

| Change | Commit | Green run |
|---|---|---|
| Report privacy and regression tests | [4cd45ef](https://github.com/GauravSRC/anvaya-learning/commit/4cd45ef) | [52178334121](https://github.com/GauravSRC/anvaya-learning/actions/runs/52178334121) |
| Diagnostic branches, responsive UI and screenshots | [92bdc66](https://github.com/GauravSRC/anvaya-learning/commit/92bdc66) | [52178869528](https://github.com/GauravSRC/anvaya-learning/actions/runs/52178869528) |
| Loading and storage recovery, deployed | [a401c90](https://github.com/GauravSRC/anvaya-learning/commit/a401c90) | [52179359422](https://github.com/GauravSRC/anvaya-learning/actions/runs/52179359422) |
| Silent captioned demonstration | [f01c1d8](https://github.com/GauravSRC/anvaya-learning/commit/f01c1d8) | [52180172084](https://github.com/GauravSRC/anvaya-learning/actions/runs/52180172084) |
| Editable deck, PDF and diagrams | [84c7f6a](https://github.com/GauravSRC/anvaya-learning/commit/84c7f6a) | [52180285977](https://github.com/GauravSRC/anvaya-learning/actions/runs/52180285977) |
| Devpost fields and judges packet | [3502f8b](https://github.com/GauravSRC/anvaya-learning/commit/3502f8b) | [52180666665](https://github.com/GauravSRC/anvaya-learning/actions/runs/52180666665) |

See the [risk and verification record](FINAL_AUDIT.md), [reproduction steps](../submission/source/README.md) and [owner handoff](MANUAL_STEPS.md).
