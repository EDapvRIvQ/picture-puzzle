import { useEffect, useMemo, useState } from "react";
import { PlayerSwitcher } from "../components/PlayerSwitcher";
import { ThemePicker } from "../components/ThemePicker";
import { funPlayerByName } from "../funNames";
import { starsForPlayer, formatClock, totalsByName, type PlayerTotal, type ScoreEntry } from "../score";
import type { Player } from "../players";
import type { ThemeId } from "../themes";
import { canPickDirectory } from "../photos";
import { STARTER_GROUPS, STARTERS, starterPreviewUrl, type Starter } from "../starters";
import { listScores, type LibraryPuzzle, type SavedGame, type SavedPicture } from "../storage";

type HomeScreenProps = {
  saved: SavedGame | null;
  pictures: SavedPicture[];
  puzzles: LibraryPuzzle[];
  playerName: string;
  players: Player[];
  activePlayerId: string | null;
  onSelectPlayer: (id: string) => void;
  onAddPlayer: (presetId: string) => void;
  busy: string | null;
  error: string | null;
  notice: string | null;
  onCamera: () => void;
  onFolderFiles: (files: File[]) => void;
  onPhoto: (file: File) => void;
  onSample: () => void;
  onStarter: (id: string) => void;
  onContinue: () => void;
  onForget: () => void;
  onOpenPicture: (picture: SavedPicture) => void;
  onOpenPuzzle: (puzzle: LibraryPuzzle) => void;
  onDeletePicture: (id: string) => void;
  onScoreboard: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  themeId: ThemeId;
  onTheme: (id: ThemeId) => void;
};

