# Engineering Apprentice

A portable, agent-led apprenticeship for investigating a repository, making a change, and defending it. The first release includes one deterministic job-delivery lab and an evidence-recording CLI. Node.js 20 or newer is required for the lab and CLI. No packages need installing.

## Start

Open this repository in an agent that supports Agent Skills and ask to use `engineering-apprentice`. Choose onboarding, a repository you have permission to inspect, or the bundled lab. The skill begins with a diagnostic and defaults to an independent attempt. For a real repository, the agent must request permission before changes or commands that modify state.

## Install the skill elsewhere

From this directory, preview a project installation with `node tools/install.mjs codex <project-directory>`. Replace `codex` with `opencode` or `claude`. Add `--write` to perform the copy. The destination directory must already exist. Existing skill directories are never overwritten. Installations contain the lab and references. The agent may need a new session to discover them.

## Verify

Run `node --test tests/*.test.mjs` for product tests. Run `node --test .agents/skills/engineering-apprentice/labs/job-delivery/test/baseline.test.mjs` for the lab baseline. Run the adjacent `acceptance.test.mjs` to reproduce the seeded failure. It is expected to fail before a learner fix. See the lab README for the exact workflow.

For an optional workflow record, copy `templates/workflow.json` and add completed stages in order with evidence and assistance levels. Run `node tools/workflow.mjs <workflow-record.json>` to validate the record and print the next stage. The skill also works conversationally without these tools.

## Progress records

Copy `templates/session.json` to a location of your choice and fill it in with the learner and agent. Validate with `node tools/evaluate.mjs <session.json>`. The tool checks record structure and reports evidence and independence separately. It does not infer ability or assign scores. Store records only with the learner's permission. Avoid including private source code or credentials.

## Scope

The skill provides investigation, design, implementation, verification, review, interview and transfer prompts. It requires an agent and a learner to conduct the conversation. The CLI cannot enforce agent behavior or verify evidence authenticity. Platform installation conventions are documented in `docs/platforms.md`. No hosted service or model provider is required.

See `docs/implementation-report.md` for the audit, decisions and verification results.
