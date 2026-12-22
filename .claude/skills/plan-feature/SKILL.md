---
name: plan-feature
description: Writes an implementation plan for a change to this app before any edit. Use when the user asks to plan, scope or design a feature or fix, for example "plan a WIP limit" or "how would we add X". Plan only, no edits.
---

# Plan a change

Plan only. Do not edit or create project files. End by asking for review.

## 1. Read before you plan

Read `CLAUDE.md` (it points to the ordering model and rules), then only the files this change touches. Search with Grep or send an `Explore` agent; do not read `app/globals.css` (26 KB) or `README.md` (47 KB) whole. Every claim about existing code in the plan cites a file and line.

## 2. Check each layer

Mark each layer "changes" or "no change, because ...". Do not skip a layer silently.

1. Types and limits: `lib/types.ts`
2. Store rule: `lib/store.ts` (every path that moves a card: `create`, `update`, `reorder`, `setStatus`)
3. Validation: `lib/validate.ts`
4. Routes: `app/api/**` (400, 404, 409 mapping through `ruleFailure`)
5. MCP schema: `mcp/issue-tracker/server.ts`
6. Client: `components/hooks/` (optimistic update and rollback through `recover`)
7. UI and stories: `components/**`, tokens only, stories per `CLAUDE.md`
8. Tests: `tests/` for logic, stories for UI
9. Docs: `CLAUDE.md` if a rule changed, README appendix, `CHANGELOG.md`

## 3. Write the plan

Use these headings: Goal, Files to read first, Changes by layer (above order), Risks and open questions, Proof it works (exact commands and expected result), Out of scope.

List open questions instead of guessing. Proof is a command such as `bun run test:unit`, never "looks right".

## 4. Stop

Say the plan is ready for review and wait. Do not start editing. See `docs/context-and-planning.md` for how plan mode, `/compact` and the advisor fit around this.
