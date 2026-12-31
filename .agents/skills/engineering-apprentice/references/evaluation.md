# Evidence and adaptation

Assess investigation, comprehension, decisions, implementation, testing, AI verification and communication separately. Record a concrete observation, source, rationale, confidence and assistance level for each observed dimension. Leave other dimensions unassessed. Correctness and independence are separate. Assistance levels are 0 independent, 1 conceptual hint, 2 directional guidance, 3 detailed guidance and 4 solution explained.

With learner permission, use `scripts/learning.mjs` to save a local profile. `init <profile-file> <learner-json>` creates a new file. `add <profile-file> <event-json>` appends a validated event. `report <profile-file>` shows history, the latest observations and assistance. `recommend <profile-file>` proposes a fresh lab or a project assignment. All commands are prefixed with `node scripts/learning.mjs` from the skill directory. See `examples/` for illustrative inputs.

Record assignments before activities, assessments, transfers or completion. Record the highest assistance actually given for each observation. A transfer must say whether the task was unseen. A completed assignment needs investigation, design, attempt, verification, review and defence activities, an assessment and an unseen transfer. Verification records executed commands, exit codes and results. Use a partial completion when evidence is missing. The report compares observations across assignments and marks repeated independent evidence only after at least two distinct assignments and an unseen independent transfer with adequate confidence. This is a conservative heuristic and never establishes mastery.

Use the recommendation as a starting point. A developing area with heavy assistance gets a foundation task and guided mode. Repeated independent evidence can justify an advanced extension. When bundled tasks are exhausted, inspect a real project or create a fresh assignment with the learner. Adjust for their preferences and time. Do not infer progress from ticket count.

Keep records local and avoid private source or credentials. The learner chooses the path. File writes require permission. A stale `.lock` after an interrupted write needs manual inspection before removal. Evidence is supplied by the learner and agent and is not independently authenticated.

Read `record-format.md` for event fields and cycle completion requirements.
