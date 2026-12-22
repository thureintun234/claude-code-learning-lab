import { describe, expect, it } from "vitest";
import { NO_FILTER, filterIssues, isFiltering } from "@/lib/filter";
import { makeIssue } from "@/components/fixtures";

const issues = [
  makeIssue({ number: 1, title: "Fix login redirect", priority: "urgent", assigneeId: "m-maya" }),
  makeIssue({ number: 2, title: "Write docs", description: "Explain the LOGIN flow", priority: "low" }),
  makeIssue({ number: 3, title: "Polish board", priority: "urgent", assigneeId: "m-arun" }),
];
const ids = (f: Partial<typeof NO_FILTER>) => filterIssues(issues, { ...NO_FILTER, ...f }).map((i) => i.number);

describe("filterIssues", () => {
  it("keeps everything when no filter is set", () => {
    expect(ids({})).toEqual([1, 2, 3]);
    expect(isFiltering(NO_FILTER)).toBe(false);
  });

  it("searches title and description, ignoring case", () => {
    expect(ids({ query: "login" })).toEqual([1, 2]);
  });

  it("finds an issue by its ISS number", () => {
    expect(ids({ query: "iss-003" })).toEqual([3]);
  });

  it("filters by assignee, including unassigned", () => {
    expect(ids({ assignee: "m-maya" })).toEqual([1]);
    expect(ids({ assignee: "unassigned" })).toEqual([2]);
  });

  it("combines filters with AND", () => {
    expect(ids({ priority: "urgent", assignee: "m-arun" })).toEqual([3]);
    expect(isFiltering({ ...NO_FILTER, priority: "urgent" })).toBe(true);
  });
});
