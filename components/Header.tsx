import type { Issue, Member, Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import Avatar from "./ui/Avatar";
import Button from "./ui/Button";
import SegmentedBar from "./ui/SegmentedBar";

interface Props {
  issues: Issue[];
  members: Member[];
  teamOpen: boolean;
  onToggleTeam: () => void;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Header({ issues, members, teamOpen, onToggleTeam }: Props) {
  const open = issues.filter((i) => i.status !== "done");
  const loose = open.filter((i) => !members.some((m) => m.id === i.assigneeId)).length;
  const teamSummary =
    plural(members.length, "person", "people") +
    (open.length ? (loose ? ` · ${plural(loose, "open issue", "open issues")} unassigned` : " · every open issue is assigned") : "");

  const counts: Record<Status, number> = { backlog: 0, todo: 0, in_progress: 0, done: 0 };
  issues.forEach((i) => counts[i.status]++);
  const total = issues.length;
  const shipped = Math.round(total === 0 ? 0 : (counts.done / total) * 100);

  return (
    <header className="header">
      <div>
        <div className="crumb">WORKSPACE / BOARD</div>
        <h1>Issues</h1>
        <p className="summary">
          {total - counts.done} open · {counts.done} shipped
        </p>
        <div className="team-bar">
          <div className="avatar-stack" aria-hidden>
            {members.slice(0, 6).map((m) => (
              <Avatar key={m.id} member={m} size="md" />
            ))}
          </div>
          <Button variant="outline" aria-expanded={teamOpen} onClick={onToggleTeam}>
            Manage team
          </Button>
          <span className="team-summary">{teamSummary}</span>
        </div>
      </div>

      <section className="flow" aria-label="Flow">
        <div className="flow-head">
          <span>Flow</span>
          <span className="mono">{shipped}% shipped</span>
        </div>
        <SegmentedBar
          label={`${shipped}% of issues shipped`}
          segments={STATUSES.map((s) => ({ status: s.key, value: counts[s.key] }))}
        />
        <ul className="flow-legend">
          {STATUSES.map((s) => (
            <li key={s.key} data-status={s.key}>
              <i />
              {s.label} <b className="mono">{counts[s.key]}</b>
            </li>
          ))}
        </ul>
      </section>
    </header>
  );
}
