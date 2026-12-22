import type { Issue, Priority } from "./types";

export interface IssueFilter {
  query: string;
  /** "all", "unassigned" or a member id. */
  assignee: string;
  priority: Priority | "all";
}

export const NO_FILTER: IssueFilter = { query: "", assignee: "all", priority: "all" };

export const isFiltering = (f: IssueFilter) => f.query.trim() !== "" || f.assignee !== "all" || f.priority !== "all";

/** "ISS-003" for issue number 3, the same label the card shows. */
export const issueNumberLabel = (n: number) => `ISS-${String(n).padStart(3, "0")}`;

/** Keeps the issues that match every active filter. The query matches title, description and the ISS number. */
export function filterIssues(issues: Issue[], f: IssueFilter): Issue[] {
  const q = f.query.trim().toLowerCase();
  return issues.filter((i) => {
    if (f.priority !== "all" && i.priority !== f.priority) return false;
    if (f.assignee === "unassigned" && i.assigneeId !== null) return false;
    if (f.assignee !== "all" && f.assignee !== "unassigned" && i.assigneeId !== f.assignee) return false;
    if (!q) return true;
    return [i.title, i.description, issueNumberLabel(i.number)].some((t) => t.toLowerCase().includes(q));
  });
}
