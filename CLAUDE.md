# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

The README uses Bun (lockfiles are gitignored, so npm works too). Scripts are in `package.json`.

- `bun run typecheck`: strict `tsc --noEmit` (a hook runs it after every edit).
- `bun run lint`: ESLint (`eslint.config.mjs`, Next core-web-vitals plus TypeScript rules). CI runs it before typecheck.
- `bun run test:unit`: Vitest in Node for `lib/` and the API routes (`tests/**/*.test.ts`, about a second).
- `bun run test:stories`: every story's play function plus an a11y check (needs Playwright Chromium).
- `bun run test`: both of the above. CI also runs `bun run build`.
- Storybook commands are under Design system below. `mcp/` and `plugins/` are not linted.

## Architecture

Next.js 15 App Router + React 19 kanban board using `@dnd-kit` for drag-and-drop. The path alias `@/*` maps to the repo root.

- **`lib/store.ts`**: the `IssueStore` class holds issues and members in `Map`s. By default data lives in memory and resets on restart. Set `ISSUE_STORE_FILE=./data/store.json` to load from and save to a JSON file after every change (a corrupt file falls back to the seed). The shared `store` export is cached on `globalThis` in non-production builds so dev hot-reloads keep it; the key (`__issueStoreV4`) is bumped whenever the store gains state. Always import the shared `store`; tests build their own `new IssueStore()`. Seeds four members and three issues.
- **Errors from the store**: `RuleError` (HTTP 409) for a broken rule such as assigning a viewer, `MissingError` (404) for an unknown person or issue. Routes turn them into responses with `ruleFailure()` in `lib/http.ts`, which checks the `kind` field, not `instanceof`.
- **`lib/validate.ts`**: `parseIssueFields` and `parseMemberFields` check types and limits (`MAX_TITLE`, `MAX_DESCRIPTION`, `MAX_NAME` in `lib/types.ts`) and drop unknown keys. Every route calls them first and answers 400 on failure.
- **`app/api/**`**: thin route handlers over the store (endpoints are listed in the README). They use the Next 15 async `params` pattern (`{ params: Promise<...> }`, then `await params`). The reorder route checks `:status` against `STATUSES`.
- **`lib/api.ts`**: the client `api()` fetch helper (10 s timeout, throws the server's `{ error }` text). **`lib/filter.ts`**: pure `filterIssues` for the search and filter bar.
- **`components/Board.tsx`**: the root. It composes four hooks in `components/hooks/` and owns the form, filter and panel state: `useBoardData` (issues, members, loading, error, `recover`, `byStatus`), `useBoardDrag` (sensors, drag handlers, `dropSeq`), `useUndoDelete` (pending delete, undo) and `useTeam` (member changes). Issue create, status and PATCH calls stay in Board. `Column` is a droppable whose id is the status key, wrapping a `SortableContext`. `IssueCard` is a sortable item whose id is the issue id. `findContainer` in Board relies on these two kinds of id to tell a column from a card. A filter only hides cards (`visibleByStatus`); drag math still uses the full `byStatus`.
- **`lib/types.ts`**: the `Status` union and `STATUSES` (column order and labels). To add a status, update both of these (`byStatus` in `Board.tsx` is built from `STATUSES`). The `add-status` skill lists every other place.

### Ordering model

Each issue has an `order` number scoped to its column. Columns are derived by filtering on `status` and sorting by `order`.

- **Changing columns:** `store.update` (PATCH) gives an issue that changes `status` without an explicit `order` the next order in its new column, which puts it at the end.
- **During a drag:** `handleDragOver` optimistically moves the card to the end of the target column.
- **Dropping:** `handleDragEnd` reorders the column with `arrayMove`, updates local state, then calls `PUT /api/columns/:status/reorder`. That endpoint rewrites both `status` and `order` for the given ids (ids listed come first, unlisted cards in the column follow), so it also persists moves between columns.
- **Failures:** the client updates state optimistically. On a failed write it calls `recover()` (from `useBoardData`), which reloads from the server and shows a message. A failed save from an older drop is ignored when a newer drop has started (`dropSeq`).
- **Delete with undo:** a delete hides the card for 5 seconds (`useUndoDelete`) and only then calls the API. `hiddenIdRef` keeps the card hidden if a reload happens in that window. Undo puts the card back at its old position and saves the column order.

The status `<select>` on each card calls `stopPropagation` on `pointerdown` so dnd-kit doesn't start a drag when you use it. Keep that pattern for any new interactive control inside a card (the title editor does it too).

## Context and planning

For a change that touches more than a few files, plan first (`/plan` or the `plan-feature` skill) and review the plan before editing. Never read `app/globals.css` or `README.md` whole: search, or use an `Explore` agent. Details: `docs/context-and-planning.md`.

## Testing

Logic gets a Vitest unit test in `tests/`, UI gets a story with a `play` function. A new rule in the store, a new validation or a new route needs a test in `tests/` that fails without the change. Tests build their own `new IssueStore()` instead of the shared `store`. Path-specific rules live in `.claude/rules/` and load when you touch matching files.

## Design system

Tokens live in `styles/tokens.css` (colours, type, spacing, radii, elevation, motion) and fonts in `styles/fonts.ts`. The app (`app/layout.tsx`) and Storybook (`.storybook/preview.tsx`) import the same files. Do not hardcode colours, sizes, radii or durations in `app/globals.css`; use or add a token. Translucent whites and blacks are `--wash-*` and `--scrim-*`. The only literals left are off-scale spacing, borders and fixed element sizes, plus the drop animation in `Board.tsx` (dnd-kit can't read CSS variables). Reusable controls are primitives in `components/ui/`; use them instead of new one-off classes. A status colour comes from `data-status` on an element, which sets `--c`.

Stories sit next to their component (`components/**/*.stories.tsx`, CSF Factories) and foundations docs are in `stories/foundations/*.mdx`. Commands: `bun run storybook` (dev), `bun run build-storybook`, `bun run test:stories` (every play function plus an a11y check that fails on violations). The Board is not in Storybook because it fetches on render and the project has no MSW setup.

Any control inside an issue card must stop both `pointerdown` and `keydown` propagation, since the keyboard sensor starts a drag on Space or Enter.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
