"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { Issue } from "@/lib/types";
import type { BoardData } from "./useBoardData";

const UNDO_WINDOW_MS = 5000;

type Deps = Pick<BoardData, "byStatus" | "setIssues" | "hiddenIdRef" | "recover">;

/**
 * Delete with undo. A delete hides the card at once and only calls the API after the undo window.
 * One pending delete at a time: a newer delete finalizes the previous one right away.
 */
export function useUndoDelete({ byStatus, setIssues, hiddenIdRef, recover }: Deps) {
  const pendingRef = useRef<{ issue: Issue; index: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);

  const commit = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    hiddenIdRef.current = null;
    setPendingTitle(null);
    api(`/api/issues/${pending.issue.id}`, { method: "DELETE" }).catch(() => {});
  }, [hiddenIdRef]);

  // If the board unmounts mid-undo-window, don't silently drop the delete the user asked for.
  useEffect(() => commit, [commit]);

  function handleDelete(issue: Issue) {
    commit();
    const index = byStatus[issue.status].findIndex((i) => i.id === issue.id);
    setIssues((prev) => prev.filter((i) => i.id !== issue.id));
    hiddenIdRef.current = issue.id;
    pendingRef.current = { issue, index: Math.max(0, index), timer: setTimeout(commit, UNDO_WINDOW_MS) };
    setPendingTitle(issue.title);
  }

  async function handleUndoDelete() {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRef.current = null;
    hiddenIdRef.current = null;
    setPendingTitle(null);
    // Put the card back where it was. Other cards may have been reindexed during the undo window,
    // so renumber the column and save that order; otherwise a reload would show a different place.
    const { issue, index } = pending;
    const column = byStatus[issue.status].map((i) => i.id);
    column.splice(Math.min(index, column.length), 0, issue.id);
    setIssues((prev) => [
      ...prev.map((i) => (i.status === issue.status && column.includes(i.id) ? { ...i, order: column.indexOf(i.id) } : i)),
      { ...issue, order: column.indexOf(issue.id) },
    ]);
    try {
      await api<Issue[]>(`/api/columns/${issue.status}/reorder`, { method: "PUT", body: JSON.stringify({ orderedIds: column }) });
    } catch {
      await recover("Couldn't save the restored order. The board was reloaded.");
    }
  }

  return { pendingTitle, handleDelete, handleUndoDelete };
}
