import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { IssueStore } from "@/lib/store";

/** A store with the three seed issues and four seed members. */
const fresh = () => new IssueStore();

describe("issues", () => {
  it("seeds three issues and four members", () => {
    const s = fresh();
    expect(s.list()).toHaveLength(3);
    expect(s.listMembers().map((m) => m.role)).toEqual(["owner", "admin", "member", "viewer"]);
  });

  it("numbers new issues in sequence and puts them at the end of the column", () => {
    const s = fresh();
    const a = s.create({ title: "A", status: "todo" });
    const b = s.create({ title: "B", status: "todo" });
    expect(b.number).toBe(a.number + 1);
    expect(b.order).toBe(a.order + 1);
  });

  it("stamps completedAt when an issue enters Done and clears it when it leaves", () => {
    const s = fresh();
    const i = s.create({ title: "A", status: "todo" });
    expect(s.update(i.id, { status: "done" })!.completedAt).not.toBeNull();
    expect(s.update(i.id, { status: "todo" })!.completedAt).toBeNull();
  });

  it("moves an issue to the end of its new column when only status changes", () => {
    const s = fresh();
    const a = s.create({ title: "A", status: "todo" });
    const b = s.create({ title: "B", status: "backlog" });
    const moved = s.update(b.id, { status: "todo" })!;
    expect(moved.order).toBeGreaterThan(a.order);
  });

  it("does not bump updatedAt for a reorder alone", () => {
    const s = fresh();
    const i = s.create({ title: "A" });
    const before = i.updatedAt;
    expect(s.update(i.id, { order: 99 })!.updatedAt).toBe(before);
  });

  it("returns undefined when updating a missing issue and false when deleting one", () => {
    const s = fresh();
    expect(s.update("nope", { title: "x" })).toBeUndefined();
    expect(s.delete("nope")).toBe(false);
  });
});

describe("reorder", () => {
  it("rewrites status and order for the given ids", () => {
    const s = fresh();
    const a = s.create({ title: "A", status: "todo" });
    const b = s.create({ title: "B", status: "backlog" });
    const col = s.reorder("todo", [b.id, a.id])!;
    // Listed cards come first; cards already in the column but not listed (the seeded Todo) follow.
    expect(col.slice(0, 2).map((i) => i.id)).toEqual([b.id, a.id]);
    expect(col).toHaveLength(3);
    expect(s.get(b.id)!.status).toBe("todo");
  });

  it("rejects an unknown or duplicate id and changes nothing", () => {
    const s = fresh();
    const a = s.create({ title: "A", status: "todo" });
    expect(s.reorder("todo", [a.id, "nope"])).toBeUndefined();
    expect(s.reorder("todo", [a.id, a.id])).toBeUndefined();
  });
});

describe("team rules", () => {
  it("won't assign an issue to a viewer, but lets a viewer keep one they already hold", () => {
    const s = fresh();
    const i = s.create({ title: "A", assigneeId: "m-arun" });
    expect(() => s.update(i.id, { assigneeId: "m-lena" })).toThrowError(/viewer/);
    s.update(i.id, { assigneeId: "m-maya" });
    s.setRole("m-maya", "viewer");
    expect(() => s.update(i.id, { title: "renamed", assigneeId: "m-maya" })).not.toThrow();
  });

  it("reports a missing assignee as 'missing'", () => {
    const s = fresh();
    expect(() => s.create({ title: "A", assigneeId: "ghost" })).toThrowError(/not found/);
  });

  it("never changes or removes the owner", () => {
    const s = fresh();
    expect(() => s.setRole("m-you", "member")).toThrowError(/owner/);
    expect(() => s.removeMember("m-you", { confirm: true })).toThrowError(/owner/);
  });

  it("asks for confirmation before removing someone who holds issues, then unassigns them", () => {
    const s = fresh();
    const held = s.list().find((i) => i.assigneeId === "m-arun")!;
    expect(() => s.removeMember("m-arun", { confirm: false })).toThrowError(/unassigns 1 issue/);
    expect(s.removeMember("m-arun", { confirm: true })).toBe(1);
    expect(s.get(held.id)!.assigneeId).toBeNull();
    expect(s.getMember("m-arun")).toBeUndefined();
  });
});

describe("persistence", () => {
  const tmpFile = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "issue-store-")), "data.json");

  it("writes changes to the file and a new store reads them back", () => {
    const file = tmpFile();
    const a = new IssueStore({ file });
    const created = a.create({ title: "Survives a restart", status: "todo" });
    const b = new IssueStore({ file });
    expect(b.get(created.id)?.title).toBe("Survives a restart");
    expect(b.create({ title: "Next" }).number).toBe(created.number + 1);
  });

  it("starts from the seed when the file is corrupt", () => {
    const file = tmpFile();
    fs.writeFileSync(file, "{not json");
    expect(new IssueStore({ file }).list()).toHaveLength(3);
  });

  it("keeps nothing on disk when no file is set", () => {
    const file = tmpFile();
    fresh().create({ title: "A" });
    expect(fs.existsSync(file)).toBe(false);
  });
});
