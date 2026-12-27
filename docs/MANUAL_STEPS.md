# Remaining actions

1. Review the chemistry, Hindi explanations and synthetic reference labels. The checklist is in [content notes](CONTENT_AND_SCIENCE.md).
2. If time allows, run the [adult pilot](PILOT_PROTOCOL.md) with consent. Record only actual observations.
3. Review the silent walkthrough alongside the [narration](../submission/DEMO_SCRIPT.md). Add narration or record your own version if desired. Upload it to a public video host if using a video and check its link in a private window.
4. Review [the write-up](../submission/DEVPOST.md), check the [live site](https://anvaya-learning.vercel.app) and submit on [Devpost](https://constructed-2026.devpost.com/) before 29 December 2026 at 11:15 a.m. IST. Submission remains with Gaurav.

## Optional configuration

- For automatic Vercel deployments, authorize the [Vercel GitHub integration](https://github.com/apps/vercel) for GauravSRC/anvaya-learning only. In the Vercel project open Settings → Git and connect that repository. The CLI deployment and GitHub pushes already work independently.
- For connected classrooms, supply a dedicated free Supabase project when a free slot exists. Follow [the migration, Auth and test steps](DEPLOYMENT.md). Leave other databases alone.
- For Gemini or speech, verify actual free quota or existing credit, add server-only credentials through environment settings and run the corresponding smoke test. Public calls also require the Supabase limiter. No billing, keys or account are needed for the no-key judge path.
