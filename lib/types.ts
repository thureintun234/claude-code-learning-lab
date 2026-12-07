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
}

export const STATUSES: { key: Status; label: string; subtitle: string }[] = [
  { key: "backlog", label: "Backlog", subtitle: "Ideas and someday work" },
  { key: "todo", label: "Todo", subtitle: "Ready to be picked up" },
  { key: "in_progress", label: "In Progress", subtitle: "Actively being worked on" },
  { key: "done", label: "Done", subtitle: "Shipped and closed" },
];
