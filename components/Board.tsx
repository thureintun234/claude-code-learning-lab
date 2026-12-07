"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { Issue, Member, Priority, Role, Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import Column from "./Column";
import Composer from "./Composer";
import Header from "./Header";
import TeamPanel from "./TeamPanel";
import TicketForm, { type TicketInput } from "./TicketForm";
import { IssueCardView } from "./IssueCard";
import UndoToast from "./UndoToast";

const STATUS_KEYS = STATUSES.map((s) => s.key);
const UNDO_WINDOW_MS = 5000;

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path} failed`);
  return res.status === 204 ? (undefined as T) : res.json();
}

export default function Board() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [title, setTitle] = useState("");
  const [newStatus, setNewStatus] = useState<Status>("backlog");
  const [members, setMembers] = useState<Member[]>([]);
  const [teamOpen, setTeamOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [newAssigneeId, setNewAssigneeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Drag state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<Status | null>(null);
  const [landedId, setLandedId] = useState<string | null>(null);
  const snapshotRef = useRef<Issue[] | null>(null);

  // Delete-with-undo: one pending delete at a time.
  const pendingRef = useRef<{ issue: Issue; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Reload from the server; used on first load and to recover after a failed write.
  const load = useCallback(async () => {
    try {
      const [nextIssues, nextMembers] = await Promise.all([
        api<Issue[]>("/api/issues"),
        api<Member[]>("/api/members"),
      ]);
      setIssues(nextIssues);
      setMembers(nextMembers);
      setError(null);
    } catch {
      setError("Couldn't reach the server. Check your connection and reload.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const recover = useCallback(
    async (message: string) => {
      await load();
      setError((cur) => cur ?? message);
    },
    [load],
  );

  const commitPendingDelete = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    setPendingTitle(null);
    api(`/api/issues/${pending.issue.id}`, { method: "DELETE" }).catch(() => {});
  }, []);

  // If the board unmounts mid-undo-window, don't silently drop the delete the user asked for.
  useEffect(() => commitPendingDelete, [commitPendingDelete]);

  const byStatus = useMemo(() => {
    const map: Record<Status, Issue[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      done: [],
    };
    [...issues]
      .sort((a, b) => a.order - b.order)
      .forEach((i) => map[i.status].push(i));
    return map;
  }, [issues]);

  const activeIssue = activeId ? issues.find((i) => i.id === activeId) ?? null : null;

  const findContainer = (id: string): Status | undefined => {
    if (STATUS_KEYS.includes(id as Status)) return id as Status;
    return issues.find((i) => i.id === id)?.status;
  };

  async function createIssue(input: Partial<TicketInput> & { title: string }) {
    const created = await api<Issue>("/api/issues", { method: "POST", body: JSON.stringify(input) });
    setIssues((prev) => [...prev, created]);
    setError(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTitle("");
    try {
      await createIssue({ title: value, status: newStatus, assigneeId: newAssigneeId });
    } catch {
      setTitle((cur) => cur || value); // give the typed title back
      setError("Couldn't add the issue. Try again.");
    }
  }

  async function handleCreateTicket(ticket: TicketInput) {
    try {
      await createIssue(ticket);
      setTicketOpen(false);
    } catch {
      setError("Couldn't create the ticket. Try again.");
    }
  }

  async function handleStatusChange(id: string, status: Status) {
    try {
      const updated = await api<Issue>(`/api/issues/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setError(null);
    } catch {
      await recover("Couldn't change the status. The board was reloaded.");
    }
  }

  /** Optimistic PATCH of one issue; the server's copy then replaces ours so its timestamps show. */
  async function patchIssue(id: string, patch: Partial<Pick<Issue, "assigneeId" | "priority" | "dueDate">>, what: string) {
    const before = issues;
    setIssues((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    try {
      const updated = await api<Issue>(`/api/issues/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      setIssues((prev) => prev.map((i) => (i.id === id ? { ...i, ...updated, order: i.order, status: i.status } : i)));
      setError(null);
    } catch {
      setIssues(before);
      await recover(`Couldn't change the ${what}. The board was reloaded.`);
    }
  }

  const handleAssign = (id: string, assigneeId: string | null) => patchIssue(id, { assigneeId }, "assignee");
  const handleUpdate = (id: string, patch: { priority?: Priority; dueDate?: string | null }) =>
    patchIssue(id, patch, "ticket");

  async function handleAddMember(name: string, role: Exclude<Role, "owner">) {
    try {
      const created = await api<Member>("/api/members", { method: "POST", body: JSON.stringify({ name, role }) });
      setMembers((prev) => [...prev, created]);
      setError(null);
    } catch {
      setError("Couldn't add the person. Try again.");
    }
  }

  async function handleSetRole(id: string, role: Exclude<Role, "owner">) {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
    try {
      await api<Member>(`/api/members/${id}`, { method: "PATCH", body: JSON.stringify({ role }) });
      setError(null);
    } catch {
      await recover("Couldn't change the role. The team was reloaded.");
    }
  }

  async function handleRemoveMember(id: string) {
    // The panel already asked the person to confirm, so the request carries the confirmation.
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setIssues((prev) => prev.map((i) => (i.assigneeId === id ? { ...i, assigneeId: null } : i)));
    setNewAssigneeId((cur) => (cur === id ? null : cur));
    try {
      await api(`/api/members/${id}?confirm=true`, { method: "DELETE" });
      setError(null);
    } catch {
      await recover("Couldn't remove the person. The team was reloaded.");
    }
  }

  function handleDelete(issue: Issue) {
    commitPendingDelete(); // a newer delete finalizes the previous one right away
    setIssues((prev) => prev.filter((i) => i.id !== issue.id));
    pendingRef.current = { issue, timer: setTimeout(commitPendingDelete, UNDO_WINDOW_MS) };
    setPendingTitle(issue.title);
  }

  function handleUndoDelete() {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    setPendingTitle(null);
    // Other cards may have been reindexed during the undo window, so the old
    // `order` could collide. Put the card back at the end of its column.
    setIssues((prev) => {
      const maxOrder = Math.max(-1, ...prev.filter((i) => i.status === pending.issue.status).map((i) => i.order));
      return [...prev, { ...pending.issue, order: maxOrder + 1 }];
    });
  }

  function resetDrag() {
    setActiveId(null);
    setOverColumn(null);
  }

  function handleDragStart(event: DragStartEvent) {
    snapshotRef.current = issues;
    setActiveId(event.active.id as string);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) {
      setOverColumn(null);
      return;
    }
    const from = findContainer(active.id as string);
    const to = findContainer(over.id as string);
    setOverColumn(to ?? null);
    if (!from || !to || from === to) return;

    setIssues((prev) => {
      const moving = prev.find((i) => i.id === active.id);
      if (!moving) return prev;
      const maxOrder = Math.max(-1, ...prev.filter((i) => i.status === to).map((i) => i.order));
      return prev.map((i) =>
        i.id === active.id ? { ...i, status: to, order: maxOrder + 1 } : i,
      );
    });
  }

  function restoreSnapshot() {
    if (snapshotRef.current) setIssues(snapshotRef.current);
    snapshotRef.current = null;
    resetDrag();
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) {
      // Dropped outside any column: undo the optimistic move.
      restoreSnapshot();
      return;
    }
    const to = findContainer(over.id as string);
    if (!to) {
      restoreSnapshot();
      return;
    }
    snapshotRef.current = null;
    resetDrag();

    const droppedId = active.id as string;
    setLandedId(droppedId);
    setTimeout(() => setLandedId((cur) => (cur === droppedId ? null : cur)), 900);

    let column = byStatus[to];
    const fromIdx = column.findIndex((i) => i.id === active.id);
    const toIdx = column.findIndex((i) => i.id === over.id);
    if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
      column = arrayMove(column, fromIdx, toIdx);
    }

    const orderedIds = column.map((i) => i.id);
    setIssues((prev) =>
      prev.map((i) => {
        const idx = orderedIds.indexOf(i.id);
        return idx === -1 ? i : { ...i, status: to, order: idx };
      }),
    );
    try {
      const saved = await api<Issue[]>(`/api/columns/${to}/reorder`, {
        method: "PUT",
        body: JSON.stringify({ orderedIds }),
      });
      // Take the server's timestamps (a move into or out of Done stamps completedAt), keep our own order.
      setIssues((prev) =>
        prev.map((i) => {
          const s = saved.find((x) => x.id === i.id);
          return s ? { ...i, updatedAt: s.updatedAt, completedAt: s.completedAt } : i;
        }),
      );
    } catch {
      await recover("Couldn't save the new order. The board was reloaded.");
    }
  }

  return (
    <>
      <Header issues={issues} members={members} teamOpen={teamOpen} onToggleTeam={() => setTeamOpen((o) => !o)} />

      {teamOpen && (
        <TeamPanel
          members={members}
          issues={issues}
          onClose={() => setTeamOpen(false)}
          onAdd={handleAddMember}
          onSetRole={handleSetRole}
          onRemove={handleRemoveMember}
        />
      )}

      <Composer
        title={title}
        status={newStatus}
        onTitleChange={setTitle}
        onStatusChange={setNewStatus}
        onSubmit={handleAdd}
        members={members}
        assigneeId={newAssigneeId}
        onAssigneeChange={setNewAssigneeId}
        onManageTeam={() => setTeamOpen(true)}
        onNewTicket={() => setTicketOpen(true)}
      />

      {ticketOpen && (
        <TicketForm
          members={members}
          initialStatus={newStatus}
          initialAssigneeId={newAssigneeId}
          onCreate={handleCreateTicket}
          onCancel={() => setTicketOpen(false)}
          onManageTeam={() => setTeamOpen(true)}
        />
      )}

      {error && (
        <div className="loading" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading…</div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={restoreSnapshot}
        >
          <div className="board">
            {STATUSES.map((s) => (
              <Column
                key={s.key}
                status={s.key}
                label={s.label}
                subtitle={s.subtitle}
                issues={byStatus[s.key]}
                isTarget={overColumn === s.key}
                dragging={activeId !== null}
                landedId={landedId}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                members={members}
                onAssign={handleAssign}
                onUpdate={handleUpdate}
                onManageTeam={() => setTeamOpen(true)}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={{ duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
            {activeIssue ? <IssueCardView issue={activeIssue} members={members} overlay /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <UndoToast title={pendingTitle} onUndo={handleUndoDelete} />
    </>
  );
}
