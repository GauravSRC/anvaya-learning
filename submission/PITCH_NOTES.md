# Anvaya · Speaker notes

Allow about 30–45 seconds per slide. These are presentation cues, separate from the silent video.

## 01 · What did the right answer hide?

I’m Gaurav Singh, an Industrial Chemistry dual-degree student at IIT (BHU). Imagine reading a test paper that says the amounts in a closed vessel at equilibrium stay steady. I can give that answer a tick, but I still have a question. What does this learner think the molecules are doing? Anvaya is an English and Hindi lab built around what I’d ask next.

Source · [Live lab](https://anvaya-learning.vercel.app/learn) and the actual overview illustration.

## 02 · One choice, two explanations

Both examples chose the same correct answer. A thinks nothing reacts anymore. B thinks balance requires the same concentration on each side. If I just display a green check, both ideas pass quietly. Instead I can ask A to imagine a detector counting conversions. I can ask B to imagine two concentration meters. I want to hear what each person would expect to see before we discuss the chemistry.

Source · [Fictional examples](https://github.com/GauravSRC/anvaya-learning/blob/main/lib/diagnostics/samples.ts). No quotations from real learners.

## 03 · A record of changing ideas

Start with an answer and a confidence choice. Keep the learner’s own words, then let them choose their reason. A rule selects a question and the learner commits a prediction. Only then do they see the simulated measurements. Their revision sits alongside the original. A fresh problem asks whether a labelled atom can become part of a dimer. It takes both a correct choice and a matching justification to pass that one check.

Source · [Predict–observe–explain study](https://ejournal.usm.my/apjee/article/view/apjee_vol37-no-2-2022_3) and [assessment rules](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/ARCHITECTURE.md). The study did not evaluate Anvaya.

## 04 · Picking a useful question

Each available question has authored predictions for the explanations it can test. Count the pairs that expect different answers. The highest count wins, with a stable tie break. For stopped reactions, the detector separates zero from ongoing conversions. For equal concentrations, compare the meters. If the selected reason stays unclear, the report leaves it open. No model reads the writing in the public version.

Source · [Probe map](https://github.com/GauravSRC/anvaya-learning/blob/main/content/equilibrium/probes.ts). [Misconception Atlas, Faultline and AtomVerse](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/RESEARCH.md) are precedents. The contribution is an inspectable chemistry-specific workflow.

## 05 · A steady state with active reactions

The solid and dashed rates overlap at 0.4 moles per litre per second. The concentrations stay at one and two moles per litre. That answers two different questions. For this illustrative elementary reaction, multiplying both rate constants by three changes the timescale and leaves their ratio unchanged. From a displaced start, the limiting amounts are the same. I check that limit separately by solving the equilibrium equation by bisection.

Source · [Model and units](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/CONTENT_AND_SCIENCE.md), [OpenStax 13.2](https://openstax.org/books/chemistry-2e/pages/13-2-equilibrium-constants). The plots show the steady preset at 1 L and 1×, with dimensionless Q = K = 4.

## 06 · Decide what to teach next

All three reports are fictional. A solved the new problem, so I would ask for a sketch of a conversion each way tomorrow. B recognised different readings in the revision but missed the labelling problem. I’d compare rates with concentrations, then return to what happens to a labelled atom. C wrote only that the sides are balanced. Before assigning any label, I’d ask what that word means.

Source · [Read-only classroom](https://anvaya-learning.vercel.app/instructor/demo). Instructor sign-in and live rosters remain disabled.

## 07 · What the replay can establish

I froze 60 synthetic transcripts before replay. The rules reproduced all 24 development labels and all 36 held-out labels. Thirteen held-out cases called for a non-specific result. The workflow sees a selected reason and prediction that the answer-only baseline never sees. The same authoring process produced those inputs and the references, so agreement is a consistency check. I have no live model evaluations, no learner outcomes and no evidence of a learning gain.

Source · [First run](https://github.com/GauravSRC/anvaya-learning/blob/main/evaluation/results/first.json), [method](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/EVALUATION.md) and [release CI](https://github.com/GauravSRC/anvaya-learning/actions/runs/52179359422).

## 08 · Try it, then challenge it

Try the first problem twice and change only the reason. Follow the question each time, export the report, and inspect the published cases and rules. I’d first ask bilingual chemistry reviewers to challenge the answer choices and the reference labels. Then I’d watch three to five consenting adults use the lab. Can they explain why the next question changed? That’s a usability question. A later controlled study would need a delayed transfer measure.

Source · [Pilot plan](https://github.com/GauravSRC/anvaya-learning/blob/main/docs/PILOT_PROTOCOL.md). No human pilot conducted. OpenAI Codex assisted development, content, research, evaluation fixtures and presentation materials.
