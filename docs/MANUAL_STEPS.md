# Owner handoff

1. Open the [Devpost draft](https://devpost.com/submit-to/32228-constructed-2026/manage/submissions/1369338/project-overview) and [field inventory](../submission/DEVPOST_FIELDS.md). Copy the [short fields](../submission/COPY_PASTE_SHORT_FIELDS.md) and [story](../submission/DEVPOST.md). Review authorship, chemistry, Hindi, synthetic limitations and the thumbnail crop.
2. If including a demo, follow the [video upload guide](../submission/VIDEO_UPLOAD_GUIDE.md) and verify logged-out playback and embedding. No authorized video publishing account was connected. The [event](https://constructed-2026.devpost.com/) lists the write-up as required and video as optional.
3. Upload the gallery, optionally attach [the packet](../submission/JUDGES_PACKET.zip), preview, confirm terms and personally submit by **29 December 2026, 11:15 a.m. IST**. Verify submission history. [Full checklist](../submission/SUBMISSION_CHECKLIST.md)
4. Keep the live app and links public during judging. Independent chemistry and language review and any [adult pilot](PILOT_PROTOCOL.md) are separate from the submission. Collect no data without consent.

## Optional configuration

- For automatic Vercel deployments, authorize the [Vercel GitHub integration](https://github.com/apps/vercel) for GauravSRC/anvaya-learning only. In the Vercel project open Settings → Git and connect that repository. The CLI deployment and GitHub pushes already work independently.
- For connected classrooms, supply a dedicated free Supabase project when a free slot exists. Follow [the migration, Auth and test steps](DEPLOYMENT.md). Leave other databases alone.
- For Gemini or speech, verify actual free quota or existing credit, add server-only credentials through environment settings and run the corresponding smoke test. Public calls also require the Supabase limiter. No billing, keys or account are needed for the no-key judge path.
