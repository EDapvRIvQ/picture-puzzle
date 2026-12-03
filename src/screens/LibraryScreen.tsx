import { useEffect, useState } from "react";
import { BackupPanel } from "../components/BackupPanel";
import { BottomNav } from "../components/BottomNav";
import { GrownupGate } from "../components/GrownupGate";
import { PuzzleThumb } from "../components/PuzzleThumb";
import { deleteLibraryPuzzle, listLibrary, openLibraryPuzzle, renameLibraryPuzzle, type LibraryPuzzle, type OpenedPuzzle } from "../library";
import { deleteScoresForPuzzle } from "../storage";

type LibraryScreenProps = {
  onHome: () => void;
  onLeaderboard: (puzzleId: string | null) => void;
  onOpen: (opened: OpenedPuzzle) => void;
  onPlayersChanged: () => void;
};

export function LibraryScreen({ onHome, onLeaderboard, onOpen, onPlayersChanged }: LibraryScreenProps) {
  const [puzzles, setPuzzles] = useState<LibraryPuzzle[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LibraryPuzzle | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const refresh = () => {
    void listLibrary()
      .then((next) => {
        setPuzzles(next);
        setReady(true);
      })
      .catch(() => setError("My puzzles could not be opened."));
  };

  useEffect(() => {
    refresh();
  }, []);

  const play = (puzzle: LibraryPuzzle) => {
    setBusy("Opening your puzzle…");
    setError(null);
    void openLibraryPuzzle(puzzle.id)
      .then((opened) => {
        if (!opened) {
          setError("That puzzle could not be opened.");
          return;
        }
        onOpen(opened);
      })
      .catch(() => setError("That puzzle could not be opened."))
      .finally(() => setBusy(null));
  };

  return (
    <div className="shell with-nav">
      <div className="play-header">
        <button type="button" className="header-button" onClick={onHome}>
          Home
        </button>
        <h1 tabIndex={-1}>My puzzles</h1>
      </div>
      <p className="lede">Your pictures stay on this phone. Tap one to play.</p>
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      {busy ? (
        <p className="status-line" role="status">
          {busy}
        </p>
      ) : null}
      {!ready ? (
        <p className="status-line" role="status">
          Opening your puzzles…
        </p>
      ) : puzzles.length === 0 ? (
        <p className="status-line">No saved puzzles yet. From Home, open a photo, then tap Save in My puzzles.</p>
      ) : (
        <div className="library-grid">
          {puzzles.map((puzzle) => (
            <article key={puzzle.id} className="library-card">
              <button type="button" className="library-open" aria-label={`Play ${puzzle.name}`} onClick={() => play(puzzle)}>
                <PuzzleThumb id={puzzle.id} />
                <span className="library-name">{puzzle.name}</span>
              </button>
              <div className="library-actions">
                <button type="button" className="header-button" onClick={() => onLeaderboard(puzzle.id)}>
                  Scores
                </button>
                <button
                  type="button"
                  className="header-button"
                  onClick={() => {
                    setRenameId(puzzle.id);
                    setRenameValue(puzzle.name);
                    setPendingDelete(null);
                  }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  className="header-button"
                  onClick={() => {
                    setPendingDelete(puzzle);
                    setRenameId(null);
                  }}
                >
                  Delete
                </button>
              </div>
              {renameId === puzzle.id ? (
                <form
                  className="save-puzzle"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void renameLibraryPuzzle(puzzle.id, renameValue)
                      .then((next) => {
                        if (!next) {
                          setError("That puzzle could not be renamed.");
                          return;
                        }
                        setPuzzles((current) => current.map((item) => (item.id === next.id ? next : item)));
                        setRenameId(null);
                      })
                      .catch(() => setError("That puzzle could not be renamed."));
                  }}
                >
                  <label className="name-field">
                    New name
                    <input
                      value={renameValue}
                      maxLength={24}
                      autoComplete="off"
                      aria-label={`New name for ${puzzle.name}`}
                      onChange={(event) => setRenameValue(event.target.value)}
                    />
                  </label>
                  <button type="submit" className="action">
                    Save name
                  </button>
                </form>
              ) : null}
              {pendingDelete?.id === puzzle.id ? (
                <GrownupGate
                  prompt="Ask a grown-up before this puzzle is deleted. The photo and its scores are removed from this phone."
                  confirmLabel="Delete puzzle"
                  onCancel={() => setPendingDelete(null)}
                  onConfirm={() => {
                    void deleteScoresForPuzzle(puzzle.id)
                      .then(() => deleteLibraryPuzzle(puzzle.id))
                      .then(() => {
                        setPuzzles((current) => current.filter((item) => item.id !== puzzle.id));
                        setPendingDelete(null);
                      })
                      .catch(() => setError("That puzzle could not be deleted."));
                  }}
                />
              ) : null}
            </article>
          ))}
        </div>
      )}
      <BackupPanel
        onDone={() => {
          refresh();
          onPlayersChanged();
        }}
      />
      <BottomNav current="puzzles" onHome={onHome} onPuzzles={() => undefined} onScores={() => onLeaderboard(null)} />
    </div>
  );
}
