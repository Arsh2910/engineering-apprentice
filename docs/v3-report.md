# V3 implementation and validation

## Baseline and decisions

The MVP had a concise skill, one job-delivery lab, role and workflow references, a manual session validator and a project installer. The root workflow and evaluation tools were absent from standalone skill installations. There was no persistent learning model, adaptive assignment selection or practical project inspection tool. The published main branch was inspected before the upgrade.

The upgrade keeps the original lab and legacy record tools. The new runtime lives inside the skill so a copied installation works independently. Local JSON with an append-only event history keeps the model portable and inspectable. A lock and staged file replacement protect ordinary updates. The learner selects the file path and must authorize writes. A database and hosted service would add infrastructure without improving this workflow.

## Workflow

The learner completes a short practical diagnostic, then selects a lab or a ticket grounded in an inspected project. Investigation, design, attempt, verification and review precede a brief technical defence. A separate unseen transfer follows. Evidence and assistance are recorded independently. Full completion requires evidence of the cycle, an assessment and an unseen transfer. Partial work can be recorded without claiming completion.

The recommendation prioritizes observed gaps, then repeated independent evidence. Guided work receives a foundation task where appropriate. Advanced extensions require repeated independent observations across distinct assignments and an independent unseen transfer with sufficient confidence. Recommendations avoid previously assigned bundled tickets. When none fit, the agent proposes a fresh project task with the learner.

## Changes

New portable components under `.agents/skills/engineering-apprentice/` include `scripts/learning.mjs`, `guidance.mjs`, `labs.mjs` and `project.mjs`, a diagnostic, sample records, project and record references, the lab catalog, ticket definitions and transfer prompts. The second lab covers report pagination. Evaluator material remains separate from learner instructions.

New project files include `templates/project-ticket.json`, `tests/learning.test.mjs`, `tests/project.test.mjs`, `tests/skill.test.mjs`, `tests/labs.test.mjs`, `tools/test.mjs` and this report. Modified files include `README.md`, `SKILL.md`, the four original reference documents, `tools/install.mjs`, `tools/workflow.mjs`, `tests/product.test.mjs`, `.github/workflows/test.yml` and `docs/platforms.md`.

## Validation

- `node --version` returned v24.9.0.
- `node tools/test.mjs` and `node --test tests/*.test.mjs` each passed 20 tests. These include simulated beginner, intermediate and experienced profiles, persistence across processes, assistance tracking, project diff inspection, installer upgrades and both lab reference implementations in isolated copies.
- `node --test .agents/skills/engineering-apprentice/labs/job-delivery/test/baseline.test.mjs` passed. The adjacent acceptance test passed one case and failed the retry case as intended.
- `node --test .agents/skills/engineering-apprentice/labs/report-pagination/test/baseline.test.mjs` passed. The adjacent acceptance test failed on the seeded timestamp-tie defect as intended.
- `node .agents/skills/engineering-apprentice/scripts/labs.mjs list` returned both labs. `node .agents/skills/engineering-apprentice/scripts/guidance.mjs guided unattempted 3 1` returned level 2.
- `codex exec --ephemeral --no-subagents --sandbox read-only --skip-git-repo-check 'Use engineering-apprentice. Identify the first practical diagnostic and ask me the first onboarding question. Do not edit files.'` failed during app-server initialization with access denied. Live Codex behavior remains unverified. OpenCode and Claude Code live sessions were not run.

## Completion assessment

**V1** has a practical diagnostic, reusable ticket catalog, two labs, progressive assistance, roles, cycle records and transfer prompts. The agent conducts the conversation. Structural tests verify tools and lab behavior, and live learner validation remains outstanding.

**V2** has bounded project inventory, staged and unstaged diff inspection, ticket validation and evidence-led review instructions. The agent must trace source and judge the proposed ticket. Untracked file contents require separate inspection. No tool automatically understands arbitrary architectures or executes project tests.

**V3** has local persistent profiles, separate competency histories, assistance records, transfer evidence, conservative recommendations and comparisons between observations. The model is rule-based and depends on the quality of recorded evidence. It cannot establish mastery or prove that learning transfers to real work without observed sessions.

## Compatibility and limitations

The installer supports Codex, OpenCode and Claude Code project layouts. Tests verify copied layouts and backup-preserving upgrades in temporary directories. Platform discovery follows the conventions linked in `platforms.md`. Live discovery and conversational adherence remain unverified.

The labs use JavaScript and in-memory models. Other stacks can use learner-selected projects. Evaluator files are visible to anyone with repository access. Local records may contain personal learning information and should be stored only with consent. The tools cannot authenticate evidence, enforce agent permissions or prevent a learner from reading a reference solution.
