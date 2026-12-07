import type { Status } from "@/lib/types";

/** Small status glyph; colour comes from the surrounding `--c` custom property. */
export default function StatusIcon({ status, size = 18 }: { status: Status; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 20 20", "aria-hidden": true } as const;
  switch (status) {
    case "backlog":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7" strokeDasharray="2.6 2.6" />
        </svg>
      );
    case "todo":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7" />
        </svg>
      );
    case "in_progress":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 5a5 5 0 0 1 0 10z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "done":
      return (
        <svg {...common} fill="currentColor">
          <circle cx="10" cy="10" r="7" />
        </svg>
      );
  }
}
