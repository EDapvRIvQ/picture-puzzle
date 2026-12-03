import { CONFETTI } from "../celebration";

export function WinParty() {
  return (
    <div className="win-party" aria-hidden="true">
      {CONFETTI.map((bit) => (
        <span
          key={bit.id}
          className="confetti"
          style={{ left: bit.left, animationDelay: bit.delay, background: bit.color }}
        />
      ))}
    </div>
  );
}
