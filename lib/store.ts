import type { Issue, Status } from "./types";

class IssueStore {
  private issues = new Map<string, Issue>();
  private nextNumber = 1;

  constructor() {
    this.seed();
  }

  list(): Issue[] {
    return [...this.issues.values()].sort((a, b) => a.order - b.order);
  }

  get(id: string): Issue | undefined {
    return this.issues.get(id);
  }

  create(input: { title: string; description?: string; status?: Status }): Issue {
    const status = input.status ?? "backlog";
    const issue: Issue = {
      id: crypto.randomUUID(),
      number: this.nextNumber++,
      title: input.title,
      description: input.description ?? "",
      status,
      order: this.nextOrder(status),
      createdAt: new Date().toISOString(),
    };
    this.issues.set(issue.id, issue);
    return issue;
  }

  update(
    id: string,
    patch: Partial<Pick<Issue, "title" | "description" | "status" | "order">>,
  ): Issue | undefined {
    const issue = this.issues.get(id);
    if (!issue) return undefined;
    if (patch.status && patch.status !== issue.status && patch.order === undefined) {
      patch = { ...patch, order: this.nextOrder(patch.status) };
    }
    // Copy only known fields so a caller can't overwrite id, number or createdAt.
    const { title, description, status, order } = patch;
    if (title !== undefined) issue.title = title;
    if (description !== undefined) issue.description = description;
    if (status !== undefined) issue.status = status;
    if (order !== undefined) issue.order = order;
    return issue;
  }

  delete(id: string): boolean {
    return this.issues.delete(id);
  }

  /** Moves the given cards into `status` in that order. Cards already in the column but not listed follow them. Returns undefined if an id is unknown. */
  reorder(status: Status, orderedIds: string[]): Issue[] | undefined {
    if (new Set(orderedIds).size !== orderedIds.length) return undefined;
    const moved: Issue[] = [];
    for (const id of orderedIds) {
      const issue = this.issues.get(id);
      if (!issue) return undefined;
      moved.push(issue);
    }
    const rest = this.list().filter((i) => i.status === status && !orderedIds.includes(i.id));
    [...moved, ...rest].forEach((issue, idx) => {
      issue.status = status;
      issue.order = idx;
    });
    return this.list().filter((i) => i.status === status);
  }

  private nextOrder(status: Status): number {
    const col = [...this.issues.values()].filter((i) => i.status === status);
    return col.length === 0 ? 0 : Math.max(...col.map((i) => i.order)) + 1;
  }

  private seed() {
    // Staggered creation times so card ages (3d, 2d, 5h) read naturally.
    const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
    const HOUR = 3_600_000;
    const seeds: { title: string; status: Status; age: number }[] = [
      { title: "Set up project skeleton", status: "done", age: 72 * HOUR },
      { title: "Design board layout", status: "in_progress", age: 48 * HOUR },
      { title: "Write API routes", status: "todo", age: 5 * HOUR },
    ];
    for (const s of seeds) {
      this.create({ title: s.title, status: s.status }).createdAt = ago(s.age);
    }
  }
}

// Persist a single instance across Next.js dev hot-reloads.
const globalForStore = globalThis as unknown as { __issueStore?: IssueStore };
export const store = globalForStore.__issueStore ?? new IssueStore();
if (process.env.NODE_ENV !== "production") globalForStore.__issueStore = store;
