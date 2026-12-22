---
paths:
  - "app/api/**"
  - "lib/**"
---

# API and store rules

- A route handler validates with `parseIssueFields` or `parseMemberFields` first (400), then calls the store inside `try` and passes errors to `ruleFailure()` (404 and 409). It never trusts the body.
- Limits live in `lib/types.ts` (`MAX_TITLE`, `MAX_DESCRIPTION`, `MAX_NAME`). Use them in the validator, the form `maxLength` and the MCP server zod schema together.
- Every store method that changes data ends with `this.save()` so `ISSUE_STORE_FILE` persistence stays correct.
- Adding state to `IssueStore` means bumping `STORE_KEY` in `lib/store.ts`.
- Use the Next 15 async `params` pattern in dynamic routes.
- Add or update a test in `tests/` for every rule you change.
