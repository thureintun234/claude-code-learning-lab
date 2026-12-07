import type { Issue, Member } from "@/lib/types";

const HOUR = 3_600_000;

/** Builds an Issue for stories. Pass overrides for the fields a story cares about. */
export function makeIssue(overrides: Partial<Issue> = {}): Issue {
  const number = overrides.number ?? 1;
  return {
    id: `issue-${number}`,
    number,
    title: "Design board layout",
    description: "",
    status: "backlog",
    order: 0,
    createdAt: new Date(Date.now() - 5 * HOUR).toISOString(),
    assigneeId: null,
    priority: "medium",
    dueDate: null,
    updatedAt: overrides.createdAt ?? new Date(Date.now() - 5 * HOUR).toISOString(),
    completedAt: overrides.status === "done" ? (overrides.createdAt ?? new Date(Date.now() - HOUR).toISOString()) : null,
    ...overrides,
  };
}

export const sampleMembers: Member[] = [
  { id: "m-you", name: "You", role: "owner" },
  { id: "m-maya", name: "Maya Chen", role: "admin" },
  { id: "m-arun", name: "Arun Patel", role: "member" },
  { id: "m-lena", name: "Lena Ortiz", role: "viewer" },
];

export const sampleIssues: Issue[] = [
  makeIssue({ number: 1, title: "Write API routes", status: "in_progress", createdAt: new Date(Date.now() - 48 * HOUR).toISOString() }),
  makeIssue({ number: 2, title: "Design board layout", status: "backlog" }),
  makeIssue({ number: 3, title: "Set up project skeleton", status: "done", createdAt: new Date(Date.now() - 72 * HOUR).toISOString() }),
];
