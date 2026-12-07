---
name: wrap-up
description: Finishes an issue on the board. Use whenever a dev says an issue or card is finished, done, complete, shipped or wrapped up, in any wording, for example "wrap up the board-layout issue", "I'm done with #3", "ISS-002 is finished", "close out the API routes card", "that one's good to go". Moves the card to Done, clears the assignee, and appends a one-line summary of what changed to the description. Do not wait for a command name.
---

# Wrap up an issue

Do all three steps together. Never do only the first.

## Tools: prefer MCP, fall back to curl

If the `issue-tracker` MCP server is connected, its tools (`list_issues`, `get_issue`, `update_issue`) replace the `curl` calls below. Use them, because they validate input and give clear errors. If those tools are not available, use `curl` against the running app as described.

## 1. Find the issue

- The app must be running (default `http://localhost:3000`). If `curl -s localhost:3000/api/issues` fails, tell the dev to start it with `bun run dev` and stop.
- `GET /api/issues` returns every issue (`id`, `number`, `title`, `description`, `status`, `order`).
- Match what the dev said: `#3` or `ISS-003` is `number` 3; otherwise match words against `title`, case-insensitive.
- If zero or several issues match, list the candidates and ask which. Never guess.
- If the issue is already `done`, still do steps 2 and 3 if they are missing, and say so.

## 2. Write the summary

One line, plain words, about what changed: use `git log` and `git diff` on the work for this issue (the current branch against `main`) and the conversation. Describe only what actually changed. If you cannot tell, ask the dev for the line instead of inventing one.

## 3. Update the issue in one PATCH

`PATCH /api/issues/<id>` with a JSON body:

- `status`: `"done"`
- `description`: the existing description, then a newline, then the summary line. Never replace the old text. Keep an empty description as just the summary.
- `assignee`: `null`, but only if the issue returned by GET has an `assignee` field. The tracker's current data model has none, so skip this and say that no assignee existed to clear. Do not add the field yourself.

Example:
```sh
curl -s -X PATCH localhost:3000/api/issues/<id> -H 'content-type: application/json' \
  -d '{"status":"done","description":"<old>\n<summary>"}'
```

## 4. Confirm

Re-read the issue and report: the issue number and title, its status, the appended line, and the assignee result. If the PATCH returned an error, show it; do not claim success.
