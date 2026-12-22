# issue-tracker MCP server

Exposes the issue tracker's HTTP API as MCP tools: `list_issues`, `get_issue`, `create_issue`, `update_issue`, `delete_issue`, `reorder_column`.

It does not hold data. It calls the running app, so start that first:

```bash
bun run dev                        # in the repo root
cd mcp/issue-tracker && bun install
```

Claude Code starts it for you through the repo's `.mcp.json`. Set `ISSUE_TRACKER_URL` if the app is not on `http://localhost:3000`.

Titles are limited to 120 characters, the same limit the app enforces. If the app runs with `ISSUE_STORE_FILE`, what you create through these tools survives a restart.
