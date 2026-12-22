export type Status = "backlog" | "todo" | "in_progress" | "done";

export interface Issue {
  id: string;
  /** Human-friendly sequential number, shown as ISS-001. */
  number: number;
  title: string;
  description: string;
  status: Status;
  order: number;
  createdAt: string;
  /** The member this issue is assigned to, or null when unassigned. */
  assigneeId: string | null;
  priority: Priority;
  /** Calendar date (YYYY-MM-DD), or null. Overdue once the viewer's local day is past it. */
  dueDate: string | null;
  /** Last real change (any field except order). Equals createdAt until then. */
  updatedAt: string;
  /** When the issue last entered Done. Cleared when it leaves Done. */
  completedAt: string | null;
}

export type Priority = "urgent" | "high" | "medium" | "low";

export const PRIORITIES: { key: Priority; label: string }[] = [
  { key: "urgent", label: "Urgent" },
  { key: "high", label: "High" },
  { key: "medium", label: "Medium" },
  { key: "low", label: "Low" },
];

export const DEFAULT_PRIORITY: Priority = "medium";

export type Role = "owner" | "admin" | "member" | "viewer";

/** Roles a client may give a person. There is exactly one owner, created by the server. */
export const ASSIGNABLE_ROLES: { key: Exclude<Role, "owner">; label: string }[] = [
  { key: "admin", label: "Admin" },
  { key: "member", label: "Member" },
  { key: "viewer", label: "Viewer" },
];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export interface Member {
  id: string;
  name: string;
  role: Role;
}

export const STATUSES: { key: Status; label: string; subtitle: string }[] = [
  { key: "backlog", label: "Backlog", subtitle: "Ideas and someday work" },
  { key: "todo", label: "Todo", subtitle: "Ready to be picked up" },
  { key: "in_progress", label: "In Progress", subtitle: "Actively being worked on" },
  { key: "done", label: "Done", subtitle: "Shipped and closed" },
];

export const MAX_NAME = 40;
export const MAX_TITLE = 120;
export const MAX_DESCRIPTION = 2000;
