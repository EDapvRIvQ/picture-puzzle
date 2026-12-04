import { useEffect, useMemo, useRef, useState } from "react";

type GrownupGateProps = {
  prompt: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function GrownupGate({ prompt, confirmLabel, onConfirm, onCancel }: GrownupGateProps) {
  const question = useMemo(() => {
    const left = 5 + Math.floor(Math.random() * 5);
    const right = 5 + Math.floor(Math.random() * 5);
    return { left, right, sum: left + right };
  }, []);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form
      className="grownup-gate"
      role="dialog"
      aria-label="Grown-up check"
      onSubmit={(event) => {
        event.preventDefault();
        if (Number(answer) !== question.sum) {
          setWrong(true);
          return;
        }
        onConfirm();
      }}
    >
      <p>{prompt}</p>
      <label className="name-field">
        What is {question.left} + {question.right}?
        <input
          ref={inputRef}
          value={answer}
          inputMode="numeric"
          autoComplete="off"
          aria-label={`What is ${question.left} plus ${question.right}?`}
          onChange={(event) => {
            setWrong(false);
            setAnswer(event.target.value.replace(/[^\d]/g, "").slice(0, 2));
          }}
        />
      </label>
      {wrong ? (
        <p className="error-banner" role="alert">
          That answer is not right. Ask a grown-up.
        </p>
      ) : null}
      <div className="win-actions">
        <button type="submit" className="action primary">
          {confirmLabel}
        </button>
        <button type="button" className="action" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
