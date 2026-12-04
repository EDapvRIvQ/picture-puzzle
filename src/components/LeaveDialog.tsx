import { useEffect } from "react";

type LeaveDialogProps = {
  onStay: () => void;
  onLeave: () => void;
};

export function LeaveDialog({ onStay, onLeave }: LeaveDialogProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onStay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStay]);

  return (
    <div className="leave-dialog" onClick={onStay}>
      <div
        className="leave-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="leave-title">Leave this puzzle?</h2>
        <p>Your pieces stay on this computer. You can continue later.</p>
        <div className="leave-actions">
          <button type="button" className="action primary" autoFocus onClick={onStay}>
            Stay and play
          </button>
          <button type="button" className="action" onClick={onLeave}>
            Leave puzzle
          </button>
        </div>
      </div>
    </div>
  );
}
