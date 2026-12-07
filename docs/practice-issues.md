# Practice issues

Known problems in the demo app, kept on purpose as exercises. Each is a good task for Claude Code: ask it to read the code, explain the bug, write a fix, and run the checks.

Maintainers: copy each block into a GitHub issue and add the labels `good first issue` and `claude-code-practice`.

## 1. A failed write can bring back a card that is waiting to be deleted

- **Where:** `components/Board.tsx`, `recover()` and the delete-with-undo path.
- **Scenario:** delete a card (it enters the undo window), then trigger a failed status change on another card. `recover()` reloads from the server, which still has the deleted card, so it reappears.
- **Goal:** keep a pending delete hidden across a reload.
- **Try:** `/code-review`, then ask Claude to reproduce it with a failing story or a test before fixing.

## 2. Undo puts the card back in the right place only on screen

- **Where:** `components/Board.tsx`, the undo handler.
- **Scenario:** delete a card, press Undo, reload the page. The card is at the end of its column instead of where it was.
- **Goal:** persist the restored order, for example with `PUT /api/columns/:status/reorder`.

## 3. A slow failed save can overwrite a newer drag

- **Where:** `components/Board.tsx`, `recover()` after `handleDragEnd`.
- **Scenario:** drag card A, then quickly drag card B. If A's save fails after B's optimistic move, the reload replaces B's state.
- **Goal:** ignore a stale recovery. Hint: a request counter.

## 4. Replace hardcoded values in `app/globals.css` with tokens

- **Where:** `app/globals.css` (about 150 literal colours and sizes) and the `240` ms in the `DragOverlay` in `components/Board.tsx`.
- **Rule:** `CLAUDE.md` forbids hardcoded colours, sizes, radii and durations.
- **Goal:** move values into `styles/tokens.css` in small batches, and check the screen after each batch with `/ui-review`. Do it in several PRs, not one.

## 5. Add an "In Review" column

- **Where:** everywhere a status lives.
- **Goal:** use the `add-status` skill, then run `ci-gatekeeper` and `code-reviewer`. This is the exercise in README section 11.
