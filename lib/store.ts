import { DEFAULT_PRIORITY, MAX_NAME, type Issue, type Member, type Priority, type Role, type Status } from "./types";

/** A rule the caller broke (HTTP 409), as opposed to malformed input. */
export class RuleError extends Error {
  /** Checked instead of `instanceof`: Next bundles each route separately, so the class can exist twice. */
  readonly kind = "rule" as const;
  constructor(
    message: string,
    public readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/** A referenced person or issue doesn't exist (HTTP 404). */
export class MissingError extends Error {
  readonly kind = "missing" as const;
}


class IssueStore {
  private issues = new Map<string, Issue>();
  private members = new Map<string, Member>();
  private nextNumber = 1;

  constructor() {
    this.seedMembers();
    this.seed();
  }

  // ---- team ----

  listMembers(): Member[] {
    return [...this.members.values()];
  }

  getMember(id: string): Member | undefined {
    return this.members.get(id);
  }

  addMember(input: { name: string; role: Exclude<Role, "owner"> }): Member {
    const member: Member = { id: crypto.randomUUID(), name: input.name.trim().slice(0, MAX_NAME), role: input.role };
    this.members.set(member.id, member);
    return member;
  }

  /** Changes a role. The owner's role is fixed. Issues the person already holds are kept, even if they become a viewer. */
  setRole(id: string, role: Exclude<Role, "owner">): Member {
    const member = this.members.get(id);
    if (!member) throw new MissingError("Member not found");
    if (member.role === "owner") throw new RuleError("The owner's role can't be changed");
    member.role = role;
    return member;
  }

  /** How many issues removing this person would unassign. */
  assignedCount(id: string): number {
    return [...this.issues.values()].filter((i) => i.assigneeId === id).length;
  }

  /** Removes a person and unassigns their issues in one step. A person who holds issues needs `confirm`. */
  removeMember(id: string, opts: { confirm: boolean }): number {
    const member = this.members.get(id);
    if (!member) throw new MissingError("Member not found");
    if (member.role === "owner") throw new RuleError("The owner can't be removed");
    const n = this.assignedCount(id);
    if (n > 0 && !opts.confirm) {
      throw new RuleError(`Removing ${member.name} unassigns ${n} issue${n === 1 ? "" : "s"}`, { unassigns: n });
    }
    for (const issue of this.issues.values()) if (issue.assigneeId === id) issue.assigneeId = null;
    this.members.delete(id);
    return n;
  }

  /**
   * Checks that `assigneeId` may be put on an issue. Viewers can't be given issues, but an issue
   * that already belongs to a viewer keeps them (`current`).
   */
  private checkAssignee(assigneeId: string | null, current: string | null) {
    if (assigneeId === null || assigneeId === current) {
      if (assigneeId !== null && !this.members.has(assigneeId)) throw new MissingError("Assignee not found");
      return;
    }
    const member = this.members.get(assigneeId);
    if (!member) throw new MissingError("Assignee not found");
    if (member.role === "viewer") throw new RuleError(`${member.name} is a viewer and can't be assigned issues`);
  }

  list(): Issue[] {
    return [...this.issues.values()].sort((a, b) => a.order - b.order);
  }

  get(id: string): Issue | undefined {
    return this.issues.get(id);
  }

  create(input: { title: string; description?: string; status?: Status; assigneeId?: string | null; priority?: Priority; dueDate?: string | null }): Issue {
    const assigneeId = input.assigneeId ?? null;
    this.checkAssignee(assigneeId, null);
    const status = input.status ?? "backlog";
    const now = new Date().toISOString();
    const issue: Issue = {
      id: crypto.randomUUID(),
      number: this.nextNumber++,
      title: input.title,
      description: input.description ?? "",
      status,
      order: this.nextOrder(status),
      createdAt: now,
      assigneeId,
      priority: input.priority ?? DEFAULT_PRIORITY,
      dueDate: input.dueDate ?? null,
      updatedAt: now,
      completedAt: status === "done" ? now : null,
    };
    this.issues.set(issue.id, issue);
    return issue;
  }

  update(
    id: string,
    patch: Partial<Pick<Issue, "title" | "description" | "status" | "order" | "assigneeId" | "priority" | "dueDate">>,
  ): Issue | undefined {
    const issue = this.issues.get(id);
    if (!issue) return undefined;
    if (patch.assigneeId !== undefined) this.checkAssignee(patch.assigneeId, issue.assigneeId);
    if (patch.status && patch.status !== issue.status && patch.order === undefined) {
      patch = { ...patch, order: this.nextOrder(patch.status) };
    }
    // Copy only known fields so a caller can't overwrite id, number or createdAt.
    const { title, description, status, order, assigneeId, priority, dueDate } = patch;
    const before = JSON.stringify([issue.title, issue.description, issue.status, issue.assigneeId, issue.priority, issue.dueDate]);
    if (title !== undefined) issue.title = title;
    if (description !== undefined) issue.description = description;
    if (status !== undefined) this.setStatus(issue, status);
    if (order !== undefined) issue.order = order;
    if (assigneeId !== undefined) issue.assigneeId = assigneeId;
    if (priority !== undefined) issue.priority = priority;
    if (dueDate !== undefined) issue.dueDate = dueDate;
    // Reordering alone is not an update, so only a real change to these fields bumps updatedAt.
    const after = JSON.stringify([issue.title, issue.description, issue.status, issue.assigneeId, issue.priority, issue.dueDate]);
    if (after !== before) issue.updatedAt = new Date().toISOString();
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
      this.setStatus(issue, status);
      issue.order = idx;
    });
    return this.list().filter((i) => i.status === status);
  }

