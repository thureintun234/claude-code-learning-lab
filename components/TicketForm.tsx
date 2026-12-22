"use client";

import { useEffect, useRef, useState } from "react";
import { isOverdue } from "@/lib/dates";
import { DEFAULT_PRIORITY, MAX_DESCRIPTION, MAX_TITLE, PRIORITIES, STATUSES, type Member, type Priority, type Status } from "@/lib/types";
import AssigneePicker from "./AssigneePicker";
import Button from "./ui/Button";
import Pill from "./ui/Pill";
import SegmentedControl from "./ui/SegmentedControl";

export interface TicketInput {
  title: string;
  description: string;
  status: Status;
  assigneeId: string | null;
  priority: Priority;
  dueDate: string | null;
}

interface Props {
  members: Member[];
  /** Pre-selected column and assignee, taken from the quick-add bar. */
  initialStatus?: Status;
  initialAssigneeId?: string | null;
  onCreate: (ticket: TicketInput) => void;
  onCancel: () => void;
  onManageTeam: () => void;
}

/** The full "new ticket" form: title, description, column and assignee. */
export default function TicketForm({
  members,
  initialStatus = "backlog",
  initialAssigneeId = null,
  onCreate,
  onCancel,
  onManageTeam,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>(initialStatus);
  const [assigneeId, setAssigneeId] = useState<string | null>(initialAssigneeId);
  const [priority, setPriority] = useState<Priority>(DEFAULT_PRIORITY);
  const [dueDate, setDueDate] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const canCreate = title.trim().length > 0;
  // A viewer can't be given a new ticket.
  const assignee = members.some((m) => m.id === assigneeId && m.role !== "viewer") ? assigneeId : null;

  return (
    <form
      className="ticket"
      aria-label="New ticket"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canCreate) return;
        onCreate({ title: title.trim(), description: description.trim(), status, assigneeId: assignee, priority, dueDate: dueDate || null });
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <h2>New ticket</h2>
      <label htmlFor="ticket-title">Title</label>
      <input
        id="ticket-title"
        ref={titleRef}
        value={title}
        maxLength={MAX_TITLE}
        placeholder="What needs doing?"
        onChange={(e) => setTitle(e.target.value)}
      />
      <label htmlFor="ticket-description">Description</label>
      <textarea
        id="ticket-description"
        rows={4}
        maxLength={MAX_DESCRIPTION}
        value={description}
        placeholder="Add context, steps or links (optional)"
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="ticket-row">
        <div className="pills" role="radiogroup" aria-label="Column for the new ticket">
          {STATUSES.map((s) => (
            <Pill key={s.key} status={s.key} selected={status === s.key} onClick={() => setStatus(s.key)}>
              {s.label}
            </Pill>
          ))}
        </div>
        <AssigneePicker
          variant="field"
          subject="new"
          members={members}
          value={assignee}
          onChange={setAssigneeId}
          onManageTeam={onManageTeam}
        />
      </div>
      <div className="ticket-row">
        <SegmentedControl
          label="Priority"
          tone="inset"
          options={PRIORITIES}
          value={priority}
          onChange={setPriority}
        />
        <label htmlFor="ticket-due">Due date</label>
        <input id="ticket-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        {dueDate && (
          <Button variant="outline" size="sm" onClick={() => setDueDate("")}>
            Clear date
          </Button>
        )}
      </div>
      {isOverdue(dueDate || null, status === "done") && (
        <p className="ticket-warn" role="status">
          That date has passed, so the ticket will show as overdue.
        </p>
      )}
      <div className="ticket-actions">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!canCreate}>
          Create ticket
        </Button>
      </div>
    </form>
  );
}
