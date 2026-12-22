"use client";

import { useRef, useState } from "react";
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { api } from "@/lib/api";
import { STATUSES, type Issue, type Status } from "@/lib/types";
import type { BoardData } from "./useBoardData";

const STATUS_KEYS = STATUSES.map((s) => s.key);
const LANDED_MS = 900;

type Deps = Pick<BoardData, "issues" | "setIssues" | "byStatus" | "recover">;

/**
 * Drag and drop for the board. During a drag the card moves optimistically to the end of the column
 * it is over. On drop the column is reordered with `arrayMove` and saved with the reorder endpoint.
 * A drop outside any column restores the snapshot taken at drag start.
 */
export function useBoardDrag({ issues, setIssues, byStatus, recover }: Deps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<Status | null>(null);
  const [landedId, setLandedId] = useState<string | null>(null);
  const snapshotRef = useRef<Issue[] | null>(null);
  // Counts drops, so a failed save from an older drop can't reload over a newer one.
  const dropSeq = useRef(0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** A droppable id is either a status key (a column) or an issue id (a card). */
  const findContainer = (id: string): Status | undefined => {
    if (STATUS_KEYS.includes(id as Status)) return id as Status;
    return issues.find((i) => i.id === id)?.status;
  };

  function resetDrag() {
    setActiveId(null);
    setOverColumn(null);
  }

  function restoreSnapshot() {
    if (snapshotRef.current) setIssues(snapshotRef.current);
    snapshotRef.current = null;
    resetDrag();
  }

  function onDragStart(event: DragStartEvent) {
    snapshotRef.current = issues;
    setActiveId(event.active.id as string);
  }

  function onDragOver(event: DragOverEvent) {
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
      return prev.map((i) => (i.id === active.id ? { ...i, status: to, order: maxOrder + 1 } : i));
    });
  }

  async function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const to = over ? findContainer(over.id as string) : undefined;
    if (!over || !to) {
      // Dropped outside any column: undo the optimistic move.
      restoreSnapshot();
      return;
    }
    snapshotRef.current = null;
    resetDrag();
    const seq = ++dropSeq.current;

    const droppedId = active.id as string;
    setLandedId(droppedId);
    setTimeout(() => setLandedId((cur) => (cur === droppedId ? null : cur)), LANDED_MS);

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
      const saved = await api<Issue[]>(`/api/columns/${to}/reorder`, { method: "PUT", body: JSON.stringify({ orderedIds }) });
      // Take the server's timestamps (a move into or out of Done stamps completedAt), keep our own order.
      setIssues((prev) =>
        prev.map((i) => {
          const s = saved.find((x) => x.id === i.id);
          return s ? { ...i, updatedAt: s.updatedAt, completedAt: s.completedAt } : i;
        }),
      );
    } catch {
      // A newer drop owns the board now; reloading here would wipe its optimistic move.
      if (seq !== dropSeq.current) return;
      await recover("Couldn't save the new order. The board was reloaded.");
    }
  }

  return {
    sensors,
    dragHandlers: { onDragStart, onDragOver, onDragEnd, onDragCancel: restoreSnapshot },
    activeIssue: activeId ? (issues.find((i) => i.id === activeId) ?? null) : null,
    dragging: activeId !== null,
    overColumn,
    landedId,
  };
}
