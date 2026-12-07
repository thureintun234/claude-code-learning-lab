"use client";

import type { Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import Button from "./ui/Button";
import Pill from "./ui/Pill";

interface Props {
  title: string;
  status: Status;
  onTitleChange: (value: string) => void;
  onStatusChange: (status: Status) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function Composer({ title, status, onTitleChange, onStatusChange, onSubmit }: Props) {
  const canSubmit = title.trim().length > 0;

  return (
    <form className="composer" onSubmit={onSubmit}>
      <span className="composer-icon" aria-hidden />
      <input
        aria-label="New issue title"
        placeholder="What needs doing?"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
      />
      <div className="pills" role="radiogroup" aria-label="Column for the new issue">
        {STATUSES.map((s) => (
          <Pill key={s.key} status={s.key} selected={status === s.key} onClick={() => onStatusChange(s.key)}>
            {s.label}
          </Pill>
        ))}
      </div>
      <Button type="submit" size="lg" disabled={!canSubmit}>
        Add issue <kbd aria-hidden>↵</kbd>
      </Button>
    </form>
  );
}
