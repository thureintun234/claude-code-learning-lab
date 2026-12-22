import { isDateOnly } from "./dates";
import { ASSIGNABLE_ROLES, MAX_DESCRIPTION, MAX_NAME, MAX_TITLE, PRIORITIES, STATUSES, type Issue, type Priority, type Role, type Status } from "./types";

export type IssueFields = Partial<Pick<Issue, "title" | "description" | "status" | "order" | "assigneeId" | "priority" | "dueDate">>;

export const isPriority = (v: unknown): v is Priority =>
  typeof v === "string" && PRIORITIES.some((p) => p.key === v);

export const isStatus = (v: unknown): v is Status =>
  typeof v === "string" && STATUSES.some((s) => s.key === v);

/** Picks the client-editable fields from a request body and checks their types. Unknown keys are dropped. */
export function parseIssueFields(
  body: unknown,
  opts: { requireTitle: boolean },
): { ok: true; value: IssueFields } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Body must be a JSON object" };
  }
  const b = body as Record<string, unknown>;
  const out: IssueFields = {};

  if (b.title !== undefined) {
    if (typeof b.title !== "string" || !b.title.trim()) return { ok: false, error: "title must be a non-empty string" };
    if (b.title.trim().length > MAX_TITLE) return { ok: false, error: `title must be at most ${MAX_TITLE} characters` };
    out.title = b.title.trim();
  } else if (opts.requireTitle) {
    return { ok: false, error: "title is required" };
  }
  if (b.description !== undefined) {
    if (typeof b.description !== "string") return { ok: false, error: "description must be a string" };
    if (b.description.length > MAX_DESCRIPTION) {
      return { ok: false, error: `description must be at most ${MAX_DESCRIPTION} characters` };
    }
    out.description = b.description;
  }
  if (b.status !== undefined) {
    if (!isStatus(b.status)) return { ok: false, error: `Unknown status: ${String(b.status)}` };
    out.status = b.status;
  }
  if (b.order !== undefined) {
    if (typeof b.order !== "number" || !Number.isFinite(b.order)) return { ok: false, error: "order must be a number" };
    out.order = b.order;
  }
  if (b.assigneeId !== undefined) {
    if (b.assigneeId !== null && (typeof b.assigneeId !== "string" || !b.assigneeId)) {
      return { ok: false, error: "assigneeId must be a member id or null" };
    }
    out.assigneeId = b.assigneeId;
  }
  if (b.priority !== undefined) {
    if (!isPriority(b.priority)) return { ok: false, error: `Unknown priority: ${String(b.priority)}` };
    out.priority = b.priority;
  }
  if (b.dueDate !== undefined) {
    if (b.dueDate !== null && !isDateOnly(b.dueDate)) return { ok: false, error: "dueDate must be YYYY-MM-DD or null" };
    out.dueDate = b.dueDate;
  }
  return { ok: true, value: out };
}

export const isAssignableRole = (v: unknown): v is Exclude<Role, "owner"> =>
  typeof v === "string" && ASSIGNABLE_ROLES.some((r) => r.key === v);

/** Name and role for a new person, or just a role when `partial` (a role change). "owner" is never accepted. */
export function parseMemberFields(
  body: unknown,
  opts: { requireName: boolean },
): { ok: true; value: { name?: string; role?: Exclude<Role, "owner"> } } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Body must be a JSON object" };
  }
  const b = body as Record<string, unknown>;
  const out: { name?: string; role?: Exclude<Role, "owner"> } = {};
  if (opts.requireName) {
    if (typeof b.name !== "string" || !b.name.trim()) return { ok: false, error: "name must be a non-empty string" };
    if (b.name.trim().length > MAX_NAME) return { ok: false, error: `name must be at most ${MAX_NAME} characters` };
    out.name = b.name;
  }
  if (b.role !== undefined || !opts.requireName) {
    if (!isAssignableRole(b.role)) return { ok: false, error: "role must be admin, member or viewer" };
    out.role = b.role;
  }
  return { ok: true, value: out };
}
