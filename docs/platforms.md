# Platform conventions

The canonical skill is `.agents/skills/engineering-apprentice/`. Codex uses `.agents/skills` for project skills. OpenCode documents `.opencode/skills` and compatibility discovery in `.agents/skills` and `.claude/skills`. The installer uses OpenCode's native directory. Claude Code uses `.claude/skills` for project skills. Each installation copies the whole directory, including references and the lab. Choose one location per agent to avoid duplicate discovery.

Official documentation, checked 2026-12-30

- [OpenAI Codex skill conventions](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex)
- [OpenCode skills](https://opencode.ai/docs/skills/)
- [Claude Code skills](https://code.claude.com/docs/en/skills)

These are documented conventions. A directory copy and frontmatter check do not prove that a particular agent session discovered or followed the skill. Start a fresh session in the target project and ask the agent to use `engineering-apprentice`. Confirm that it can locate the workflow and lab. Platform permissions and tool approvals remain controlled by the host.
