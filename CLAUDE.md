## Application Building Context

Before implementing or making any architectural decision, use these
context files, which are loaded below:

@context/project-overview.md
@context/architecture.md
@context/ui-context.md
@context/frontend-workflow.md
@context/code-standards.md
@context/ai-workflow-rules.md
@context/progress-tracker.md

Update `context/progress-tracker.md` after each meaningful
implementation change.

## Personal tooling folders

Never commit or push `.impeccable/` (or any other personal tooling folder) without
explicit permission, in this project or any other. Keep it local and untracked;
it is listed in the root `.gitignore`.

If implementation changes the architecture, scope, or standards
documented in the context files, update the relevant file before
continuing.

## Agent skills

### Issue tracker

GitHub Issues on `OACodes/coderesmark`, operated with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five roles, each label string equal to its name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.