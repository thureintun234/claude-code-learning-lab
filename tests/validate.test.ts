import { describe, expect, it } from "vitest";
import { MAX_DESCRIPTION, MAX_NAME, MAX_TITLE } from "@/lib/types";
import { parseIssueFields, parseMemberFields } from "@/lib/validate";

const issue = (body: unknown, requireTitle = false) => parseIssueFields(body, { requireTitle });

describe("parseIssueFields", () => {
  it("rejects a body that is not an object", () => {
    for (const body of [null, [], "x", 3]) expect(issue(body)).toMatchObject({ ok: false });
  });

  it("requires a title only when asked", () => {
    expect(issue({}, true)).toMatchObject({ ok: false, error: "title is required" });
    expect(issue({})).toEqual({ ok: true, value: {} });
  });

  it("trims the title and enforces its length", () => {
    expect(issue({ title: "  hi  " })).toEqual({ ok: true, value: { title: "hi" } });
    expect(issue({ title: "x".repeat(MAX_TITLE) })).toMatchObject({ ok: true });
    expect(issue({ title: "x".repeat(MAX_TITLE + 1) })).toMatchObject({ ok: false });
    expect(issue({ title: "   " })).toMatchObject({ ok: false });
  });

  it("enforces the description length", () => {
    expect(issue({ description: "x".repeat(MAX_DESCRIPTION + 1) })).toMatchObject({ ok: false });
  });

  it("checks status, priority, order and assignee", () => {
    expect(issue({ status: "blocked" })).toMatchObject({ ok: false, error: "Unknown status: blocked" });
    expect(issue({ priority: "bogus" })).toMatchObject({ ok: false });
    expect(issue({ order: Number.NaN })).toMatchObject({ ok: false });
    expect(issue({ assigneeId: "" })).toMatchObject({ ok: false });
    expect(issue({ assigneeId: null, priority: "high", status: "done", order: 2 })).toMatchObject({ ok: true });
  });

  it("accepts only real calendar dates", () => {
    expect(issue({ dueDate: "2026-02-28" })).toMatchObject({ ok: true });
    expect(issue({ dueDate: "2026-02-30" })).toMatchObject({ ok: false });
    expect(issue({ dueDate: null })).toMatchObject({ ok: true });
  });

  it("drops fields a client may not set", () => {
    expect(issue({ title: "A", id: "evil", createdAt: "x", number: 9 })).toEqual({ ok: true, value: { title: "A" } });
  });
});

describe("parseMemberFields", () => {
  it("needs a name and an assignable role for a new person", () => {
    expect(parseMemberFields({ name: "Sam", role: "member" }, { requireName: true })).toMatchObject({ ok: true });
    expect(parseMemberFields({ name: " ", role: "member" }, { requireName: true })).toMatchObject({ ok: false });
    expect(parseMemberFields({ name: "x".repeat(MAX_NAME + 1), role: "member" }, { requireName: true })).toMatchObject({ ok: false });
  });

  it("never accepts the owner role", () => {
    expect(parseMemberFields({ role: "owner" }, { requireName: false })).toMatchObject({ ok: false });
  });

  it("needs a role for a role change", () => {
    expect(parseMemberFields({}, { requireName: false })).toMatchObject({ ok: false });
    expect(parseMemberFields({ role: "viewer" }, { requireName: false })).toMatchObject({ ok: true });
  });
});
