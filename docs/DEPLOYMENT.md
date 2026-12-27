# Hosting and integrations

## Release record · 27 December 2026 IST

| Target | Verified output |
|---|---|
| Source | [a645387](https://github.com/GauravSRC/anvaya-learning/commit/a645387c7c944a6b2ebd6a104ec539d7005c3aab) |
| Production | [anvaya-learning.vercel.app](https://anvaya-learning.vercel.app) |
| Production deployment | [Immutable URL](https://anvaya-learning-mq6yxf34y-gauravsrcs-projects.vercel.app) |
| Preview | [Verified preview](https://anvaya-learning-63lbl520w-gauravsrcs-projects.vercel.app) |
| CI | [Linux checks](https://github.com/GauravSRC/anvaya-learning/actions/runs/52151316845) |

Vercel CLI created the dedicated Hobby project and automatically assigned its very first deployment to production. The revised release went through a separate public preview, six successful signed-out Chromium scenarios and promotion. The Vercel API confirmed READY and the production alias on the commit above. The public health endpoint returned HTTP 200 with local true and classroom, ai and speech false. Unauthenticated POST requests to the disabled classrooms, attempts, diagnosis and transcription routes each returned HTTP 503 with a generic unavailable error. Client bundle scans found no server provider key names or Gemini endpoint. No application secrets were configured.

The GitHub push remote is working. Vercel's optional Git connection returned HTTP 400 because the GitHub integration was missing. CLI upload and promotion worked independently. Future Git pushes alone will not redeploy until the repository is connected. Preview and production are deliberately public. Keep private credentials and real pilot data out of this demonstration.

Release checks used Playwright without a Vercel login, bypass token or preloaded cookies. Preview and production both passed 6/6 scenarios. This included local report generation, print controls and JSON download, two different probes, unresolved evidence on a 360 px dark screen, a simulated configuration failure, network loss with Hindi input, the instructor sample and the evaluation route. The smoke tests did not send learner text to a real language model.

An extra D11 production check initially timed out waiting for the question selector. The repeat on 28 December IST returned HTTP 200 and completed through an A4 PDF export (three pages). The lab showed 2 mol of A immediately after expansion, then 2.4721 mol and 1.2361 mol/L at the new equilibrium.

## No-key release

Use Node 26.x and npm 12.2.3. The pinned TypeScript release satisfies eslint-config-next's peer range. The default build requires no secrets. Keep .env.local out of source control. Only NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY may be public.

1. Run npm ci, npm run lint, npm run typecheck, npm test, npm run build and npm run test:e2e. Install Chromium once with npx playwright install chromium.
2. Use the personal Vercel Hobby scope. Check vercel whoami and vercel teams ls. Link with vercel link --project anvaya-learning. Confirm the project name and Next.js preset. Connect only GauravSRC/anvaya-learning.
3. Run vercel deploy for preview. Check /api/health and run the browser suite with BASE_URL set to the returned host, including https. Run vercel deploy --prod after passing checks. Recheck production without a signed-in session. If access is blocked, check Settings → Deployment Protection on this project. Keep production publicly readable for the demonstration.
4. In a regression, restore the previous working production deployment in Vercel. Disable the optional server flags, redeploy and check the no-key path. Never commit local auth files or credentials.

[Hobby](https://vercel.com/docs/plans/hobby) is for personal non-commercial use under the [terms](https://vercel.com/legal/terms). Review terms before a commercial pilot. [Node support](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) includes 26.x. [Supabase Free](https://supabase.com/pricing) allows two active projects and may pause inactive projects. Two unrelated active projects were listed during implementation. No existing database was changed. Never enable billing or use artificial keep-alive traffic.

## Optional classroom

1. Use a dedicated free project when a free slot exists. No deletion or upgrade is needed for the demo. In the Supabase SQL editor run both files in supabase/migrations once in filename order, including 202612280001_attempts.sql for draft privacy and practice limits. Alternatively use supabase link --project-ref YOUR_NEW_REF and supabase db push on the dedicated project.
2. Configure Auth → URL Configuration with the actual production URL and any explicitly trusted development URL. Use two confirmed email/password test instructors. Disable general email self-registration for the invite-only pilot, enable [anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous) and review Auth abuse limits. Learners opt in by joining. Ensure anonymous sign-ins remain available with your Auth configuration.
3. Copy .env.example to .env.local. Use Settings → API Keys or Connect to set the URL and publishable key. SUPABASE_SECRET_KEY belongs only in server environments. [Secret keys bypass RLS](https://supabase.com/docs/guides/getting-started/api-keys). Read the [policy guide](https://supabase.com/docs/guides/database/postgres/row-level-security) and [data security guidance](https://supabase.com/docs/guides/database/secure-data). Keep management tokens outside the app.
4. In a fresh isolated test project only, set TEST_PROJECT_URL to the identical project URL and TEST_OWNER_EMAIL, TEST_OWNER_PASSWORD, TEST_OTHER_EMAIL and TEST_OTHER_PASSWORD to distinct test accounts. Run npm run test:connected. This creates an assignment, two temporary anonymous identities, and a reservation that counts toward that UTC day's budget. It exercises direct denial, two authenticated owners, duplicate submissions and concurrent reservations. It removes only the synthetic classroom and identities it creates. Keep those test credentials out of Vercel. No live execution is claimed here.
5. If the tests pass, set CLASSROOM_ENABLED=true in an isolated preview, rebuild and sign in at /instructor. Create an assignment, open its join link in a second browser, complete and explicitly submit. Confirm a second instructor cannot view it, annotate, close enrollment and remove your test classroom. Enable production only after verification. Public data routes require a user JWT. The teacher sample has its own route and constants.

## Optional language and speech

Use the Vercel project Settings → Environment Variables and an ignored .env.local. Rebuild after changes. Public requests require working Supabase Auth, the migration and positive budget values even for online practice without a classroom. In a failure leave the switches false. Never paste keys in a ticket.

* Gemini uses [generateContent REST](https://ai.google.dev/api/generate-content) and [structured output](https://ai.google.dev/gemini-api/docs/structured-output). In [AI Studio](https://aistudio.google.com/) choose an available model with confirmed free allowance and structured output. Check the project's [active limits](https://ai.google.dev/gemini-api/docs/rate-limits). No model is assumed eligible. Set GEMINI_API_KEY and GEMINI_MODEL. Confirm existing quota locally with FREE_QUOTA_CONFIRMED=true and run npm run smoke once. The command sends one synthetic statement. Reserve up to 24 further requests for npm run benchmark:live, reducing EVALUATION_MAX_PROVIDER_CALLS to fit the remaining free headroom. Caps are per invocation. Count all earlier calls. Keep developer flags and output files local. Quota errors stop the batch.
* For speech check remaining credits with Sarvam before any call. Set SARVAM_API_KEY and SARVAM_STT_MODEL after checking the [REST reference](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api). At review it listed saaras:v4, the api-subscription-key header, multipart WAV and a 30 s maximum. This application accepts only canonical mono PCM16 at 16 kHz up to 20 s. For a permitted private test recording set SPEECH_CREDIT_CONFIRMED=true locally, then npm run smoke -- speech path/to/clip.wav. No permanent free speech tier is assumed.
* After successful checks, set AI_DAILY_REQUEST_LIMIT, AI_PER_USER_WINDOW_LIMIT, SPEECH_DAILY_REQUEST_LIMIT and SPEECH_PER_USER_WINDOW_LIMIT conservatively inside the actual quotas. Ten-minute user limits and UTC day caps are separate per service. Set LIVE_AI_ENABLED or VOICE_ENABLED only for the verified service. The default zero cap disables each. Test opt-in, editing, permission denial, duplicate suppression, quota exhaustion and local recovery before rollout.
* The developer smoke and live runners use server keys outside the app request path. Never expose those runners as endpoints. Review vendor data handling and obtain consent before any real participant uses a provider.
