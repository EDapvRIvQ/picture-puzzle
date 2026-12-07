import { useEffect, useRef } from "react";

type ConfirmDialogProps = {
  title: string;
  body: string;
  stayLabel: string;
  leaveLabel: string;
  onStay: () => void;
  onLeave: () => void;
};

export function ConfirmDialog({ title, body, stayLabel, leaveLabel, onStay, onLeave }: ConfirmDialogProps) {
  const stayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    stayRef.current?.focus();
  }, []);

  return (
    <div className="confirm-layer" role="presentation" onClick={onStay}>
      <div
        className="confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p id="confirm-body">{body}</p>
        <div className="confirm-actions">
          <button ref={stayRef} type="button" className="action primary" onClick={onStay}>
            {stayLabel}
          </button>
          <button type="button" className="action" onClick={onLeave}>
            {leaveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
