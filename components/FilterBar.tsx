"use client";

import { NO_FILTER, isFiltering, type IssueFilter } from "@/lib/filter";
import { PRIORITIES, type Member, type Priority } from "@/lib/types";
import Button from "./ui/Button";
import Select from "./ui/Select";

interface Props {
  filter: IssueFilter;
  onChange: (filter: IssueFilter) => void;
  members: Member[];
  /** Cards that match, and all cards, for the "3 of 12" summary. */
  shown: number;
  total: number;
}

/** Search box plus assignee and priority filters. Filtering only hides cards; it never changes data. */
export default function FilterBar({ filter, onChange, members, shown, total }: Props) {
  const active = isFiltering(filter);
  return (
    <div className="filter-bar" role="search" aria-label="Filter issues">
      <input
        type="search"
        aria-label="Search issues"
        placeholder="Search title, description or ISS-001"
        value={filter.query}
        onChange={(e) => onChange({ ...filter, query: e.target.value })}
      />
      <Select label="Filter by assignee" value={filter.assignee} onChange={(e) => onChange({ ...filter, assignee: e.target.value })}>
        <option value="all">Anyone</option>
        <option value="unassigned">Unassigned</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </Select>
      <Select
        label="Filter by priority"
        value={filter.priority}
        onChange={(e) => onChange({ ...filter, priority: e.target.value as Priority | "all" })}
      >
        <option value="all">Any priority</option>
        {PRIORITIES.map((p) => (
          <option key={p.key} value={p.key}>
            {p.label}
          </option>
        ))}
      </Select>
      <span className="filter-count" aria-live="polite">
        {active ? `${shown} of ${total} shown` : ""}
      </span>
      {active && (
        <Button variant="outline" size="sm" onClick={() => onChange(NO_FILTER)}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
