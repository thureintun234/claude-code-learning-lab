import { STATUSES, type Issue, type Status } from "./types";

export type IssueFields = Partial<Pick<Issue, "title" | "description" | "status" | "order">>;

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
    out.title = b.title;
  } else if (opts.requireTitle) {
    return { ok: false, error: "title is required" };
  }
  if (b.description !== undefined) {
    if (typeof b.description !== "string") return { ok: false, error: "description must be a string" };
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
  return { ok: true, value: out };
}
