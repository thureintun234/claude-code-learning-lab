"use client";

import { forwardRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Issue, Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import Button from "./ui/Button";
import Select from "./ui/Select";

interface Handlers {
  onStatusChange: (id: string, status: Status) => void;
  onDelete: (issue: Issue) => void;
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

/** The "next step" for the primary action button. Done issues reopen into Todo. */
function nextAction(status: Status): { label: string; to: Status; reopen?: boolean } {
  const idx = STATUSES.findIndex((s) => s.key === status);
  if (status === "done") return { label: "Reopen", to: "todo", reopen: true };
  const next = STATUSES[idx + 1];
  return { label: next.label, to: next.key };
}

interface ViewProps extends Partial<Handlers> {
  issue: Issue;
  /** Rendered inside DragOverlay: purely visual, no controls. */
  overlay?: boolean;
  placeholder?: boolean;
  landed?: boolean;
}

/** Presentational card. Safe to render in DragOverlay because it never calls useSortable. */
export const IssueCardView = forwardRef<HTMLDivElement, ViewProps & React.HTMLAttributes<HTMLDivElement>>(
  function IssueCardView(
    { issue, overlay, placeholder, landed, onStatusChange, onDelete, className = "", ...rest },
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
          <span className="meta mono">
            {issueLabel(issue)} · {timeAgo(issue.createdAt)}
          </span>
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
        </div>
        <div className="title">{issue.title}</div>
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
  landed: boolean;
}

export default function IssueCard({ issue, landed, onStatusChange, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
  });

  return (
    <IssueCardView
      ref={setNodeRef}
      issue={issue}
      placeholder={isDragging}
      landed={landed}
      onStatusChange={onStatusChange}
      onDelete={onDelete}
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
