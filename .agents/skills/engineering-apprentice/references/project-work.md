# Working in a learner's project

Ask which repository and subsystem the learner wants to practice. Read its instructions first. With permission to inspect, inventory the relevant files and identify entry points, dependencies, tests and one execution flow. `scripts/project.mjs inspect <directory>` provides a bounded inventory and Node manifest metadata where available. Its output is not an architecture analysis. Trace actual source before asserting behavior.

Propose a ticket using `templates/project-ticket.json` in a product checkout, or the same fields in conversation. Cite the actual paths and observations that motivated it. Separate verified findings, hypotheses and unknowns. Ask the learner to choose a manageable scope and clarify ambiguous acceptance criteria. Never fabricate defects to justify an assignment.

The learner investigates and attempts the change. For AI collaboration, ask them to state the requested behavior, inspect the proposed diff, check referenced APIs against actual code, and verify tests. Record what the learner checked and which decisions they can explain. Answer direct questions without forcing a quiz.

For review, inspect staged and unstaged changes with `scripts/project.mjs diff <directory>` or equivalent read-only Git commands. Inspect relevant untracked files separately. Cite locations, consequences and supporting evidence for correctness, maintainability, architecture fit, edge cases and test coverage. Record actual test commands, exit codes and skipped checks. Request permission before changing files, installing dependencies or modifying data. Assess the learner's work using the evidence they supplied and what was actually observed.

If the project is not a Git repository, request the relevant changes or compare against a learner-provided baseline. Never claim a diff or test result was observed when it was unavailable.
