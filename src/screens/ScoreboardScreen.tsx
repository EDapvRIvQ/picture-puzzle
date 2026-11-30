import { useEffect, useState } from "react";
import { formatClock, totalsByName, type PlayerTotal, type ScoreEntry } from "../score";
import { clearScores, listScores } from "../storage";

type ScoreboardScreenProps = {
  onBack: () => void;
};

export function ScoreboardScreen({ onBack }: ScoreboardScreenProps) {
  const [rows, setRows] = useState<ScoreEntry[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const totals = totalsByName(rows);

  useEffect(() => {
    void listScores()
      .then(setRows)
      .catch(() => setError("The scoreboard could not be opened."));
  }, []);

  const onClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    void clearScores()
      .then(() => {
        setRows([]);
        setConfirmClear(false);
      })
      .catch(() => setError("The scoreboard could not be cleared."));
  };

  return (
    <div className="shell">
      <header className="hero">
        <button type="button" className="header-button" onClick={onBack}>
          Back
        </button>
        <h1 tabIndex={-1}>Scoreboard</h1>
        <p className="lede">Stars and points stay on this computer, under the name you type.</p>
      </header>
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      {totals.length === 0 ? (
        <p className="status-line">Finish a puzzle and type a name to earn a star and points.</p>
      ) : (
        <ol className="score-list">
          {totals.map((total, index) => (
            <li key={total.name.toLocaleLowerCase()} className="score-row">
              <span>
                {index + 1}. {total.name}
              </span>
              <PlayerScore total={total} />
            </li>
          ))}
        </ol>
      )}
      {rows.length > 0 ? (
        <section className="recent-scores">
          <h2>Recent puzzles</h2>
          <ul className="score-list">
            {rows.slice(0, 8).map((row) => (
              <li key={row.id} className="score-row">
                <span>
                  {row.name} · {row.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · {row.pieceCount} pieces
                </span>
                <span>
                  ★ {row.score.toLocaleString()} points · {formatClock(row.elapsedMs)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {rows.length > 0 ? (
        <button type="button" className="text-button" onClick={onClear}>
          {confirmClear ? "Yes, clear the scoreboard" : "Clear scoreboard"}
        </button>
      ) : null}
    </div>
  );
}

function PlayerScore({ total }: { total: PlayerTotal }) {
  const stars = total.stars === 1 ? "1 star" : `${total.stars} stars`;
  return (
    <span>
      ★ {stars} · {total.points.toLocaleString()} points
    </span>
  );
}
