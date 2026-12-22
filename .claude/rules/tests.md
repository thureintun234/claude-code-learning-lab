---
paths:
  - "tests/**"
---

# Test rules

- Unit tests run in Node (`bun run test:unit`). No browser, no network, no `fetch`.
- Build a fresh `new IssueStore()` per test (or pass `{ file }` with a temp path). Do not rely on the shared `store`, except in `tests/api/`, which calls the real route handlers.
- Seed data: four members (`m-you` owner, `m-maya` admin, `m-arun` member, `m-lena` viewer) and three issues (Done, In Progress, Todo).
- Test behaviour a user could see: status codes, stored fields, error messages. Not private methods.
- Dates: build `Date`s in local time, as `lib/dates.ts` does, so a test passes in any time zone.
