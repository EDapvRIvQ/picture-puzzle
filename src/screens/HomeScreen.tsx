import { useEffect, useState } from "react";
import { canPickDirectory } from "../photos";
import { totalsByName, type PlayerTotal } from "../score";
import { listScores, type SavedGame } from "../storage";

type HomeScreenProps = {
  saved: SavedGame | null;
  playerName: string;
  onPlayerName: (name: string) => void;
  busy: string | null;
  error: string | null;
  onCamera: () => void;
  onFolderFiles: (files: File[]) => void;
  onPhoto: (file: File) => void;
  onSample: () => void;
  onContinue: () => void;
  onForget: () => void;
  onScoreboard: () => void;
};

export function HomeScreen({
  saved,
  playerName,
  onPlayerName,
  busy,
  error,
  onCamera,
  onFolderFiles,
  onPhoto,
  onSample,
  onContinue,
  onForget,
  onScoreboard,
}: HomeScreenProps) {
  const folderSupported = canPickDirectory();
  const [folderInput, setFolderInput] = useState<HTMLInputElement | null>(null);
  const [totals, setTotals] = useState<PlayerTotal[]>([]);
  const mine = totals.find((total) => total.name.toLocaleLowerCase() === playerName.trim().toLocaleLowerCase());

  useEffect(() => {
    void listScores()
      .then((rows) => setTotals(totalsByName(rows)))
      .catch(() => setTotals([]));
  }, []);

  useEffect(() => {
    if (!folderInput) return;
    folderInput.setAttribute("webkitdirectory", "");
    folderInput.setAttribute("directory", "");
  }, [folderInput]);

  return (
    <div className="shell">
      <header className="hero home-hero">
        <p className="eyebrow">For kids</p>
        <h1 tabIndex={-1}>Picture puzzle</h1>
        <p className="lede">Pick a photo from a camera card and turn it into a puzzle.</p>
      </header>
      <section className="continue-card home-name">
        <label className="name-field">
          Your name
          <input
            value={playerName}
            maxLength={24}
            autoComplete="nickname"
            aria-label="Your name"
            onChange={(event) => onPlayerName(event.target.value.slice(0, 24))}
          />
        </label>
        <p>{mine ? <PlayerLine total={mine} /> : "Finish a puzzle to earn a star and points."}</p>
        <button type="button" className="action" onClick={onScoreboard}>
          Scoreboard
        </button>
      </section>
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
      {saved ? (
        <section className="continue-card">
          <h2>Continue your puzzle</h2>
          <p>
            {saved.playerName ? `${saved.playerName} · ` : ""}
            {saved.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · {saved.cols * saved.rows} pieces
            {saved.won ? " · finished" : " · in progress"}
          </p>
          <div className="win-actions">
            <button type="button" className="action primary" onClick={onContinue}>
              Continue
            </button>
            <button type="button" className="text-button" onClick={onForget}>
              Remove saved puzzle
            </button>
          </div>
        </section>
      ) : null}
      <div className="action-grid">
        <button
          type="button"
          className="action primary"
          onClick={() => {
            if (folderSupported) {
              onCamera();
              return;
            }
            folderInput?.click();
          }}
        >
          Camera card
        </button>
        <label className="action">
          One photo
          <input
            className="file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onPhoto(file);
            }}
          />
        </label>
        <button type="button" className="action secondary" onClick={onSample}>
          Try a sample picture
        </button>
      </div>
      {folderSupported ? null : (
        <p className="hint">This browser opens a camera card as a folder. Choose the card, or the DCIM folder inside it.</p>
      )}
      <input
        ref={setFolderInput}
        className="file-input"
        type="file"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const files = event.target.files ? Array.from(event.target.files) : [];
          event.target.value = "";
          if (files.length > 0) onFolderFiles(files);
        }}
      />
      <details className="grownups">
        <summary>For grown-ups</summary>
        <p>
          Photos stay on this computer and are not uploaded. The camera card is only read, never changed. Save progress
          keeps the puzzle, the name, the clock, and the moves so it can be continued. Stars and points for each name
          stay in this browser after the page is closed. Save picture downloads a picture of the pieces, and Print
          sends that picture to a printer.
        </p>
      </details>
    </div>
  );
}

function PlayerLine({ total }: { total: PlayerTotal }) {
  const stars = total.stars === 1 ? "1 star" : `${total.stars} stars`;
  return (
    <>
      {total.name} has {stars} and {total.points.toLocaleString()} points.
    </>
  );
}
