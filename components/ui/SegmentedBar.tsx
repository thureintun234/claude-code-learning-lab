import type { Status } from "@/lib/types";

export interface Segment {
  status: Status;
  value: number;
}

/** A proportional bar. Zero-value segments are skipped; no segments renders an empty track. */
export default function SegmentedBar({ segments, label }: { segments: Segment[]; label: string }) {
  return (
    <div className="seg-bar" role="img" aria-label={label}>
      {segments.map((s) =>
        s.value === 0 ? null : (
          <span key={s.status} data-status={s.status} style={{ flexGrow: s.value }} className="seg" />
        ),
      )}
    </div>
  );
}
