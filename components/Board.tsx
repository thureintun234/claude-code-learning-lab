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
import type { Issue, Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import Column from "./Column";
import Composer from "./Composer";
import Header from "./Header";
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
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    api<Issue[]>("/api/issues").then((data) => {
      setIssues(data);
      setLoading(false);
    });
  }, []);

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

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTitle("");
    const created = await api<Issue>("/api/issues", {
      method: "POST",
      body: JSON.stringify({ title: value, status: newStatus }),
    });
    setIssues((prev) => [...prev, created]);
  }

  async function handleStatusChange(id: string, status: Status) {
    const updated = await api<Issue>(`/api/issues/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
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
    // `order` is untouched, so the card returns to its original slot.
    setIssues((prev) => [...prev, pending.issue]);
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
    await api(`/api/columns/${to}/reorder`, {
      method: "PUT",
      body: JSON.stringify({ orderedIds }),
    });
  }

  return (
    <>
      <Header issues={issues} />

      <Composer
        title={title}
        status={newStatus}
        onTitleChange={setTitle}
        onStatusChange={setNewStatus}
        onSubmit={handleAdd}
      />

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
              />
            ))}
          </div>
          <DragOverlay dropAnimation={{ duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
            {activeIssue ? <IssueCardView issue={activeIssue} overlay /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <UndoToast title={pendingTitle} onUndo={handleUndoDelete} />
    </>
  );
}
