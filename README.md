# Engineering Apprentice

A local-first, agent-led engineering apprenticeship. Work on real code, investigate before editing, verify changes and gradually need less help. Technical defence supports the work. It takes place after implementation and review.

## Start

Open this checkout in Codex, OpenCode or Claude Code and ask to use `engineering-apprentice`. Choose a bundled lab or a project you can inspect. The agent runs a short practical diagnostic and adapts the next task to observed evidence. Node.js 20+ is required for the local tools and labs. No packages or hosted services are required.

## Install

From the checkout, preview `node tools/install.mjs codex <existing-project-directory>`. Add `--write` to copy the skill. Use `opencode` or `claude` for their native project directories. For a user-level Codex installation, use `node tools/install.mjs codex "$HOME" --write` in PowerShell. Existing skill directories are never overwritten. Start a fresh agent session after installation. See `docs/platforms.md` for discovery conventions and limits.

The installed skill includes its scripts, references, diagnostics and labs. The installer needs permission to write to the destination. If an older copy exists, `--write` stops. Use `node tools/install.mjs codex "$HOME" --upgrade` to preserve the previous copy in a backup outside the discovery directory and install the new version. Restart the agent session afterward.

## Learning cycle

Assess with a small code trace and test proposal. Assign a lab or a ticket grounded in the learner's project. Investigate, design and attempt the change. Run appropriate checks with permission, review the actual diff, and briefly defend decisions. Attempt an unseen transfer task. Record evidence and assistance, then choose the next task.

Independent mode waits for an attempt before guidance. Guided mode gives progressively more detail. Collaborative mode supports the work throughout. Direct conceptual questions are welcome in every mode. A requested solution is recorded as level 4.

## Labs

The skill directory is `.agents/skills/engineering-apprentice`. From that directory, run `node scripts/labs.mjs list` or `node scripts/labs.mjs show job-delivery`. The two labs cover job retries and report pagination. Each has a ticket, baseline and acceptance tests, a transfer prompt and separate evaluator material. Acceptance tests intentionally fail on the starter code. Follow the lab README to reproduce the failure and verify a fix.

Evaluator files are separated by convention and agent instructions. Anyone with repository access can open them. The skill asks the agent to wait for an attempt or an explicit reveal.

## Local progress

With learner permission, choose a local profile path. From the skill directory, the example inputs demonstrate the format.

```text
node scripts/learning.mjs init <profile.json> examples/learner.json
node scripts/learning.mjs add <profile.json> examples/assignment.json
node scripts/learning.mjs add <profile.json> examples/assessment.json
node scripts/learning.mjs report <profile.json>
node scripts/learning.mjs recommend <profile.json>
```

The examples are illustrative. Record actual observations for real sessions. `references/evaluation.md` describes events, completion requirements and adaptation. Reports compare evidence across assignments and keep assistance separate from correctness. No numerical mastery score is generated. Keep private code and credentials out of records.

## Personal projects

Use `node scripts/project.mjs inspect <directory>` for a bounded inventory and `node scripts/project.mjs diff <directory>` for staged and unstaged changes. Untracked file contents require separate inspection. Trace relevant source before creating a ticket. `node scripts/project.mjs ticket <ticket.json>` validates ticket structure. It cannot verify the cited observations. See `references/project-work.md`.

## Verification

From the checkout, run `node tools/test.mjs`. This includes simulated beginner, intermediate and experienced profiles, persistent records, project inspection, installation and lab reference checks. Git is required for the temporary diff test. Run each lab's baseline and acceptance tests separately. Acceptance failures on the starter code are expected.

The old `tools/evaluate.mjs` and `tools/workflow.mjs` remain available for MVP records. New sessions should use the portable scripts inside the skill. See `docs/v3-report.md` for validation and limitations. Live agent behavior requires a separate session check.

## Boundaries

The agent must ask before modifying learner projects, installing dependencies or changing data. Host permissions remain authoritative. The local tools validate records and calculate recommendations. They cannot authenticate evidence, execute a learner's judgment or guarantee that an agent follows instructions. Profiles are local JSON files chosen by the learner.
