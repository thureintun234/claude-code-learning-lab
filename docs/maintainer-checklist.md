# Maintainer checklist for a public repo

Settings that live on GitHub, not in files. Do them once, in this order.

## Before making the repo public

- [ ] Rename the repo to `claude-code-learning-lab` (Settings, General). Update your local remote: `git remote set-url origin https://github.com/thureintun234/claude-code-learning-lab.git`
- [ ] Check there is no secret in the repo or its history (a quick scan was clean). Revoke any key you have ever pasted into chat.
- [ ] Confirm the `GEMINI_API_KEY` secret is set and is a key you can revoke.

## After making it public

- [ ] **Description and topics** (About, gear icon). See the suggestions in the README discussion or ask Claude.
- [ ] **Discussions:** Settings, General, Features, tick Discussions. Add categories: Q&A, Show and tell, Ideas.
- [ ] **Private vulnerability reporting:** Settings, Code security, enable it. `SECURITY.md` and the issue chooser link to it.
- [ ] **Secret scanning and push protection:** Settings, Code security, enable both.
- [ ] **Actions for outside contributors:** Settings, Actions, General, set "Require approval for first-time contributors" (or "for all outside collaborators"). Fork PRs do not get your secrets either way.
- [ ] **Workflow permissions:** Settings, Actions, General, set the default to read-only.
- [ ] **Branch protection on `main`:** require a PR, require the `check` status check from CI, block force pushes. AI review stays advisory.
- [ ] **Labels:** create `good first issue`, `claude-code-practice`, `documentation`.
- [ ] **Practice issues:** create the issues from `docs/practice-issues.md`.
- [ ] **Merge the workflow fix first:** the `/review` comment trigger reads the workflow from `main`.

## Dated

- [ ] **Before January 5, 2027:** the Claude Code advisor turns off (January 20, 2027 for some enterprise and cloud accounts). Check `README.md` and `docs/advisor.md` still describe it correctly, and decide whether to keep or remove the advisor wording. See the migration checklist in `docs/advisor.md`.

## Ongoing

- Review PRs that touch `.github/workflows/`, `.claude/`, `.mcp.json` and `plugins/` with extra care. They change what runs on a contributor's machine or in CI.
- Pin new Actions to a commit SHA.
- Update `CHANGELOG.md` when you change the guide.
