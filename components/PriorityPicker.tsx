"use client";

import { PRIORITIES, type Priority } from "@/lib/types";
import Menu from "./ui/Menu";

interface Props {
  value: Priority;
  onChange: (priority: Priority) => void;
  wrapperProps?: React.HTMLAttributes<HTMLDivElement>;
}

const labelOf = (p: Priority) => PRIORITIES.find((x) => x.key === p)!.label;

/** The priority chip on a card; opens a menu of the four levels. */
export default function PriorityPicker({ value, onChange, wrapperProps }: Props) {
  return (
    <Menu
      className="priority-chip"
      triggerLabel={`${labelOf(value)}. Priority ${labelOf(value).toLowerCase()}. Change priority`}
      title={`Priority: ${labelOf(value)}. Change priority`}
      wrapperProps={{ ...wrapperProps, "data-priority": value } as React.HTMLAttributes<HTMLDivElement>}
      trigger={
        <>
          <i aria-hidden />
          <span>{labelOf(value)}</span>
        </>
      }
    >
      {(close) =>
        PRIORITIES.map((p) => (
          <button
            key={p.key}
            type="button"
            className="menu-item"
            data-priority={p.key}
            aria-current={p.key === value}
            onClick={() => {
              onChange(p.key);
              close();
            }}
          >
            <i aria-hidden className="priority-dot" />
            <span className="menu-item-name">{p.label}</span>
            <span aria-hidden className="menu-item-check">{p.key === value ? "✓" : ""}</span>
          </button>
        ))
      }
    </Menu>
  );
}
