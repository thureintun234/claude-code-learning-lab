import type { Status } from "@/lib/types";

/** A small status-tinted count, as in a column header. */
export default function Badge({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <span data-status={status} className="badge mono">
      {children}
    </span>
  );
}
