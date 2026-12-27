# Anvaya — Make Reasoning Visible

## Project overview

- **Project name** · Anvaya — Make Reasoning Visible (31/60 characters)
- **Elevator pitch** · A bilingual chemistry lab that reveals the reasoning behind an answer, tests misconceptions with targeted experiments, and checks whether understanding transfers. (162/200 characters)
- **Thumbnail** · [devpost-thumbnail-1200x800.png](media/devpost-thumbnail-1200x800.png), 3:2 PNG under 5 MB. The logo and both branches sit inside the frame. Confirm Devpost’s live crop in Preview.

## Project details

### About the project

Copy the Markdown between the two comment markers. The form labels and checklist are for the owner.

<!-- START STORY -->

## What a correct answer can hide

Ask two chemistry learners what happens to the amounts in a sealed vessel at equilibrium. Both say, “They stay steady.” Give them a mark each. Now ask why. One thinks the reactions have stopped. The other thinks the two concentrations have to be equal. Which explanation would you address first, and what would you ask to find out more?

Those are fictional examples, but they capture the problem I wanted to work on. I’m Gaurav Singh, an Industrial Chemistry dual-degree student at IIT (BHU). What draws me to equilibrium is the gap between a flat line on a graph and the molecular activity behind it. A correct answer can leave that entire distinction invisible. I built Anvaya to give the learner a way to test their own explanation and a teacher a reason to choose the next question.

## Two paths through the same lab

