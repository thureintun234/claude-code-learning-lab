"use client";

import { forwardRef, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ago, exactTime, formatDue, isOverdue } from "@/lib/dates";
import type { Issue, Member, Priority, Status } from "@/lib/types";
import { MAX_TITLE, STATUSES } from "@/lib/types";
import AssigneePicker from "./AssigneePicker";
import PriorityPicker from "./PriorityPicker";
import Avatar from "./ui/Avatar";
import Button from "./ui/Button";
import Select from "./ui/Select";

interface Handlers {
  onStatusChange: (id: string, status: Status) => void;
  onDelete: (issue: Issue) => void;
  onAssign: (id: string, assigneeId: string | null) => void;
  onManageTeam: () => void;
  onUpdate: (id: string, patch: { priority?: Priority; dueDate?: string | null; title?: string }) => void;
}

/** Everything inside a card must not start a drag: stop both pointer and key events. */
const stop = {
  onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
  onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
};

function issueLabel(issue: Issue) {
  // `number` is missing on instances cached before the field existed (dev hot reload).
  return issue.number != null
    ? `ISS-${String(issue.number).padStart(3, "0")}`
    : `ISS-${issue.id.slice(0, 4).toUpperCase()}`;
}

function timeAgo(iso: string) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

/** "done 2h" for a finished issue, "updated 3h" once it has changed since creation. */
function stamp(issue: Issue) {
  if (issue.completedAt) return `done ${ago(issue.completedAt)}`;
  const changed = new Date(issue.updatedAt).getTime() - new Date(issue.createdAt).getTime() > 60_000;
  return changed ? `updated ${ago(issue.updatedAt)}` : "";
}

