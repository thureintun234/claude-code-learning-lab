"use client";

import { ROLE_LABEL, type Member } from "@/lib/types";
import Avatar from "./ui/Avatar";
import Menu from "./ui/Menu";

interface Props {
  members: Member[];
  /** Current assignee id, or null. The person may be a viewer who kept an old issue. */
  value: string | null;
  onChange: (id: string | null) => void;
  onManageTeam: () => void;
  /** chip: compact, on an issue card. field: larger, in the new-issue bar. */
  variant: "chip" | "field";
  /** Wording for the trigger's accessible name. */
  subject: "issue" | "new";
  wrapperProps?: React.HTMLAttributes<HTMLDivElement>;
}

/** Assign, reassign or unassign. Viewers are not offered, but a viewer who already holds the issue still shows. */
export default function AssigneePicker({ members, value, onChange, onManageTeam, variant, subject, wrapperProps }: Props) {
  const current = members.find((m) => m.id === value) ?? null;
  const first = current?.name.trim().split(/\s+/)[0];
  const label =
    subject === "new"
      ? current
        ? `New issues go to ${current.name}. Change assignee`
        : "Choose who gets the new issue"
      : current
        ? `Assigned to ${current.name}. Change assignee`
        : "Assign someone";
  const visible = first ?? (variant === "chip" ? "Assign" : "Assignee");
  // The accessible name must contain the visible text, so the tooltip wording follows it.
  const name = label.toLowerCase().includes(visible.toLowerCase()) ? label : `${visible}: ${label}`;
  const none = current === null;

  return (
    <Menu
      className={`assignee assignee-${variant} ${current ? "" : "is-empty"}`.trim()}
      align={variant === "chip" ? "end" : "start"}
      triggerLabel={name}
      title={label}
      wrapperProps={wrapperProps}
      trigger={
        <>
          <Avatar member={current} size={variant === "chip" ? "xs" : "sm"} />
          <span className="assignee-name">{visible}</span>
        </>
      }
    >
      {(close) => (
        <>
          {members
            .filter((m) => m.role !== "viewer")
            .map((m) => (
              <button
                key={m.id}
                type="button"
                className="menu-item"
                aria-current={m.id === value}
                onClick={() => {
                  onChange(m.id);
                  close();
                }}
              >
                <Avatar member={m} size="sm" />
                <span className="menu-item-name">{m.name}</span>
                <span className="menu-item-note mono">{ROLE_LABEL[m.role]}</span>
                <span aria-hidden className="menu-item-check">{m.id === value ? "✓" : ""}</span>
              </button>
            ))}
          <button
            type="button"
            className="menu-item"
            aria-current={none}
            onClick={() => {
              onChange(null);
              close();
            }}
          >
            <Avatar size="sm" />
            <span className="menu-item-name">Unassigned</span>
            <span className="menu-item-note" />
            <span aria-hidden className="menu-item-check">{none ? "✓" : ""}</span>
          </button>
          <button
            type="button"
            className="menu-link"
            onClick={() => {
              close();
              onManageTeam();
            }}
          >
            Manage team
          </button>
        </>
      )}
    </Menu>
  );
}