In the [five-minute diagnostic](https://anvaya-learning.vercel.app/learn), choose an answer, say how sure you are and write what you think in English, Hindi or Hinglish. The interface is available in English and Hindi. In local practice you select the closest reason yourself. The app saves your wording for review. You can say you are unsure or that your ideas conflict.

Choose the stopped-reactions explanation and Anvaya asks what a conversion detector would count in the next second. Choose the equal-concentrations explanation and it asks whether two meter readings will move together. Behind each question is a small map of how different ideas might predict different observations. Anvaya counts the pairs of ideas each question separates and selects the one that distinguishes the most pairs.

Commit your prediction before opening the experiment. Switch between rates, amounts and concentrations. Try doubling the volume, pause at a particular time or read the values in a table. Your original test stays in the report even as you explore.

After revising your explanation, tackle a fresh problem. If you put a label on an atom without changing its chemistry, could that label later appear in a dimer? The answer and the selected justification both count. The [fictional classroom](https://anvaya-learning.vercel.app/instructor/demo) shows how a teacher could ask one learner to sketch both directions, another to compare rates with concentrations, and a third to explain what “balanced” means.

## Building an experiment I could check

I used Next.js, React and TypeScript to connect 12 starting questions, nine follow-up probes and six transfer tasks. Zod validates the sequence of responses. Replaying that sequence reconstructs the report, including the reason a particular probe was chosen.

The reaction A₂ ⇌ 2 A is an illustrative elementary model at fixed temperature. For the first experiment, both extent rates are 0.4 mol L⁻¹ s⁻¹. The concentrations are 1 and 2 mol/L. On average, splitting and recombination cancel in the net change. I checked the exact time evolution against an independent equilibrium calculation by bisection, tested conservation of atoms and checked that multiplying both rate constants changes speed while preserving the equilibrium composition.

## The hardest design choice

A reaction simulator can tell me what happens in the vessel. It cannot tell me what someone believed beforehand. I had to keep those two kinds of evidence separate. A prediction that conflicts with a selected reason stays visible as mixed evidence. A successful transfer response supports a conclusion about that single item. The written revision still needs a human reader.

Local practice needs no account or API key. Drafts use unencrypted browser storage. A learner on a shared device can download a report, print it or clear the practice session. Keyboard controls, reduced motion and a readings table provide alternatives to following the animation. Fresh page loads need a connection.

I also built optional adapters for Gemini interpretation, Sarvam transcription and Supabase classrooms. They are disabled in the public release and have not been verified with live accounts.

## What I actually tested

I froze 60 authored synthetic transcripts before replay. The structured workflow matched 24 of 24 development labels and 36 of 36 held-out labels. Thirteen of the held-out references called for a non-specific result. The answer-only baseline abstains, while the workflow receives a selected reason and a prediction. The inputs are unequal, and the structured choices already carry much of the reference information. This is a check of rule consistency. There were zero live Gemini calls. No human pilot was conducted, and learning effects are unknown.

I’d next ask bilingual chemistry reviewers to challenge the distractors and labels independently. Then I’d observe three to five consenting adults using the lab. Can they explain why the follow-up changed? A later controlled study would include delayed transfer.

## Prior work and AI assistance

Predict–observe–explain, diagnostic questioning and misconception mapping have precedents. My contribution is the inspectable chemistry workflow connecting those choices to a controlled experiment and a new task. I used OpenAI Codex for research, implementation, bilingual drafts, synthetic cases, checks and presentation materials. Human review is pending.

[Live app](https://anvaya-learning.vercel.app) · [Source](https://github.com/GauravSRC/anvaya-learning) · [Evaluation](https://anvaya-learning.vercel.app/evidence) · [Prior work](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/RESEARCH.md) · [Chemistry study](https://ejournal.usm.my/apjee/article/view/apjee_vol37-no-2-2022_3) · [OpenStax](https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants)

<!-- END STORY -->

### Built with

Next.js, TypeScript, React, Tailwind CSS, Zod, SVG, Vitest, Playwright, Node.js, PGlite, axe-core, Vercel

12 tags of 25 allowed. Each is under 64 characters. PGlite exercises PostgreSQL policies locally. The optional services are described in the story.

### Try it out

- [Live app](https://anvaya-learning.vercel.app)
- [Start the diagnostic](https://anvaya-learning.vercel.app/learn)
- [Fictional classroom](https://anvaya-learning.vercel.app/instructor/demo)
- [Evaluation](https://anvaya-learning.vercel.app/evidence)
- [Source code](https://github.com/GauravSRC/anvaya-learning)
- [Pitch PDF](https://raw.githubusercontent.com/GauravSRC/anvaya-learning/main/submission/PITCH.pdf)

### Image gallery

Upload in order. These 12 original PNG files fit the supplied limit of 15 images, 5 MB each. [Caption and crop notes](media/README.md).

1. [01-overview.png](media/gallery/01-overview.png)
2. [02-answer.png](media/gallery/02-answer.png)
3. [03-reason.png](media/gallery/03-reason.png)
4. [04-predict.png](media/gallery/04-predict.png)
5. [05-rates.png](media/gallery/05-rates.png)
6. [06-meters.png](media/gallery/06-meters.png)
7. [07-transfer.png](media/gallery/07-transfer.png)
8. [08-report.png](media/gallery/08-report.png)
9. [09-next.png](media/gallery/09-next.png)
10. [10-classroom.png](media/gallery/10-classroom.png)
11. [11-evaluation.png](media/gallery/11-evaluation.png)
12. [12-mobile-hi.png](media/gallery/12-mobile-hi.png)

### Video demo link

**NEEDS_OWNER_VIDEO_UPLOAD** · Upload [DEMO_FINAL.mp4](DEMO_FINAL.mp4) to YouTube, Vimeo or Youku and use a publicly playable, embeddable URL only. Follow the [upload guide](VIDEO_UPLOAD_GUIDE.md). A raw file link or placeholder will not work in this field.

## Additional info

Optional single upload, 35 MB maximum. Choose [JUDGES_PACKET.zip](JUDGES_PACKET.zip) for the eight-page PDF, one-page summary, evaluation note and three selected captures. The [editable PowerPoint](PITCH.pptx) is available separately.

## Final submission checklist

[Open the owner’s Devpost draft](https://devpost.com/submit-to/32228-constructed-2026/manage/submissions/1369338/project-overview) · Last owner screenshot showed Draft, 1 of 5 steps complete. The signed-in state has not been checked. No submission was made by Codex.

**Deadline · 29 December 2026 at 11:15 a.m. IST**, equivalent to 28 December at 11:45 p.m. CST or 29 December at 12:45 a.m. EST. [Event dates](https://constructed-2026.devpost.com/details/dates) and [rules](https://constructed-2026.devpost.com/rules).

- [ ] Confirm your identity, authorship, event terms, AI disclosure and any additional signed-in questions. Choose Understand and Diagnose if a theme is requested. Explain and Explore is secondary.
- [ ] Fill and save the overview. Check the title, elevator pitch and 3:2 thumbnail crop.
- [ ] Paste only the story between the markers in [DEVPOST.md](DEVPOST.md). Enter the tags and add the six named links. Upload the ordered gallery.
- [ ] If time permits, upload the [silent captioned demo](DEMO_FINAL.mp4) under your account using the [guide](VIDEO_UPLOAD_GUIDE.md). Verify embedding in a private window, then paste its real hosted URL. Leave the field blank if unavailable. [ConstructEd](https://constructed-2026.devpost.com/) requires the project write-up. A video is recommended and optional.
- [ ] Optionally attach [JUDGES_PACKET.zip](JUDGES_PACKET.zip) in Additional info. Save, preview the draft and check public links and video signed out. Draft previews themselves may require login.
- [ ] Confirm the terms and click **Submit** personally. Verify Submitted status and the entry in your submission history. Check the public link when published. Keep the app, repository and video accessible through judging.
