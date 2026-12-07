# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

The README uses Bun (lockfiles are gitignored, so npm works too). Scripts are in `package.json`. `bun run typecheck` is strict `tsc --noEmit`; Storybook and its test command are under Design system below. No linter is configured.

## Architecture

Next.js 15 App Router + React 19 kanban board using `@dnd-kit` for drag-and-drop. The path alias `@/*` maps to the repo root.

- **`lib/store.ts`**: the in-memory `IssueStore` (a `Map`) is the only persistence, and data resets on server restart. In non-production builds the instance is cached on `globalThis` so it survives dev hot-reloads. Always import the shared `store` export. The constructor seeds three issues.
- **`app/api/**`**: thin route handlers over the store (endpoints are listed in the README). They use the Next 15 async `params` pattern (`{ params: Promise<...> }`, then `await params`). Validation is minimal: PATCH passes the body straight to `store.update`, and the reorder route casts `:status` to `Status` without checking it.
- **`components/Board.tsx`**: the only stateful component. It owns the `issues` array, every API call (through a small `api()` fetch helper) and the `DndContext`. `Column` is a droppable whose id is the status key, wrapping a `SortableContext`. `IssueCard` is a sortable item whose id is the issue id. `findContainer` in Board relies on these two kinds of id to tell a column from a card.
- **`lib/types.ts`**: the `Status` union and `STATUSES` (column order and labels). To add a status, update both of these and the hardcoded `byStatus` initial map in `Board.tsx`.

### Ordering model

Each issue has an `order` number scoped to its column. Columns are derived by filtering on `status` and sorting by `order`.

- **Changing columns:** `store.update` (PATCH) gives an issue that changes `status` without an explicit `order` the next order in its new column, which puts it at the end.
- **During a drag:** `handleDragOver` optimistically moves the card to the end of the target column.
- **Dropping:** `handleDragEnd` reorders the column with `arrayMove`, updates local state, then calls `PUT /api/columns/:status/reorder`. That endpoint rewrites both `status` and `order` for the given ids, so it also persists moves between columns.
- **Failures:** the client updates state optimistically and never rolls back if the API call fails.

The status `<select>` on each card calls `stopPropagation` on `pointerdown` so dnd-kit doesn't start a drag when you use it. Keep that pattern for any new interactive control inside a card.

## Design system

Tokens live in `styles/tokens.css` (colours, type, spacing, radii, elevation, motion) and fonts in `styles/fonts.ts`. The app (`app/layout.tsx`) and Storybook (`.storybook/preview.tsx`) import the same files. Do not hardcode colours, sizes, radii or durations in `app/globals.css`; use or add a token. Reusable controls are primitives in `components/ui/`; use them instead of new one-off classes. A status colour comes from `data-status` on an element, which sets `--c`.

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
