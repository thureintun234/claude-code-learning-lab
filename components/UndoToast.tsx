"use client";

import Button from "./ui/Button";

export default function UndoToast({ title, onUndo }: { title: string | null; onUndo: () => void }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {title && (
        <div className="toast">
          <span>
            Deleted <b>{title}</b>
          </span>
          <Button size="sm" onClick={onUndo}>
            Undo
          </Button>
        </div>
      )}
    </div>
  );
}
