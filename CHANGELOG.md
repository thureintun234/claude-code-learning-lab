# Changelog

All notable changes to the guide and the demo setup. Newest first.

## Unreleased

- Added `docs/context-and-planning.md`: what fills the context window in this repo (with estimates), commands, settings, plan mode with `opusplan`, and a worked plan for practice issue 6. Added `docs/advisor.md`: advisor setup (`/advisor`, `--advisor`, `advisorModel`), Fable, allowed pairings, cost, team management, troubleshooting and a migration checklist. The advisor is deprecated and turns off on January 5, 2027 (January 20 for some enterprise and cloud setups). Added the `plan-feature` skill. Corrected the README: `AGENTS.md` is not loaded when a `CLAUDE.md` exists.
- Added ESLint (`bun run lint`, flat config with `next/core-web-vitals` and `next/typescript`) and a CI step for it.
- Split `Board.tsx` (411 to 187 lines) into `components/hooks/`: `useBoardData`, `useBoardDrag`, `useUndoDelete`, `useTeam`. Behaviour is unchanged; undo, rename, filter and delete were checked in a real browser.
- `globals.css`: no hex or rgb colours left. Added `--wash-*`, `--scrim-*`, `--focus-ring`, `--glow-*` and `--text-strong` tokens, and swapped exact-match font sizes, radii, gaps and padding for tokens. Off-scale values remain.
- `.claude/settings.json` allows `bun run typecheck`, `test:unit` and `lint` without a prompt.
- Added a Vitest `unit` project and `tests/` (store, validation, dates, filters, API routes): `bun run test:unit`. CI now runs unit tests and `next build`.
- Optional JSON-file persistence for the store: set `ISSUE_STORE_FILE`. The default stays in memory.
- Title (120) and description (2000) length limits, enforced by the API and the MCP server, and by `maxLength` on the quick-add box, the ticket form and the card's title editor. The reorder route's 400 now also names duplicate ids.
- Board: search and filter bar (`FilterBar`), inline title editing on cards, a styled error banner, the server's error text in failures, a 10 second request timeout.
- Fixed practice issues 1 to 3: a pending delete stays hidden across a reload, undo restores the card's position and saves it, and a stale failed save no longer reloads over a newer drag.
- `byStatus` in the Board is built from `STATUSES`, so a new status needs one edit less.
- Rewrote `CLAUDE.md` to match the code. Added `.claude/rules/` (path-scoped rules).
- README: real-usage tasks, updated appendix and CI section.

- Rewrote the README as a Claude Code learning guide.
- Added the `issue-tracker-flow` plugin under `plugins/` (commit gate, secret blocker, `wrap-up` skill).
- Added the `add-status` skill.
- Added the `issue-tracker` MCP server and Playwright MCP in `.mcp.json`.
- CI now installs the MCP server's dependencies before typechecking.
- Added LICENSE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT and issue and PR templates.

## Earlier

- Dark-theme redesign, Storybook design system and story tests.
- Subagents for review, CI and PR writing.
- CI workflow and PR-Agent review with Gemini.