export function HomeScreen({
  saved,
  pictures,
  puzzles,
  playerName,
  players,
  activePlayerId,
  onSelectPlayer,
  onAddPlayer,
  busy,
  error,
  notice,
  onCamera,
  onFolderFiles,
  onPhoto,
  onSample,
  onStarter,
  onContinue,
  onForget,
  onOpenPicture,
  onOpenPuzzle,
  onDeletePicture,
  onScoreboard,
  onExport,
  onImport,
  themeId,
  onTheme,
}: HomeScreenProps) {
  const folderSupported = canPickDirectory();
  const [folderInput, setFolderInput] = useState<HTMLInputElement | null>(null);
  const [totals, setTotals] = useState<PlayerTotal[]>([]);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [confirmForget, setConfirmForget] = useState(false);
  const active = players.find((player) => player.id === activePlayerId) ?? null;
  const mineStars = active ? starsForPlayer(scores, active) : null;
  const mine = totals.find((total) => total.name.toLocaleLowerCase() === playerName.trim().toLocaleLowerCase());
  const visibleSaved =
    saved && (!playerName.trim() || !saved.playerName || saved.playerName.toLocaleLowerCase() === playerName.trim().toLocaleLowerCase())
      ? saved
      : null;
  const otherPuzzles = puzzles.filter((puzzle) => {
    if (puzzle.id === visibleSaved?.puzzleId) return false;
    if (!playerName.trim()) return true;
    return !puzzle.playerName || puzzle.playerName.toLocaleLowerCase() === playerName.trim().toLocaleLowerCase();
  });

  useEffect(() => {
    void listScores()
      .then((rows) => {
        setTotals(totalsByName(rows));
        setScores(rows);
      })
      .catch(() => {
        setTotals([]);
        setScores([]);
      });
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
      <ThemePicker themeId={themeId} onTheme={onTheme} />
      <section className="continue-card home-name">
        <PlayerSwitcher players={players} activeId={activePlayerId} onSelect={onSelectPlayer} onAdd={onAddPlayer} />
        <p>
          {mineStars
            ? `${active?.emoji ?? ""} ${active?.nickname ?? playerName} has ${mineStars.stars === 1 ? "1 star" : `${mineStars.stars} stars`} and ${mineStars.points.toLocaleString()} points.`
            : mine
              ? <PlayerLine total={mine} />
              : "Finish a puzzle to earn a star and points."}
        </p>
        <button type="button" className="action" onClick={onScoreboard}>
          Scoreboard
        </button>
      </section>
      {error ? (
        <p className="error-banner" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="status-line" role="status">
          {notice}
        </p>
      ) : null}
      {busy ? (
        <p className="status-line" role="status">
          {busy}
        </p>
      ) : null}
      {visibleSaved ? (
        <section className="continue-card">
          <h2>Continue your puzzle</h2>
          <p>
            {visibleSaved.playerName ? `${visibleSaved.playerName} · ` : ""}
            {visibleSaved.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · {visibleSaved.cols * visibleSaved.rows} pieces
            {visibleSaved.won ? " · finished" : " · in progress"}
          </p>
          <div className="win-actions">
            <button type="button" className="action primary" onClick={onContinue}>
              Continue
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                if (!confirmForget) {
                  setConfirmForget(true);
                  return;
                }
                setConfirmForget(false);
                onForget();
              }}
            >
              {confirmForget ? "Yes, remove saved puzzle" : "Remove saved puzzle"}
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
      <section className="starter-block">
        <h2>Drawn pictures</h2>
        {STARTER_GROUPS.map((group) => {
          const items = STARTERS.filter((starter) => starter.group === group.id);
          if (items.length === 0) return null;
          return (
            <div key={group.id} className="starter-group">
              <h3>{group.title}</h3>
              <p className="hint">{group.blurb}</p>
              <div className="starter-grid">
                {items.map((starter) => (
                  <StarterCard key={starter.id} starter={starter} onPlay={() => onStarter(starter.id)} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
      <p className="hint">Pictures you open, puzzles, scores, and the look you pick stay on this computer.</p>
      {folderSupported ? null : (
        <p className="hint">This browser opens a camera card as a folder. Choose the card, or the DCIM folder inside it.</p>
      )}
      {pictures.length > 0 ? (
        <section className="library-block">
          <h2>Your pictures</h2>
          <div className="photo-grid">
            {pictures.map((picture) => (
              <figure key={picture.id} className="library-photo">
                <PictureThumb picture={picture} onOpen={() => onOpenPicture(picture)} />
                <figcaption>{picture.name}</figcaption>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    if (confirmRemove !== picture.id) {
                      setConfirmRemove(picture.id);
                      return;
                    }
                    setConfirmRemove(null);
                    onDeletePicture(picture.id);
                  }}
                >
                  {confirmRemove === picture.id ? "Yes, remove" : "Remove"}
                </button>
              </figure>
            ))}
          </div>
        </section>
      ) : null}
      {otherPuzzles.length > 0 ? (
        <section className="library-block">
          <h2>Your puzzles</h2>
          <ul className="score-list">
            {otherPuzzles.map((puzzle) => (
              <li key={puzzle.id} className="score-row">
                <span>
                  {puzzle.name} · {puzzle.kind === "jigsaw" ? "Jigsaw" : "Sliding"} · {puzzle.cols * puzzle.rows} pieces
                  <br />
                  {puzzle.won ? "Finished" : "In progress"} · {formatClock(puzzle.elapsedMs)} · {puzzle.moves}{" "}
                  {puzzle.moves === 1 ? "move" : "moves"}
                </span>
                <button type="button" className="action" onClick={() => onOpenPuzzle(puzzle)}>
                  {puzzle.won ? "Play again" : "Continue"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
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
          Photos, puzzles, best times, and scores stay on this computer and are not uploaded. The camera card is only
          read, never changed. A backup file can be saved and opened later on this computer.
        </p>
        <div className="backup-actions">
          <button type="button" className="action" onClick={onExport}>
            Save a backup
          </button>
          <label className="action">
            Open a backup
            <input
              className="file-input"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) onImport(file);
              }}
            />
          </label>
        </div>
      </details>
    </div>
  );
}

function PictureThumb({ picture, onOpen }: { picture: SavedPicture; onOpen: () => void }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const next = URL.createObjectURL(picture.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [picture]);

  return (
    <button type="button" className="photo-card" onClick={onOpen} aria-label={`Play ${picture.name}`}>
      {url ? <img src={url} alt="" /> : <span className="photo-placeholder" />}
    </button>
  );
}

function PlayerLine({ total }: { total: PlayerTotal }) {
  const stars = total.stars === 1 ? "1 star" : `${total.stars} stars`;
  const fun = funPlayerByName(total.name);
  const label = fun ? (
    <>
      <span className="score-avatar" aria-hidden="true">
        {fun.picture}
      </span>{" "}
      {fun.name}
    </>
  ) : (
    total.name
  );
  return (
    <>
      {label} has {stars} and {total.points.toLocaleString()} points.
    </>
  );
}

function StarterCard({ starter, onPlay }: { starter: Starter; onPlay: () => void }) {
  const url = useMemo(() => starterPreviewUrl(starter), [starter]);
  return (
    <button type="button" className="starter-card" onClick={onPlay}>
      <img src={url} alt="" />
      {starter.name}
    </button>
  );
}
