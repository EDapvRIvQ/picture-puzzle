const PIECES = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"] as const;

export function PuzzleSky() {
  return (
    <div className="puzzle-sky" aria-hidden="true">
      {PIECES.map((piece) => (
        <span key={piece} className={`sky-piece ${piece}`} />
      ))}
    </div>
  );
}
