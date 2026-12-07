"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  /** What the trigger button shows. */
  trigger: React.ReactNode;
  /** Accessible name and tooltip of the trigger. */
  triggerLabel: string;
  /** Tooltip, when it differs from the accessible name. */
  title?: string;
  align?: "start" | "end";
  /** Props for the popover width and look. */
  className?: string;
  /** Extra handlers for the wrapper, e.g. to stop a card drag from starting. */
  wrapperProps?: React.HTMLAttributes<HTMLDivElement>;
  /** The menu body. Call `close` after an item is picked. */
  children: (close: () => void) => React.ReactNode;
}

/** A button that opens a popover. Closes on Escape or a press outside, and returns focus to the button. */
export default function Menu({ trigger, triggerLabel, title, align = "start", className = "", wrapperProps, children }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    // Capture phase: a card stops key events from bubbling, so listen before it does.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc, true);
    };
  }, [open]);

  return (
    <div ref={root} className="menu" {...wrapperProps}>
      <button
        ref={button}
        type="button"
        className={`menu-trigger ${className}`.trim()}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={triggerLabel}
        title={title ?? triggerLabel}
        onClick={() => setOpen((o) => !o)}
      >
        {trigger}
      </button>
      {open && (
        <div className={`menu-pop menu-pop-${align}`} role="group" aria-label={triggerLabel}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
