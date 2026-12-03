type BottomNavProps = {
  current: "home" | "puzzles" | "scores" | "other";
  onHome: () => void;
  onPuzzles: () => void;
  onScores: () => void;
};

export function BottomNav({ current, onHome, onPuzzles, onScores }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Pages">
      <button type="button" className={current === "home" ? "nav-button selected" : "nav-button"} aria-current={current === "home" ? "page" : undefined} onClick={onHome}>
        Home
      </button>
      <button
        type="button"
        className={current === "puzzles" ? "nav-button selected" : "nav-button"}
        aria-current={current === "puzzles" ? "page" : undefined}
        onClick={onPuzzles}
      >
        Puzzles
      </button>
      <button
        type="button"
        className={current === "scores" ? "nav-button selected" : "nav-button"}
        aria-current={current === "scores" ? "page" : undefined}
        onClick={onScores}
      >
        Scores
      </button>
    </nav>
  );
}
