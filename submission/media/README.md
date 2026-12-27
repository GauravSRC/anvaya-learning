# Gallery upload order

Use [the 1200 × 800 thumbnail](devpost-thumbnail-1200x800.png) for the overview and [the 1280 × 640 social image](github-social-preview-1280x640.png) for repository sharing. Both are original diagrams. Rebuild with `node scripts/brand.mjs`. The social image also ships as /preview.png. GitHub's custom social image can be set in Settings → General → Social preview.

The [gallery](gallery/) shows a fictional practice session in a fresh Chromium profile using the production build. No learner records. Use these in numerical order, without the redundant copies in SCREENSHOTS. Images 01–11 are 2160 × 1410 full viewport captures with no manual crop. The final portrait is 780 × 1688. Scroll positions vary to show the relevant action.

| Image | Caption |
|---|---|
| 01-overview | Two explanations for the same correct answer lead to different tests. |
| 02-answer | The learner writes why the amounts stay steady. |
| 03-reason | The learner selects a reason. The local workflow preserves the prose for review. |
| 04-predict | The learner predicts no conversions before any observation. |
| 05-rates | Both extent rates are 0.4 mol L⁻¹ s⁻¹ in this equilibrium simulation. |
| 06-meters | Concentrations stay at 1 and 2 mol/L despite equal rates. |
| 07-transfer | Could a labelled atom appear in a dimer? A new problem follows revision. |
| 08-report | The initial answer is correct. The prediction challenges its explanation. |
| 09-next | One transfer response and a concrete follow-up for another day. |
| 10-classroom | Fictional classroom with filtered interpretations and next teaching actions. |
| 11-evaluation | Unequal inputs and authored labels limit the conclusions. |
| 12-mobile-hi | Hindi diagnostic on a 390 CSS pixel wide dark-mode screen. |

Run `npm run capture` against a production build on port 3187, or set BASE_URL. This refreshes both the gallery and seven legacy paths. The optional raw recording flag is independent of the published cut.
