# How the evidence trail works

```text
English / हिन्दी UI ──── local draft + versioned events in browser storage
         │                            │
         │                   strict replay of events
         │                            │
         │       authored pack ── candidate pairs ── selected probe
         │                            │
         │                    learner prediction
         │                            ↓
         │                 exact curves + independent root
         │                            ↓
         │                    revision → transfer → report
         │
         └─ opt in → Supabase Auth → Next.js handlers → user-scoped reads
                                          │
                       restricted write function → Postgres + RLS
                                          │
                               atomic reservation
                                          ↓
                          Gemini claims / Sarvam transcript
```

## Who makes each decision

* The learner selects an answer, confidence and reason. The local flow always asks for a structured clarification. Only the selected choices drive its diagnostic. Original writing is retained for human inspection.
* The optional interpreter receives one statement, an authored question and its allowed ideas. An exact UTF-16 substring and locally computed offsets establish provenance. They cannot verify meaning. Unsupported ideas, quotes and fields fail validation. The learner reviews the proposal. A disagreement is visible as mixed evidence.
* Each eligible probe has a partial map from hypothesis to predicted answer. Missing entries contribute nothing. Count unordered pairs with two distinct known predictions and prefer the first authored probe on ties. An explicit family competes with a scientific account. An unclear reason keeps the wider set open. One diagnostic prediction follows clarification. A matching answer can support the interpretation. A contrary answer stays mixed. A noncommittal response cannot establish a label.
* The simulator receives a fixed preset after prediction. Additional exploration starts at the cursor and never replaces the reference observation. Simulator output, time spent and animation state have no role in classification.
* A new item requires an answer, a written explanation and a structured reason. Both choices must match to demonstrate transfer on that item. The writing is available to a reviewer. This is a small client-side diagnostic, unsuitable for high-stakes testing. A motivated user can inspect bundled answers or construct a legal transcript.

## Data boundaries

One practice session per browser profile, including unfinished writing. Schema 0 is migrated by restoring the session without a draft. Unknown formats are preserved until explicit reset. Tabs share storage, so use one tab. A reload still needs a connection. Clearing practice does not revoke authentication, delete an instructor copy or remove downloads. JSON is download-only.

Sample data are synthetic constants. The sample page never fetches a roster. A real teacher uses an existing verified email/password account. Use a dedicated project with self-registration disabled for this pilot. Joined learners use Supabase identities. Never infer ownership from an alias. Room UUIDs are enrollment tokens, not read permissions. The server calls getUser for each request, validates input, derives the actor, uses user-scoped reads and calls a restricted function for mutations. Only server-side replay can supply the persisted outcome. Submission is a single locked snapshot. Event times are device-reported and submission time is server-recorded.

Private reservations are keyed by actor, attempt and provider stage. Transaction locks serialize reservations per provider and capacity checks per room. Failures consume quota. Rates apply per UTC day and per actor in a rolling ten-minute window. Clearing anonymous identities can undermine user limits, so maintain project limits and configure abuse protection before broad use. Join attempts are limited independently. Review notes are separate. A classroom deletion cascades to enrollments, reports and notes. Rate records and auth identities need a separate retention policy before a real study.

## Release hardening

Apply both dated migrations in order in a dedicated test environment. The second moves the original writer into the private schema. Only the service role may invoke the public wrapper through the API. Practice creation is serialized and capped at eight attempts per actor per ten minutes. This is separate from provider reservations. The original SQL row lock admits only one final write. The server acknowledges an exact replay of the same learner's validated final session even after a lost response. A different session cannot replace it. A provider proposal must match the stored text and validated claims. The write transaction clears the separate draft proposal before making a submitted row visible to its owner. An accepted proposal remains inside the final session. Unsubmitted online drafts require a retention policy.

The learner view remembers a successful submission locally. The marker is a convenience, never proof of identity or authority. Closing enrollment only blocks new joins. Signed-in instructors must still be provisioned in a dedicated project with registration restricted. Hosted Auth and multi-connection behavior remain unverified.
