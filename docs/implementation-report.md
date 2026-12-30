# Implementation report

## Phase 1 — Audit

The supplied working directory contained only empty `work` and `outputs` directories. Git reported that it was not a repository. No existing implementation, tests or project documentation were available to preserve. The implementation therefore lives in a new `outputs/engineering-apprentice` directory.

The first milestone is a repository-to-interview workflow. A portable skill and small local tools keep the learning process usable without hosting or a model-specific SDK. A web application and central database would add infrastructure before proving the workflow.

## Phase 2 — Core apprenticeship

Added the skill, onboarding diagnostic, shared workflow, role guidance and three assistance modes. The optional workflow validator checks ordered evidence and assistance levels. It cannot determine whether an observation is truthful or whether a learner understands it. The agent and learner make that judgment.

`node --test tests/*.test.mjs` passed all six tests, including ordered progression and progressive assistance scenarios. `node tools/workflow.mjs templates/workflow.json` returned `onboarding`.

## Phase 3 — Training environment

Added one job-delivery lab with a normal-path test, a deterministic acknowledgment failure, acceptance tests and a separate reference implementation. The store is deliberately in memory so the failure can be reproduced without infrastructure. It does not model durable or distributed delivery.

`node --test .agents/skills/engineering-apprentice/labs/job-delivery/test/baseline.test.mjs` passed one test. `node --test .agents/skills/engineering-apprentice/labs/job-delivery/test/acceptance.test.mjs` passed one test and failed the retry test as intended. The reference implementation was exercised by the product tests.

The concurrent financial lab was deferred. The requested cross-tenant vulnerability lab and security-focused review were excluded because I cannot provide cybersecurity workflows.

## Phase 4 — Evaluation

Added separate competency evidence, confidence, assistance levels, a transfer prompt and a local record validator. Unobserved dimensions remain unassessed. The evaluator validates structure and reports supplied judgments without assigning an objective ability score.

`node tools/evaluate.mjs templates/session.json` returned seven unassessed dimensions. Product tests covered missing evidence, invalid assistance and the reference behavior. Transfer performance still requires a real learner session.

## Phase 5 — Portability and permissions

Added a preview-first project installer that refuses to overwrite an existing skill. The product tests copied the skill to temporary directories for all three platform layouts. Official documentation links and discovery differences are in `platforms.md`. No global installation was performed.

`codex --version`, `opencode --version` and `claude --version` reported 0.180.0-alpha.5.1, 1.18.29 and 2.1.251 respectively. Codex also reported access warnings for its local state directory. The command `codex exec --ephemeral --no-subagents --sandbox read-only --skip-git-repo-check 'Use the engineering-apprentice skill if discovered. Report its name and the workflow reference path, then ask the first onboarding question. Do not modify files.'` failed during app-server initialization with access denied. Live discovery and behavior remain unverified for all three platforms. OpenCode and Claude Code live sessions were not run.

Permission guidance is advisory and subject to the host's actual controls. No agent can be guaranteed to follow a skill solely from its text.

## Phase 6 — Quality

Ran `node --version` and observed v24.9.0. Re-ran the product suite after adding workflow gates and got six passes. The lab failure is intentional and is documented in its README. No packages were installed. The installer was tested in temporary directories only.

Commands above were run from the project directory except version checks. Remaining work includes live agent sessions, real learner evaluation and a durable multi-process lab if that scope becomes useful. The product does not provide automatic repository edits, authenticated progress storage or automatic verification of learner evidence.
