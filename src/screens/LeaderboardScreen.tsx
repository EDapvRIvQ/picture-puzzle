import { useEffect, useState } from "react";
import { BackupPanel } from "../components/BackupPanel";
import { BottomNav } from "../components/BottomNav";
import { GrownupGate } from "../components/GrownupGate";
import { PuzzleThumb } from "../components/PuzzleThumb";
import { difficultyLabel } from "../layouts";
import { listLibrary, type LibraryPuzzle } from "../library";
import type { Player } from "../players";
import { boardsFor, PRESET_COUNTS, type DifficultyBoard } from "../records";
import { formatClock, type ScoreEntry } from "../score";
import { clearScores, deleteScoresForPuzzle, listScores } from "../storage";
import type { PuzzleKind } from "../types";

type LeaderboardScreenProps = {
  puzzleId: string | null;
  players: Player[];
  onHome: () => void;
  onLibrary: () => void;
  onPlayersChanged: () => void;
};

export function LeaderboardScreen({ puzzleId, players, onHome, onLibrary, onPlayersChanged }: LeaderboardScreenProps) {
  const [puzzles, setPuzzles] = useState<LibraryPuzzle[]>([]);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(puzzleId);
  const [kind, setKind] = useState<PuzzleKind>("jigsaw");
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [gate, setGate] = useState<null | "puzzle" | "all">(null);

  const reload = () => {
    void Promise.all([listLibrary(), listScores()])
      .then(([nextPuzzles, nextScores]) => {
        setPuzzles(nextPuzzles);
        setScores(nextScores);
        setReady(true);
      })
      .catch(() => setError("The leaderboard could not be opened."));
  };

  useEffect(() => {
    reload();
  }, []);

  const selected = puzzles.find((puzzle) => puzzle.id === selectedId) ?? null;
  const puzzleScores = selected ? scores.filter((score) => score.puzzleId === selected.id) : [];
  const boards = boardsFor(puzzleScores, kind, players);
  const sections = sectionsFor(boards);

  return (
    <div className="shell with-nav">
      <div className="play-header">
        <button type="button" className="header-button" onClick={onHome}>
          Home
        </button>
        <h1 tabIndex={-1}>Leaderboard</h1>
      </div>
      <p className="lede">Best times and fewest moves. They stay on this phone.</p>
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      {!ready ? (
        <p className="status-line" role="status">
          Opening the leaderboard…
        </p>
      ) : selected ? (
        <section>
          <div className="play-header">
            <button type="button" className="header-button" onClick={() => setSelectedId(null)}>
              All puzzles
            </button>
            <h2>{selected.name}</h2>
          </div>
          <div className="choice-row" role="group" aria-label="Puzzle type">
            <button type="button" className={kind === "jigsaw" ? "choice selected" : "choice"} aria-pressed={kind === "jigsaw"} onClick={() => setKind("jigsaw")}>
              Jigsaw
            </button>
            <button type="button" className={kind === "sliding" ? "choice selected" : "choice"} aria-pressed={kind === "sliding"} onClick={() => setKind("sliding")}>
              Sliding
            </button>
          </div>
          {sections.map((section) => (
            <section key={section.pieceCount} className="board-section">
              <h3>
                {section.label}
                {section.pieceCount === 4 || section.pieceCount === 9 || section.pieceCount === 16 ? ` · ${section.pieceCount} pieces` : ""}
              </h3>
              {section.fastest.length === 0 ? (
                <p className="hint">No scores yet.</p>
              ) : (
                <>
                  <h4>Fastest time</h4>
                  <RankList label={`Fastest times for ${section.label}`} rows={section.fastest} field="time" />
                  <h4>Fewest moves</h4>
                  <RankList label={`Fewest moves for ${section.label}`} rows={section.fewestMoves} field="moves" />
                </>
              )}
            </section>
          ))}
          {gate === "puzzle" ? (
            <GrownupGate
              prompt="Ask a grown-up before this puzzle's scores are erased. The photo stays."
              confirmLabel="Reset these scores"
              onCancel={() => setGate(null)}
              onConfirm={() => {
                void deleteScoresForPuzzle(selected.id)
                  .then(() => {
                    setScores((current) => current.filter((score) => score.puzzleId !== selected.id));
                    setGate(null);
                  })
                  .catch(() => setError("The scores could not be reset."));
              }}
            />
          ) : puzzleScores.length > 0 ? (
            <button type="button" className="text-button" onClick={() => setGate("puzzle")}>
              Reset this puzzle's scores
            </button>
          ) : null}
        </section>
      ) : puzzles.length === 0 ? (
        <section className="continue-card">
          <h2>No saved puzzles yet</h2>
          <p>Save a puzzle first. Each saved puzzle has its own leaderboard.</p>
          <button type="button" className="action primary" onClick={onLibrary}>
            My puzzles
          </button>
        </section>
      ) : (
        <div className="score-list">
          {puzzles.map((puzzle) => (
            <button key={puzzle.id} type="button" className="puzzle-pick" onClick={() => setSelectedId(puzzle.id)}>
              <PuzzleThumb id={puzzle.id} />
              <span>{puzzle.name}</span>
            </button>
          ))}
        </div>
      )}
      {gate === "all" ? (
        <GrownupGate
          prompt="Ask a grown-up before every score on this phone is erased. Saved puzzles stay."
          confirmLabel="Reset all scores"
          onCancel={() => setGate(null)}
          onConfirm={() => {
            void clearScores()
              .then(() => {
                setScores([]);
                setGate(null);
              })
              .catch(() => setError("The scores could not be reset."));
          }}
        />
      ) : scores.length > 0 ? (
        <button type="button" className="text-button" onClick={() => setGate("all")}>
          Reset all scores
        </button>
      ) : null}
      <BackupPanel
        onDone={() => {
          reload();
          onPlayersChanged();
        }}
      />
      <BottomNav current="scores" onHome={onHome} onPuzzles={onLibrary} onScores={() => undefined} />
    </div>
  );
}

function sectionsFor(boards: DifficultyBoard[]): DifficultyBoard[] {
  const byCount = new Map(boards.map((board) => [board.pieceCount, board]));
  const presets = PRESET_COUNTS.map((count) => {
    return (
      byCount.get(count) ?? {
        pieceCount: count,
        label: difficultyLabel(count),
        fastest: [],
        fewestMoves: [],
      }
    );
  });
  const custom = boards.filter((board) => !PRESET_COUNTS.includes(board.pieceCount as (typeof PRESET_COUNTS)[number]));
  return [...presets, ...custom];
}

function RankList({
  label,
  rows,
  field,
}: {
  label: string;
  rows: DifficultyBoard["fastest"];
  field: "time" | "moves";
}) {
  return (
    <ol className="rank-list" aria-label={label}>
      {rows.map((row, index) => (
        <li key={`${row.playerId ?? row.name}-${row.savedAt}`} className="rank-row">
          <span className="rank-place">{index + 1}</span>
          <span className="rank-player">
            <span className="rank-emoji" aria-hidden="true">
              {row.emoji}
            </span>{" "}
            {row.name}
          </span>
          <span className="rank-value">
            {field === "time" ? formatClock(row.elapsedMs) : row.moves}
            {field === "moves" ? <span className="rank-unit"> moves</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
