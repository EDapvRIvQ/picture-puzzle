import type { CSSProperties } from "react";
import type { CelebrationVisual } from "../sound";

const CONFETTI = [
  { left: "4%", delay: "0s", color: "#ef7d32", drift: "-18px" },
  { left: "12%", delay: "0.04s", color: "#ff7eb6", drift: "14px" },
  { left: "20%", delay: "0.08s", color: "#5cc8ff", drift: "-10px" },
  { left: "28%", delay: "0.02s", color: "#f2c14e", drift: "20px" },
  { left: "36%", delay: "0.1s", color: "#6ee7a8", drift: "-16px" },
  { left: "44%", delay: "0.06s", color: "#ef7d32", drift: "12px" },
  { left: "52%", delay: "0s", color: "#ff7eb6", drift: "-8px" },
  { left: "60%", delay: "0.12s", color: "#5cc8ff", drift: "18px" },
  { left: "68%", delay: "0.03s", color: "#f2c14e", drift: "-14px" },
  { left: "76%", delay: "0.09s", color: "#6ee7a8", drift: "10px" },
  { left: "84%", delay: "0.05s", color: "#ef7d32", drift: "-20px" },
  { left: "92%", delay: "0.07s", color: "#5cc8ff", drift: "8px" },
] as const;

type CelebrationMode = CelebrationVisual | "off";

export function Celebration({ mode }: { mode: CelebrationMode }) {
  if (mode === "off") return null;
  if (mode === "still") {
    return (
      <p className="celebration-still" aria-hidden="true">
        ★ ★ ★
      </p>
    );
  }
  if (mode === "confetti") {
    return (
      <div className="confetti" aria-hidden="true">
        {CONFETTI.map((bit) => (
          <span
            key={`${bit.left}-${bit.color}`}
            className="confetti-bit"
            style={
              {
                left: bit.left,
                background: bit.color,
                animationDelay: bit.delay,
                "--drift": bit.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }
  const unexpected: never = mode;
  throw new Error(`Unknown celebration ${String(unexpected)}`);
}
