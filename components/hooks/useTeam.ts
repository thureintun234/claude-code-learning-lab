"use client";

import { api } from "@/lib/api";
import type { Member, Role } from "@/lib/types";
import type { BoardData } from "./useBoardData";

type Deps = Pick<BoardData, "setMembers" | "setIssues" | "setError" | "recover"> & {
  /** Called when a person is removed, so the composer can drop them as the default assignee. */
  onRemoved: (id: string) => void;
};

/** Team changes: add a person, change a role, remove a person (their issues become unassigned). */
export function useTeam({ setMembers, setIssues, setError, recover, onRemoved }: Deps) {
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
    onRemoved(id);
    try {
      await api(`/api/members/${id}?confirm=true`, { method: "DELETE" });
      setError(null);
    } catch {
      await recover("Couldn't remove the person. The team was reloaded.");
    }
  }

  return { handleAddMember, handleSetRole, handleRemoveMember };
}