function timeTooltip(issue: Issue) {
  return [
    `Created ${exactTime(issue.createdAt)}`,
    `Updated ${exactTime(issue.updatedAt)}`,
    issue.completedAt && `Completed ${exactTime(issue.completedAt)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function DueDate({ issue, onChange }: { issue: Issue; onChange: (dueDate: string | null) => void }) {
  const overdue = isOverdue(issue.dueDate, issue.status === "done");
  return (
    <label className={`due ${overdue ? "overdue" : ""}`} title={overdue ? "Overdue" : "Due date"}>
      <span className="sr-only">{overdue ? "Due date, overdue" : "Due date"}</span>
      <input
        type="date"
        value={issue.dueDate ?? ""}
        {...stop}
        onChange={(e) => onChange(e.target.value || null)}
      />
    </label>
  );
}

/** The title with an Edit button. Enter or blur saves, Escape cancels, an empty or unchanged title is dropped. */
function EditableTitle({ issue, onSave }: { issue: Issue; onSave: (title: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(issue.title);

  function finish(save: boolean) {
    setEditing(false);
    const next = draft.trim();
    if (save && next && next !== issue.title) onSave(next);
    else setDraft(issue.title);
  }

  if (!editing) {
    return (
      <div className="title title-row">
        <span>{issue.title}</span>
        <Button
          variant="icon"
          size="sm"
          aria-label={`Edit title of ${issue.title}`}
          {...stop}
          onClick={() => {
            setDraft(issue.title);
            setEditing(true);
          }}
        >
          ✎
        </Button>
      </div>
    );
  }
  return (
    <input
      className="title-input"
      aria-label="Issue title"
      value={draft}
      maxLength={MAX_TITLE}
      autoFocus
      onChange={(e) => setDraft(e.target.value)}
      onPointerDown={stop.onPointerDown}
      onKeyDown={(e) => {
        e.stopPropagation(); // Space and Enter must not start a keyboard drag
        if (e.key === "Enter") finish(true);
        if (e.key === "Escape") finish(false);
      }}
      onBlur={() => finish(true)}
    />
  );
}

/** Read-only priority and due date for the drag overlay. */
function OverlayTags({ issue }: { issue: Issue }) {
  return (
    <div className="card-tags">
      <span className="priority-chip" data-priority={issue.priority}>
        <i aria-hidden />
        <span>{issue.priority[0].toUpperCase() + issue.priority.slice(1)}</span>
      </span>
      {issue.dueDate && <span className="due">{formatDue(issue.dueDate)}</span>}
    </div>
  );
}

/** Read-only assignee chip for the drag overlay: no controls. */
function OverlayAssignee({ issue, members }: { issue: Issue; members: Member[] }) {
  const m = members.find((x) => x.id === issue.assigneeId) ?? null;
  return (
    <span className="assignee assignee-chip">
      <Avatar member={m} size="xs" />
      <span className="assignee-name">{m ? m.name.trim().split(/\s+/)[0] : "Assign"}</span>
    </span>
  );
}

/** The "next step" for the primary action button. Done issues reopen into Todo. */
function nextAction(status: Status): { label: string; to: Status; reopen?: boolean } {
  const idx = STATUSES.findIndex((s) => s.key === status);
  if (status === "done") return { label: "Reopen", to: "todo", reopen: true };
  const next = STATUSES[idx + 1];
  return { label: next.label, to: next.key };
}

interface ViewProps extends Partial<Handlers> {
  issue: Issue;
  members?: Member[];
  /** Rendered inside DragOverlay: purely visual, no controls. */
  overlay?: boolean;
  placeholder?: boolean;
  landed?: boolean;
}

/** Presentational card. Safe to render in DragOverlay because it never calls useSortable. */
export const IssueCardView = forwardRef<HTMLDivElement, ViewProps & React.HTMLAttributes<HTMLDivElement>>(
  function IssueCardView(
    { issue, members = [], overlay, placeholder, landed, onStatusChange, onDelete, onAssign, onManageTeam, onUpdate, className = "", ...rest },
    ref,
  ) {
    const action = nextAction(issue.status);
    const classes = [
      "card",
      overlay && "overlay",
      placeholder && "placeholder",
      landed && "landed",
      issue.status === "done" && "is-done",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div ref={ref} data-status={issue.status} className={classes} {...rest}>
        <div className="card-top">
          <span className="meta mono" title={timeTooltip(issue)}>
            {issueLabel(issue)} · {timeAgo(issue.createdAt)}
            {stamp(issue) && ` · ${stamp(issue)}`}
          </span>
          <span className="card-top-end">
          {onAssign && onManageTeam ? (
            <AssigneePicker
              variant="chip"
              subject="issue"
              members={members}
              value={issue.assigneeId}
              onChange={(id) => onAssign(issue.id, id)}
              onManageTeam={onManageTeam}
              wrapperProps={stop}
            />
          ) : (
            overlay && <OverlayAssignee issue={issue} members={members} />
          )}
          {!overlay && onDelete && (
            <Button
              variant="danger-icon"
              size="sm"
              aria-label={`Delete ${issue.title}`}
              {...stop}
              onClick={() => onDelete(issue)}
            >
              ×
            </Button>
          )}
          </span>
        </div>
        {onUpdate && !overlay ? (
          <EditableTitle issue={issue} onSave={(title) => onUpdate(issue.id, { title })} />
        ) : (
          <div className="title">{issue.title}</div>
        )}
        {issue.description && <p className="description">{issue.description}</p>}
        {onUpdate ? (
          <div className="card-tags">
            <PriorityPicker value={issue.priority} onChange={(priority) => onUpdate(issue.id, { priority })} wrapperProps={stop} />
            <DueDate issue={issue} onChange={(dueDate) => onUpdate(issue.id, { dueDate })} />
          </div>
        ) : (
          overlay && <OverlayTags issue={issue} />
        )}
        {!overlay && onStatusChange && (
          <div className="card-actions">
            <Select
              label="Status"
              value={issue.status}
              {...stop}
              onChange={(e) => onStatusChange(issue.id, e.target.value as Status)}
            >
              {STATUSES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Button variant="outline" size="sm" {...stop} onClick={() => onStatusChange(issue.id, action.to)}>
              {action.reopen ? "↺ " : ""}
              {action.label}
              {action.reopen ? "" : " →"}
            </Button>
          </div>
        )}
      </div>
    );
  },
);

interface Props extends Handlers {
  issue: Issue;
  members: Member[];
  landed: boolean;
}

export default function IssueCard({ issue, members, landed, onStatusChange, onDelete, onAssign, onManageTeam, onUpdate }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
  });

  return (
    <IssueCardView
      ref={setNodeRef}
      issue={issue}
      members={members}
      placeholder={isDragging}
      landed={landed}
      onStatusChange={onStatusChange}
      onDelete={onDelete}
      onAssign={onAssign}
      onManageTeam={onManageTeam}
      onUpdate={onUpdate}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      // dnd-kit sets role="button", but the card contains real buttons and a select, and
      // interactive controls must not nest. "group" keeps the card focusable for keyboard drags.
      role="group"
      aria-label={issue.title}
      {...listeners}
    />
  );
}
