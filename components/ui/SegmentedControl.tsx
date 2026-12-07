interface Option<T extends string> {
  key: T;
  label: string;
}

interface Props<T extends string> {
  /** Accessible name of the group. */
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** A darker track, for use on a raised surface. */
  tone?: "default" | "inset";
}

/** A row of toggle buttons where exactly one is on. Used for roles. */
export default function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = "default",
}: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`segmented segmented-${tone}`}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
