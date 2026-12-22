"use client";

import type { Member, Status } from "@/lib/types";
import { MAX_TITLE, STATUSES } from "@/lib/types";
import AssigneePicker from "./AssigneePicker";
import Button from "./ui/Button";
import Pill from "./ui/Pill";

interface Props {
  title: string;
  status: Status;
  onTitleChange: (value: string) => void;
  onStatusChange: (status: Status) => void;
  onSubmit: (e: React.FormEvent) => void;
  members: Member[];
  assigneeId: string | null;
  onAssigneeChange: (id: string | null) => void;
  onManageTeam: () => void;
  /** Opens the full ticket form. */
  onNewTicket: () => void;
}

export default function Composer({
  title,
  status,
  onTitleChange,
  onStatusChange,
  onSubmit,
  members,
  assigneeId,
  onAssigneeChange,
  onManageTeam,
  onNewTicket,
}: Props) {
  const canSubmit = title.trim().length > 0;

  return (
    <form className="composer" onSubmit={onSubmit}>
      <span className="composer-icon" aria-hidden />
      <input
        aria-label="New issue title"
        placeholder="What needs doing?"
        maxLength={MAX_TITLE}
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
      />
      <AssigneePicker
        variant="field"
        subject="new"
        members={members}
        value={members.some((m) => m.id === assigneeId && m.role !== "viewer") ? assigneeId : null}
        onChange={onAssigneeChange}
        onManageTeam={onManageTeam}
      />
      <div className="pills" role="radiogroup" aria-label="Column for the new issue">
        {STATUSES.map((s) => (
          <Pill key={s.key} status={s.key} selected={status === s.key} onClick={() => onStatusChange(s.key)}>
            {s.label}
          </Pill>
        ))}
      </div>
      <Button variant="outline" size="lg" onClick={onNewTicket}>
        New ticket
      </Button>
      <Button type="submit" size="lg" disabled={!canSubmit}>
        Add issue <kbd aria-hidden>↵</kbd>
      </Button>
    </form>
  );
}
