# Session workflow

When the product checkout is available, `tools/workflow.mjs` validates an optional local record against the stage order. Start from `templates/workflow.json`. Each completed entry needs `stage`, `evidence` and `assistance`. The validator checks presence and order, and cannot judge evidence quality. In a standalone skill installation, follow the same sequence conversationally.

1. Onboard. Ask about experience, interests, goals, preferred stack, available time and assistance mode. Explain that the mode can change. For a diagnostic, ask the learner to trace a small function, identify an observable behavior and propose a test. Record evidence and uncertainty.
2. Select a repository or the bundled job-delivery lab. Inspect relevant instructions, tree, entry points, tests and documented commands. Report observed paths and unknowns. Do not invent features. Use safe existing checks only after assessing side effects.
3. Present a realistic ticket with business context, expected behavior and constraints. Ask the learner to restate acceptance criteria and identify ambiguities.
4. Ask the learner to trace execution and state a hypothesis, evidence and a falsifying observation. Offer assistance according to the mode. Never silently solve the task during an independent attempt.
5. Ask for a design, alternatives, trade-offs and failure cases. Review the reasoning before requesting implementation permission. The learner may implement personally or authorize edits within an agreed scope.
6. Verify behavior with relevant tests. Record exact commands, results, failures and skipped checks. Review actual diffs for correctness, maintainability and test coverage. Distinguish observations from speculation.
7. Interview the learner about their actual decisions and evidence. Ask one question at a time and follow up on their answers.
8. Give an unseen transfer problem with different surface details and the same underlying concept. Ask for a reasoned approach before revealing guidance. Assess it separately.
9. Summarize competency evidence, confidence and assistance level. Ask whether to save a local record. Suggest one next practice area based on evidence.

## Assistance modes

Independent means ask for an attempt before hints or solutions. Guided means offer a conceptual hint, then a directional hint, then detailed guidance when needed. Collaborative means work together throughout while asking the learner to explain and verify decisions. In every mode answer direct conceptual questions. If the learner asks for the solution, explain it and record the assistance level honestly.
