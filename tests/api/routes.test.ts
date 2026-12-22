import { describe, expect, it } from "vitest";
import { GET as listIssues, POST as createIssue } from "@/app/api/issues/route";
import { DELETE as deleteIssue, PATCH as patchIssue } from "@/app/api/issues/[id]/route";
import { PUT as reorder } from "@/app/api/columns/[status]/reorder/route";
import { DELETE as removeMember, PATCH as setRole } from "@/app/api/members/[id]/route";

const json = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) }) as RequestInit;
const req = (url: string, init?: RequestInit) => new Request(`http://test${url}`, init);
const ctx = <T extends Record<string, string>>(p: T) => ({ params: Promise.resolve(p) });

describe("issue routes", () => {
  it("creates an issue (201) and lists it", async () => {
    const res = await createIssue(req("/api/issues", json({ title: "From a test", status: "todo" })));
    expect(res.status).toBe(201);
    const created = await res.json();
    const all = await (await listIssues()).json();
    expect(all.some((i: { id: string }) => i.id === created.id)).toBe(true);
  });

  it("answers 400 for bad input, 404 for a missing assignee and 409 for a viewer", async () => {
    expect((await createIssue(req("/api/issues", json({})))).status).toBe(400);
    expect((await createIssue(req("/api/issues", json({ title: "A", assigneeId: "ghost" })))).status).toBe(404);
    expect((await createIssue(req("/api/issues", json({ title: "A", assigneeId: "m-lena" })))).status).toBe(409);
  });

  it("answers 400 for an unparseable body", async () => {
    expect((await createIssue(req("/api/issues", { method: "POST", body: "{nope" }))).status).toBe(400);
  });

  it("patches, then 404s on an unknown id", async () => {
    const { id } = await (await createIssue(req("/api/issues", json({ title: "A" })))).json();
    const ok = await patchIssue(req(`/api/issues/${id}`, { method: "PATCH", body: JSON.stringify({ priority: "urgent" }) }), ctx({ id }));
    expect((await ok.json()).priority).toBe("urgent");
    const miss = await patchIssue(req("/api/issues/x", { method: "PATCH", body: "{}" }), ctx({ id: "x" }));
    expect(miss.status).toBe(404);
  });

  it("deletes with 204, then 404", async () => {
    const { id } = await (await createIssue(req("/api/issues", json({ title: "A" })))).json();
    expect((await deleteIssue(req(`/api/issues/${id}`), ctx({ id }))).status).toBe(204);
    expect((await deleteIssue(req(`/api/issues/${id}`), ctx({ id }))).status).toBe(404);
  });
});

describe("reorder route", () => {
  it("rejects an unknown status and bad ids with 400", async () => {
    const put = (status: string, body: unknown) => reorder(req(`/api/columns/${status}/reorder`, { method: "PUT", body: JSON.stringify(body) }), ctx({ status }));
    expect((await put("blocked", { orderedIds: [] })).status).toBe(400);
    expect((await put("todo", { orderedIds: "x" })).status).toBe(400);
    expect((await put("todo", { orderedIds: ["ghost"] })).status).toBe(400);
    expect((await put("todo", { orderedIds: [] })).status).toBe(200);
  });
});

describe("member routes", () => {
  it("won't change the owner's role (409) and 404s on an unknown person", async () => {
    const patch = (id: string) => setRole(req(`/api/members/${id}`, { method: "PATCH", body: JSON.stringify({ role: "member" }) }), ctx({ id }));
    expect((await patch("m-you")).status).toBe(409);
    expect((await patch("ghost")).status).toBe(404);
  });

  it("needs ?confirm=true to remove someone who holds issues", async () => {
    // m-maya holds the seeded "Design board layout" issue.
    expect((await removeMember(req("/api/members/m-maya", { method: "DELETE" }), ctx({ id: "m-maya" }))).status).toBe(409);
    expect((await removeMember(req("/api/members/m-maya?confirm=true", { method: "DELETE" }), ctx({ id: "m-maya" }))).status).toBe(204);
  });
});
