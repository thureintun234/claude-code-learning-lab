import type { Issue, Status } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import SegmentedBar from "./ui/SegmentedBar";

export default function Header({ issues }: { issues: Issue[] }) {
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
