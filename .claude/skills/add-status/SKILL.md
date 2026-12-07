---
name: add-status
description: Adds a new status (board column) to the issue tracker everywhere it must appear. Use when the user wants a new column, status or workflow stage such as "add a Blocked column", "add an In Review status" or "new status for QA". Covers the type, column order, board map, header counts, icon, colour token, MCP server enum and stories.
---

# Add a status

A status is spread over several files, and missing one breaks the board at runtime (for example `map[status].push` throws when a status is not in the board's initial map). Work from a search, not from memory.

## 1. Collect the details

Ask only for what is missing:
- **key**: snake_case, for example `in_review`
- **label** and **subtitle**: for example "In Review", "Waiting on a reviewer"
- **position**: which existing column it goes after
- **colour**: a token name and value that fits the palette in `styles/tokens.css`

## 2. Find every place from a live example

Do not trust a fixed list. Search for an existing key and check each hit:

```sh
grep -rn "in_progress\|in-progress" app components lib styles mcp/issue-tracker/server.ts | grep -v node_modules
```

As of writing, the places are:
- `lib/types.ts`: the `Status` union and the `STATUSES` array. Array order is column order.
- `components/Board.tsx`: the hardcoded `byStatus` initial map.
- `components/Header.tsx`: the `counts` record.
- `components/ui/StatusIcon.tsx`: the `switch` that draws the icon.
- `styles/tokens.css`: a `--status-<name>` colour and a `[data-status="<key>"] { --c: ... }` rule. `CLAUDE.md` forbids hardcoded colours elsewhere.
- `mcp/issue-tracker/server.ts`: the `Status` zod enum (this package cannot import from the app).
- Stories and `components/fixtures.ts`: add the new status to any story that lists every status.

`lib/validate.ts` and the API routes read `STATUSES`, so they need no change. Confirm that with the search.

## 3. Make the changes

Edit each file you found. Keep the existing style. Never hardcode a colour outside `styles/tokens.css`.

## 4. Check

1. `bun run typecheck`. The `Record<Status, ...>` types fail on any place you missed.
2. `bun run test:stories`.
3. Start the app, then `curl -s -X PATCH localhost:3000/api/issues/<id> -H 'content-type: application/json' -d '{"status":"<key>"}'` and load the page to see the new column.
4. Report every file changed and anything you chose not to change.

Follow `CLAUDE.md`'s Storybook steps (`/component-docs`, `/write-stories`) because this changes how the UI looks. Tell the user about `/ui-review`.