  /** Moves an issue to a status. Entering Done stamps completedAt, leaving it clears it; a move between columns is an update. */
  private setStatus(issue: Issue, status: Status) {
    if (issue.status === status) return;
    issue.status = status;
    const now = new Date().toISOString();
    issue.completedAt = status === "done" ? now : null;
    issue.updatedAt = now;
  }

  private nextOrder(status: Status): number {
    const col = [...this.issues.values()].filter((i) => i.status === status);
    return col.length === 0 ? 0 : Math.max(...col.map((i) => i.order)) + 1;
  }

  private seedMembers() {
    const seeds: Member[] = [
      { id: "m-you", name: "You", role: "owner" },
      { id: "m-maya", name: "Maya Chen", role: "admin" },
      { id: "m-arun", name: "Arun Patel", role: "member" },
      { id: "m-lena", name: "Lena Ortiz", role: "viewer" },
    ];
    for (const m of seeds) this.members.set(m.id, m);
  }

  private seed() {
    // Staggered creation times so card ages (3d, 2d, 5h) read naturally.
    const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
    const HOUR = 3_600_000;
    const seeds: { title: string; status: Status; age: number; assigneeId?: string }[] = [
      { title: "Set up project skeleton", status: "done", age: 72 * HOUR, assigneeId: "m-arun" },
      { title: "Design board layout", status: "in_progress", age: 48 * HOUR, assigneeId: "m-maya" },
      { title: "Write API routes", status: "todo", age: 5 * HOUR },
    ];
    for (const s of seeds) {
      const issue = this.create({ title: s.title, status: s.status, assigneeId: s.assigneeId });
      issue.createdAt = issue.updatedAt = ago(s.age);
      if (s.status === "done") issue.completedAt = ago(s.age / 4);
    }
  }
}

// Persist a single instance across Next.js dev hot-reloads. The key carries a version: bump it
// whenever IssueStore gains state, or a long-running dev server keeps serving the old instance
// (no members, no assignees) and the new API routes fail with 500.
const STORE_KEY = "__issueStoreV3";
const globalForStore = globalThis as unknown as Record<string, IssueStore | undefined>;
export const store = globalForStore[STORE_KEY] ?? new IssueStore();
if (process.env.NODE_ENV !== "production") globalForStore[STORE_KEY] = store;
