# Anvaya — Make Reasoning Visible

A bilingual chemistry lab that checks the reasoning behind an answer, selects a targeted experiment and tests whether the idea transfers.

[Try Anvaya without signing in](https://anvaya-learning.vercel.app) · [Inspect the sample classroom](https://anvaya-learning.vercel.app/instructor/demo) · [Check the evidence](https://anvaya-learning.vercel.app/evidence)

## Inspiration

Ask what happens to the amounts in a closed vessel at equilibrium. “They stay steady” is correct. Now add four words, “because both reactions stopped.” Suddenly the same answer calls for a different lesson.

I study Industrial Chemistry at IIT (BHU). I wanted to build a tool that helps a learner and a teacher see that difference. I chose equilibrium because I could show precisely how steady amounts coexist with two active reactions.

## What it does

Anvaya starts with an answer, a confidence choice and an explanation in English, Hindi or Hinglish. In local practice, the learner selects the reason that comes closest to what they meant. Writing stays available for review. If “balanced” is all they can say, the report can leave the interpretation open.

The next question depends on the reason. A learner who thinks the reactions have stopped predicts what a conversion detector will count. Someone expecting equal concentrations predicts what two meters will show. Each prediction is recorded before the virtual experiment opens.

The learner then revises their explanation and attempts a fresh problem. For example, could a labelled atom later appear in a dimer? The report shows the original words, the competing explanations, the test, the revision and the new response. The sample classroom lets an instructor compare fictional learners and decide what to revisit.

## How I built it

I used one Next.js application with a typed content pack and a deterministic chemistry engine. For each available question I counted how many pairs of candidate explanations predict different answers. I used that count to pick a follow-up. It has no interpretation as a probability.

The experiment uses the ideal reaction A₂ ⇌ 2 A. I checked the exact time solution against an independent equilibrium calculation. The lab keeps amount, concentration and rate separate. A volume change creates a visible jump in concentration.

I built an optional Gemini workflow that proposes claims with exact quotes. Application code checks the quotes and allowed ideas. The learner can review the suggestion. I also wrote adapters for short Sarvam transcription and Supabase assignments. These integrations are disabled in the demonstration and have not been verified against live accounts. The public workflow uses authored choices and runs without keys.

## Challenges

The hardest design question was when to stop interpreting. A simulation shows the same physical outcome to everyone. Only a learner’s own prediction tells me how they expected that outcome to look. I kept conflicting statements visible and made a successful transfer check specific to one item.

## What I’m proud of

I can show the same correct answer leading to two different experiments and trace the choice back to a learner’s reason. A teacher can inspect the evidence and a learner can export a copy without creating an account.

## What I learned

I froze 60 synthetic transcripts before replay, with 24 for development and 36 held out. All 36 held-out replays agreed with their authored reference labels, including 13 that called for a non-specific result. The structured reason already supplies much of the answer. This checks the consistency of the rules. It cannot measure language-model performance or learning gains. No human outcomes have been collected.

## What’s next

I want a bilingual chemistry reviewer to challenge the distractors and labels. Then I plan to observe three to five consenting adults and, if available, an instructor. A later study would compare this workflow with explanation-only feedback and include a delayed transfer task.

## Built with

Next.js, React, TypeScript, Tailwind CSS, SVG, Zod, Vitest, Playwright and PostgreSQL via PGlite for local policy tests. Optional integrations use Supabase, the Gemini REST API and Sarvam.

## AI and reuse

I used OpenAI Codex to help research the references, implement the app, draft the bilingual questions and synthetic cases, and run checks. Human review is pending. Predict–observe–explain and diagnostic questioning have a substantial history. My contribution here is the specific chemistry workflow and its inspectable evidence trail. I did not import student records, exam banks, pretrained misconception classifiers or another product’s source code.

[Source code](https://github.com/GauravSRC/anvaya-learning) · [Evaluation record](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/EVALUATION.md) · [Sources and design](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/RESEARCH.md)
