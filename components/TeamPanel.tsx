"use client";

import { useEffect, useRef, useState } from "react";
import { ASSIGNABLE_ROLES, MAX_NAME, type Issue, type Member, type Role } from "@/lib/types";
import Avatar from "./ui/Avatar";
import Button from "./ui/Button";
import SegmentedControl from "./ui/SegmentedControl";

type NewRole = Exclude<Role, "owner">;

interface Props {
  members: Member[];
  issues: Issue[];
  onClose: () => void;
  onAdd: (name: string, role: NewRole) => void;
  onSetRole: (id: string, role: NewRole) => void;
  /** Called once the person has confirmed, or immediately when the member holds no issues. */
  onRemove: (id: string) => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function TeamPanel({ members, issues, onClose, onAdd, onSetRole, onRemove }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState<NewRole>("member");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);

  return (
    <section ref={ref} className="team" aria-label="Team">
      <div className="team-head">
        <div>
          <h2>Team</h2>
          <p>Admins manage people, members work issues, viewers can look but can&apos;t be assigned.</p>
        </div>
        <Button variant="outline" onClick={onClose}>
          Done
        </Button>
      </div>

      <ul className="team-list">
        {members.map((m) => {
          const mine = issues.filter((i) => i.assigneeId === m.id);
          const n = mine.length;
          const flying = mine.filter((i) => i.status === "in_progress").length;
          const work = n ? plural(n, "issue", "issues") + (flying ? ` · ${flying} in flight` : "") : "Nothing assigned";
          const load =
            m.role === "viewer" ? (n ? `View only · ${plural(n, "issue", "issues")} still assigned` : "View only") : work;
          const isOwner = m.role === "owner";
          const asking = confirming === m.id;
          return (
            <li key={m.id} className="team-row">
              <Avatar member={m} size="lg" />
              <div className="team-who">
                <span className="team-name">{m.name}</span>
                <span className="team-load mono">{load}</span>
              </div>
              {isOwner ? (
                <span className="role-chip mono" title="The owner can't be removed">
                  Owner
                </span>
              ) : (
                <>
                  <SegmentedControl
                    label={`Role for ${m.name}`}
                    tone="inset"
                    options={ASSIGNABLE_ROLES}
                    value={m.role as NewRole}
                    onChange={(r) => onSetRole(m.id, r)}
                  />
                  {asking ? (
                    <>
                      <span className="team-warn">Unassigns {plural(n, "issue", "issues")}</span>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setConfirming(null);
                          onRemove(m.id);
                        }}
                      >
                        Remove anyway
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setConfirming(null)}>
                        Keep
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="ghost-danger"
                      size="sm"
                      aria-label={`Remove ${m.name} from the team`}
                      onClick={() => (n ? setConfirming(m.id) : onRemove(m.id))}
                    >
                      Remove
                    </Button>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>

      <form
        className="team-add"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          onAdd(trimmed, role);
          setName("");
        }}
      >
        <label htmlFor="new-member-name">Add person</label>
        <input
          id="new-member-name"
          value={name}
          maxLength={MAX_NAME}
          placeholder="Full name"
          onChange={(e) => setName(e.target.value)}
        />
        <SegmentedControl label="Role for the new person" options={ASSIGNABLE_ROLES} value={role} onChange={setRole} />
        <Button type="submit" disabled={!name.trim()}>
          Add to team
        </Button>
      </form>
    </section>
  );
}
