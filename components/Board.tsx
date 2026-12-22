"use client";

import { useMemo, useState } from "react";
import { DndContext, DragOverlay, closestCorners } from "@dnd-kit/core";
import { api } from "@/lib/api";
import { NO_FILTER, filterIssues, isFiltering, type IssueFilter } from "@/lib/filter";
import { STATUSES, type Issue, type Priority, type Status } from "@/lib/types";
import Column from "./Column";
import Composer from "./Composer";
import FilterBar from "./FilterBar";
import Header from "./Header";
import TeamPanel from "./TeamPanel";
import TicketForm, { type TicketInput } from "./TicketForm";
import { IssueCardView } from "./IssueCard";
import UndoToast from "./UndoToast";
import { useBoardData } from "./hooks/useBoardData";
import { useBoardDrag } from "./hooks/useBoardDrag";
import { useTeam } from "./hooks/useTeam";
import { useUndoDelete } from "./hooks/useUndoDelete";

// dnd-kit animates with the Web Animations API, which can't read CSS variables. Mirrors --ease-out.
const DROP_ANIMATION = { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };

/** The board: composes data, drag, undo-delete and team hooks, and owns the form and filter state. */
export default function Board() {
  const data = useBoardData();
  const { issues, setIssues, members, loading, error, setError, recover, byStatus } = data;

  const [title, setTitle] = useState("");
  const [newStatus, setNewStatus] = useState<Status>("backlog");
  const [newAssigneeId, setNewAssigneeId] = useState<string | null>(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [filter, setFilter] = useState<IssueFilter>(NO_FILTER);

  const drag = useBoardDrag(data);
  const undo = useUndoDelete(data);
  const team = useTeam({ ...data, onRemoved: (id) => setNewAssigneeId((cur) => (cur === id ? null : cur)) });

  const visibleByStatus = useMemo(() => {
    const visible = new Set(filterIssues(issues, filter).map((i) => i.id));
    return Object.fromEntries(STATUSES.map((s) => [s.key, byStatus[s.key].filter((i) => visible.has(i.id))])) as Record<Status, Issue[]>;
  }, [issues, filter, byStatus]);
  const shownCount = STATUSES.reduce((n, s) => n + visibleByStatus[s.key].length, 0);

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
      const updated = await api<Issue>(`/api/issues/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setError(null);
    } catch {
      await recover("Couldn't change the status. The board was reloaded.");
    }
  }

  /** Optimistic PATCH of one issue; the server's copy then replaces ours so its timestamps show. */
  async function patchIssue(id: string, patch: Partial<Pick<Issue, "assigneeId" | "priority" | "dueDate" | "title">>, what: string) {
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
  const handleUpdate = (id: string, patch: { priority?: Priority; dueDate?: string | null; title?: string }) =>
    patchIssue(id, patch, "ticket");

  return (
    <>
      <Header issues={issues} members={members} teamOpen={teamOpen} onToggleTeam={() => setTeamOpen((o) => !o)} />

      {teamOpen && (
        <TeamPanel
          members={members}
          issues={issues}
          onClose={() => setTeamOpen(false)}
          onAdd={team.handleAddMember}
          onSetRole={team.handleSetRole}
          onRemove={team.handleRemoveMember}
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

      <FilterBar filter={filter} onChange={setFilter} members={members} shown={shownCount} total={issues.length} />

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading…</div>
      ) : (
        <DndContext
          sensors={drag.sensors}
          collisionDetection={closestCorners}
          {...drag.dragHandlers}
        >
          <div className="board">
            {STATUSES.map((s) => (
              <Column
                key={s.key}
                status={s.key}
                label={s.label}
                subtitle={s.subtitle}
                issues={visibleByStatus[s.key]}
                filtered={isFiltering(filter)}
                isTarget={drag.overColumn === s.key}
                dragging={drag.dragging}
                landedId={drag.landedId}
                onStatusChange={handleStatusChange}
                onDelete={undo.handleDelete}
                members={members}
                onAssign={handleAssign}
                onUpdate={handleUpdate}
                onManageTeam={() => setTeamOpen(true)}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={DROP_ANIMATION}>
            {drag.activeIssue ? <IssueCardView issue={drag.activeIssue} members={members} overlay /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <UndoToast title={undo.pendingTitle} onUndo={undo.handleUndoDelete} />
    </>
  );
}
