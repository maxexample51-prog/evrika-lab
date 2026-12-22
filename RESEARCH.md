# Incidental notes as retrieval cues

**Status** · Independent pilot design and software demonstration, version 0.1. AI-assisted implementation and constructed examples. No external affiliation, endorsement, blinded replication or human study.

## Question

When a useful observation falls outside the primary outcome of a task, can storing it help a later user recover the original source? What is the extra value of indexing that observation separately?

## P01 · Completed retrieval pilot

Sixteen synthetic Russian cards carry a task title, an outcome and a side observation. Eight queries target outcomes, twelve target side observations and four have no designated answer. The same authoring process produced both cards and queries. The score is the Sørensen–Dice coefficient over character trigram sets within words. Top candidates scoring below 0.18 are rejected. The separate-field method takes the maximum of the title-plus-outcome and observation scores. Source metadata and keys are excluded. The negative control cyclically shifts observation assignments by one card.

The outcome-only baseline recovered 9/20 designated sources. Adding observations raised this to 17/20 both for concatenation and separate scoring. All methods returned a false match on one of four unanswerable questions. Separate scoring produced one wrong source and two abstentions on answerable items, compared with three abstentions for concatenation. Misassigning the notes reduced correct retrieval to 8/20. Repetition on this fixed set adds no independent evidence.

The extra text often contained the target information by construction. The experiment does not demonstrate generalization, a special advantage of separate memory, a causal effect on problem solving or emergent intelligence. No LLM agents were run during retrieval.

## P02 · Proposed experiment, not yet run

1. Collect naturally occurring observations from 30 past tasks with permission. Record provenance, time and a checkable statement. Freeze the corpus. Use a separate development batch for threshold tuning.
2. Obtain 30 new questions from a second person who has not read the notes. Include 10 deliberately unrelated cases. Before scoring, have a reviewer mark all acceptable sources or abstention. Report disagreements separately.
3. Compare outcome-only, concatenation and separate retrieval against a wrong-source control. Preserve the same observations and text allowance in the two full-text conditions. Report retrieval errors, abstentions, false matches and latency.
4. Only then test downstream value. Four roles can collect observations, retrieve notes, solve tasks and check outputs. Keep the evaluator blind to the condition. Give the same model the same time and token allowance in each condition. Keep tasks, model versions, costs, interventions and failures in a run log.
5. Predefine success on a concrete task, such as a passing hidden software test. Average repeated runs within task before comparing conditions. Report paired improvements and regressions. Treat the study as exploratory and repeat with new material.

## Potential collaboration question

Can a system preserve unexpected, source-linked findings from one task and improve independently evaluated solutions to later tasks under a fixed compute budget? A useful contribution would identify when transfer helps and when apparently relevant notes mislead the solver.
