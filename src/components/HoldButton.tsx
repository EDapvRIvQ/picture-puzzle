import { useEffect, useRef } from "react";

type HoldButtonProps = {
  label: string;
  children: string;
  onTick: () => void;
  disabled?: boolean;
};

export function HoldButton({ label, children, onTick, disabled }: HoldButtonProps) {
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stop = () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    timeoutRef.current = null;
    intervalRef.current = null;
  };

  useEffect(() => stop, []);

  return (
    <button
      type="button"
      className="hold-button"
      disabled={disabled}
      aria-label={label}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        onTickRef.current();
        stop();
        timeoutRef.current = window.setTimeout(() => {
          intervalRef.current = window.setInterval(() => onTickRef.current(), 80);
        }, 340);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onClick={(event) => {
        if (event.detail === 0) onTickRef.current();
      }}
    >
      {children}
    </button>
  );
}
