import { useEffect, useState } from "react";
import { funPlayerByName } from "../funNames";
import { presetByName } from "../players";
import { bestRecords, formatClock, totalsByName, type BestRecord, type PlayerTotal, type ScoreEntry } from "../score";
import { clearScores, listScores } from "../storage";

type ScoreboardScreenProps = {
  onBack: () => void;
  backLabel?: string;
};

export function ScoreboardScreen({ onBack, backLabel = "Back" }: ScoreboardScreenProps) {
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
          {backLabel}
        </button>
        <h1 tabIndex={-1}>Scoreboard</h1>
        <p className="lede">Stars, points, best times, and fewest moves stay on this computer.</p>
      </header>
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      {totals.length === 0 ? (
        <p className="status-line">Finish a puzzle as an animal friend to earn a star and points.</p>
      ) : (
        <ol className="score-list">
          {totals.map((total, index) => (
            <li key={total.name.toLocaleLowerCase()} className="score-row">
              <span>
                {index + 1}. <PlayerLabel name={total.name} />
              </span>
              <PlayerScore total={total} />
            </li>
          ))}
        </ol>
      )}
      {rows.length > 0 ? <RecordList title="Best times" records={bestRecords(rows)} mode="time" /> : null}
      {rows.length > 0 ? <RecordList title="Fewest moves" records={bestRecords(rows)} mode="moves" /> : null}
      {rows.length > 0 ? (
        <section className="recent-scores">
          <h2>Recent puzzles</h2>
          <ul className="score-list">
            {rows.slice(0, 8).map((row) => (
              <li key={row.id} className="score-row">
                <span>
                  <PlayerLabel name={row.name} /> · {row.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · {row.pieceCount} pieces
                </span>
                <span>
                  ★ {row.score.toLocaleString()} points · {formatClock(row.elapsedMs)} · {row.moves}{" "}
                  {row.moves === 1 ? "move" : "moves"}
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

function PlayerLabel({ name }: { name: string }) {
  const animal = presetByName(name);
  if (animal) {
    return (
      <>
        <span className="score-avatar" aria-hidden="true">
          {animal.emoji}
        </span>{" "}
        {animal.name}
      </>
    );
  }
  const fun = funPlayerByName(name);
  if (!fun) return name;
  return (
    <>
      <span className="score-avatar" aria-hidden="true">
        {fun.picture}
      </span>{" "}
      {fun.name}
    </>
  );
}

function puzzleLabel(record: BestRecord): string {
  return `${record.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · ${record.pieceCount} pieces`;
}

function RecordList({ title, records, mode }: { title: string; records: BestRecord[]; mode: "time" | "moves" }) {
  const ordered = [...records].sort((a, b) =>
    mode === "time" ? a.bestElapsedMs - b.bestElapsedMs : a.bestMoves - b.bestMoves,
  );
  return (
    <section className="recent-scores">
      <h2>{title}</h2>
      <ul className="score-list">
        {ordered.map((record) => (
          <li key={`${mode}-${record.id}`} className="score-row">
            <span>{puzzleLabel(record)}</span>
            <span>
              {mode === "time" ? (
                <>
                  {formatClock(record.bestElapsedMs)} · <PlayerLabel name={record.bestElapsedName} />
                </>
              ) : (
                <>
                  {record.bestMoves} {record.bestMoves === 1 ? "move" : "moves"} · <PlayerLabel name={record.bestMovesName} />
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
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
