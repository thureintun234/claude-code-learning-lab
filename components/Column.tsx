"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Issue, Member, Priority, Status } from "@/lib/types";
import IssueCard from "./IssueCard";
import Badge from "./ui/Badge";
import StatusIcon from "./ui/StatusIcon";

interface Props {
  status: Status;
  label: string;
  subtitle: string;
  issues: Issue[];
  /** The card being dragged is currently over this column. */
  isTarget: boolean;
  /** Any drag is in progress. */
  dragging: boolean;
  landedId: string | null;
  onStatusChange: (id: string, status: Status) => void;
  onDelete: (issue: Issue) => void;
  members: Member[];
  onAssign: (id: string, assigneeId: string | null) => void;
  onManageTeam: () => void;
  onUpdate: (id: string, patch: { priority?: Priority; dueDate?: string | null; title?: string }) => void;
  /** A filter is hiding cards, so an empty column may not be empty. */
  filtered?: boolean;
}

export default function Column({
  status,
  label,
  subtitle,
  issues,
  isTarget,
  dragging,
  landedId,
  onStatusChange,
  onDelete,
  members,
  onAssign,
  onManageTeam,
  onUpdate,
  filtered = false,
}: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const active = isTarget || isOver;

  return (
    <section
      ref={setNodeRef}
      data-status={status}
      className={`column ${active ? "target" : ""} ${dragging ? "dragging-any" : ""}`}
      aria-label={label}
    >
      <div className="column-head">
        <span className="icon-tile">
          <StatusIcon status={status} />
        </span>
        <h2>{label}</h2>
        <Badge status={status}>{issues.length}</Badge>
      </div>
      <p className="subtitle">{subtitle}</p>

      <SortableContext items={issues.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="stack">
          {issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              landed={landedId === issue.id}
              onStatusChange={onStatusChange}
              onDelete={onDelete}
              members={members}
              onAssign={onAssign}
              onManageTeam={onManageTeam}
              onUpdate={onUpdate}
            />
          ))}
        </div>
      </SortableContext>

      {issues.length === 0 && (
        <div className="empty-zone">
          <strong>{filtered ? "No matches" : "Queue is clear"}</strong>
          <span>{filtered ? "Clear the filters to see every card" : "Drag a card here"}</span>
        </div>
      )}
    </section>
  );
}
