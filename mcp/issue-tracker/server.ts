// MCP server for the issue tracker. Talks to the running app over HTTP.
// Start the app first (`bun run dev`). Override the address with ISSUE_TRACKER_URL.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE = process.env.ISSUE_TRACKER_URL ?? "http://localhost:3000";

// Mirrors STATUSES in lib/types.ts. This folder is its own package, so it cannot import from the app.
const Status = z.enum(["backlog", "todo", "in_progress", "done"]);
// Mirrors PRIORITIES in lib/types.ts.
const Priority = z.enum(["urgent", "high", "medium", "low"]);
const DueDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

type Result = { content: { type: "text"; text: string }[]; isError?: boolean };

const ok = (data: unknown): Result => ({
  content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }],
});
const fail = (message: string): Result => ({
  content: [{ type: "text", text: message }],
  isError: true,
});

async function call(path: string, init?: RequestInit): Promise<Result> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    return fail(`Cannot reach the issue tracker at ${BASE}. Start it with "bun run dev".`);
  }
  if (res.status === 204) return ok("Done.");
  const body = await res.json().catch(() => null);
  if (!res.ok) return fail(`${res.status}: ${body?.error ?? res.statusText}`);
  return ok(body);
}

const server = new McpServer({ name: "issue-tracker", version: "0.1.0" });

server.registerTool(
  "list_issues",
  {
    title: "List issues",
    description: "List every issue with id, number, title, description, status and order.",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  async () => call("/api/issues"),
);

server.registerTool(
  "list_members",
  {
    title: "List members",
    description: "List team members (id, name, role). Use a member's id as assigneeId.",
    inputSchema: {},
    annotations: { readOnlyHint: true },
  },
  async () => call("/api/members"),
);

server.registerTool(
  "get_issue",
  {
    title: "Get one issue",
    description: "Get a single issue by its id (a UUID, not the ISS number).",
    inputSchema: { id: z.string() },
    annotations: { readOnlyHint: true },
  },
  async ({ id }) => call(`/api/issues/${encodeURIComponent(id)}`),
);

server.registerTool(
  "create_issue",
  {
    title: "Create an issue",
    description: "Create an issue. Status defaults to backlog.",
    inputSchema: {
      title: z.string().min(1).max(120),
      description: z.string().optional(),
      status: Status.optional(),
      assigneeId: z.string().nullable().optional(),
      priority: Priority.optional(),
      dueDate: DueDate.nullable().optional(),
    },
  },
  async (args) => call("/api/issues", { method: "POST", body: JSON.stringify(args) }),
);

server.registerTool(
  "update_issue",
  {
    title: "Update an issue",
    description:
      "Change title, description, status, assignee, priority or due date. Changing status puts the card at the end of the new column. Only the fields you pass change. Pass assigneeId or dueDate as null to clear them.",
    inputSchema: {
      id: z.string(),
      title: z.string().min(1).max(120).optional(),
      description: z.string().optional(),
      status: Status.optional(),
      assigneeId: z.string().nullable().optional(),
      priority: Priority.optional(),
      dueDate: DueDate.nullable().optional(),
    },
  },
  async ({ id, ...patch }) =>
    call(`/api/issues/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(patch) }),
);

server.registerTool(
  "delete_issue",
  {
    title: "Delete an issue",
    description: "Permanently delete an issue. This cannot be undone.",
    inputSchema: { id: z.string() },
    annotations: { destructiveHint: true },
  },
  async ({ id }) => call(`/api/issues/${encodeURIComponent(id)}`, { method: "DELETE" }),
);

server.registerTool(
  "reorder_column",
  {
    title: "Reorder a column",
    description:
      "Put the given issue ids into a column in that order. Also moves issues from other columns into it. Fails if an id is unknown.",
    inputSchema: { status: Status, orderedIds: z.array(z.string()) },
  },
  async ({ status, orderedIds }) =>
    call(`/api/columns/${status}/reorder`, { method: "PUT", body: JSON.stringify({ orderedIds }) }),
);

await server.connect(new StdioServerTransport());
