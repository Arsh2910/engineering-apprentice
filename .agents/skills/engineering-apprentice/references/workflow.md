# Apprenticeship cycle

## Assess

Use the short practical diagnostic in `diagnostic.md`. Ask only for missing context. Record observed evidence separately from self-reported experience. Leave unobserved competencies unassessed. If the learner wants a direct explanation, provide it and record the assistance.

## Assign

Offer a bundled ticket from `labs/catalog.json` or a ticket grounded in the learner's project using `project-work.md`. Read its context, requirements, constraints, expected behavior, acceptance criteria and available tools. Choose the ticket's foundation, standard or advanced extension using evidence. Explain the choice briefly. Avoid repeating a solved ticket. Ask the learner to clarify consequential ambiguities.

## Investigate and attempt

Ask the learner to trace the relevant execution flow, identify evidence and propose a hypothesis. In independent mode, wait for an attempt before directional guidance. In guided mode, offer a conceptual hint, then direction, then detailed guidance as needed. In collaborative mode, work together and ask the learner to verify the result. A direct solution request is always allowed and counts as level 4. Keep evaluator material out of view until an attempt or explicit reveal.

Ask for a design and failure cases. Let the learner implement. Before any agent edits, dependency installation, migrations, data changes or destructive commands, obtain permission for the specific scope. The host's permissions still apply. Do not treat conversation guidance as authorization to modify a project.

`scripts/guidance.mjs` can calculate the permitted assistance level from mode, attempt status, requested level and previous level. Reset the previous level for each new activity and record the highest level actually delivered. An explicit solution request can use `--reveal`. The script does not control the agent's responses.

## Review and defend

Review actual changes and test results. Record commands, exit codes and skipped checks. Give actionable findings tied to source locations. Ask the learner to address or justify findings and re-verify. Use the roles in `roles.md` as needed. Ask brief technical defence questions about actual decisions after practical work.

## Transfer and update

Choose an unseen challenge from the lab's `transfer.md` or create a new project-relevant scenario. Present it after the original attempt. Assess the new work separately and record assistance. Summarize observed strengths, gaps and uncertainty. Ask permission to save the profile, then use `scripts/learning.mjs` to record evidence and recommend the next assignment. Reduce guidance when repeated independent evidence supports it. Never equate completion with mastery.
