"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { STATUSES, type Issue, type Member, type Status } from "@/lib/types";

/**
 * The board's server state: issues, members, loading and error, plus `recover` to reload after a
 * failed write. `hiddenIdRef` holds the id of a card in its undo window, which the server still
 * has, so a reload doesn't bring it back (see useUndoDelete).
 */
export function useBoardData() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hiddenIdRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [nextIssues, nextMembers] = await Promise.all([api<Issue[]>("/api/issues"), api<Member[]>("/api/members")]);
      const hidden = hiddenIdRef.current;
      setIssues(hidden ? nextIssues.filter((i) => i.id !== hidden) : nextIssues);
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

  /** Reload from the server, then show `message` unless the reload itself failed with its own. */
  const recover = useCallback(
    async (message: string) => {
      await load();
      setError((cur) => cur ?? message);
    },
    [load],
  );

  /** Issues grouped by status, each column sorted by `order`. */
  const byStatus = useMemo(() => {
    const map = Object.fromEntries(STATUSES.map((s) => [s.key, [] as Issue[]])) as Record<Status, Issue[]>;
    [...issues].sort((a, b) => a.order - b.order).forEach((i) => map[i.status].push(i));
    return map;
  }, [issues]);

  return { issues, setIssues, members, setMembers, loading, error, setError, recover, byStatus, hiddenIdRef };
}

export type BoardData = ReturnType<typeof useBoardData>;
