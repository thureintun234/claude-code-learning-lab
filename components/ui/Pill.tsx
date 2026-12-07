import type { Status } from "@/lib/types";

interface Props extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "role"> {
  status: Status;
  selected?: boolean;
}

/** A selectable chip with a status-coloured dot. Use inside a role="radiogroup". */
export default function Pill({ status, selected = false, children, className = "", ...rest }: Props) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      data-status={status}
      className={`pill ${selected ? "selected" : ""} ${className}`.trim()}
      {...rest}
    >
      <i />
      {children}
    </button>
  );
}
