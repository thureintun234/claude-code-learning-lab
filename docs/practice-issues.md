# Practice issues

Known problems in the demo app, kept on purpose as exercises. Issues 1 to 3 are fixed (see the changelog). Their text stays as a record, and finding the fix in `git log` is an exercise too. Issue 8 is fixed too. Issue 4 is half done. The rest are open. Each is a good task for Claude Code: ask it to read the code, explain the bug, write a fix, and run the checks.

Maintainers: copy each block into a GitHub issue and add the labels `good first issue` and `claude-code-practice`.

## 1. A failed write can bring back a card that is waiting to be deleted (fixed)

- **Where:** `components/Board.tsx`, `recover()` and the delete-with-undo path.
- **Scenario:** delete a card (it enters the undo window), then trigger a failed status change on another card. `recover()` reloads from the server, which still has the deleted card, so it reappears.
- **Goal:** keep a pending delete hidden across a reload.
- **Try:** `/code-review`, then ask Claude to reproduce it with a failing story or a test before fixing.

## 2. Undo puts the card back in the right place only on screen (fixed)

- **Where:** `components/Board.tsx`, the undo handler.
- **Scenario:** delete a card, press Undo, reload the page. The card is at the end of its column instead of where it was.
- **Goal:** persist the restored order, for example with `PUT /api/columns/:status/reorder`.

## 3. A slow failed save can overwrite a newer drag (fixed)

- **Where:** `components/Board.tsx`, `recover()` after `handleDragEnd`.
- **Scenario:** drag card A, then quickly drag card B. If A's save fails after B's optimistic move, the reload replaces B's state.
- **Goal:** ignore a stale recovery. Hint: a request counter.

## 4. Replace hardcoded values in `app/globals.css` with tokens (partly done)

- **Where:** `app/globals.css` (about 150 literal `px` values and about 20 colours) and the `240` ms in `DROP_ANIMATION` in `components/Board.tsx` (dnd-kit can't read CSS variables, so that one needs a small helper that reads a token at runtime).
- **Done:** every colour is a token, and font sizes, radii, gaps and padding that matched the scale are tokens. **Left:** about 150 lines with `px`: borders, fixed sizes, and off-scale values (6, 10, 14, 18, 28 and 11 px). Decide per value: round to the scale (a visible change, so check with `/ui-review`) or add a token.
- **Rule:** `CLAUDE.md` forbids hardcoded colours, sizes, radii and durations.
- **Goal:** move values into `styles/tokens.css` in small batches, and check the screen after each batch with `/ui-review`. Do it in several PRs, not one.

## 5. Add an "In Review" column

- **Where:** everywhere a status lives.
- **Goal:** use the `add-status` skill, then run `ci-gatekeeper` and `code-reviewer`. This is the exercise in README section 11.

## 6. Add a work-in-progress limit per column

- **Where:** `lib/types.ts` (a `limit` on `STATUSES`), `lib/store.ts` (a `RuleError` when a move would exceed it), `components/Column.tsx` (show `3 / 3`), plus tests in `tests/` and a story.
- **Goal:** moving a fourth card into In Progress is refused with 409 and the board explains why.
- **Try:** `/plan` first, then an agent team: one teammate for `lib/` and `tests/`, one for `components/` and stories.

## 7. Keep the filter in the URL

- **Where:** `components/Board.tsx` (the `filter` state) and `app/page.tsx`.
- **Goal:** `?q=login&assignee=m-maya` restores the filter after a reload and can be shared.
- **Try:** write the test for parsing the query string in `tests/` before the UI.

## 8. Split `Board.tsx` into hooks (fixed)

- **Done:** `components/hooks/` holds `useBoardData`, `useBoardDrag`, `useUndoDelete` and `useTeam`; `Board.tsx` went from 411 to 187 lines.
- **Left over:** the hooks have no tests yet. A `renderHook` test with a mocked `fetch` would prove the `dropSeq` guard and the pending-delete filter (see the README task "Test the Board hooks").

## 9. Two server processes share one `ISSUE_STORE_FILE`

- **Where:** `lib/store.ts`, `save()`.
- **Scenario:** each process keeps its own copy in memory and writes the whole file, so the last writer wins and the other's changes are lost.
- **Goal:** decide whether to document the limit or add a lock, and write a test that shows the behaviour either way.
