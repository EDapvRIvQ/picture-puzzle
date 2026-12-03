import { useEffect, useMemo, useState } from "react";
import { BottomNav } from "../components/BottomNav";
import { PlayerBar } from "../components/PlayerBar";
import { canPickDirectory } from "../photos";
import { displayName, type Player } from "../players";
import { starsForPlayer, type ScoreEntry } from "../score";
import { STARTER_GROUPS, STARTERS, starterPreviewUrl, type Starter } from "../starters";
import { loadStickers } from "../stickers";
import { listScores, type SavedGame } from "../storage";

type HomeScreenProps = {
  saved: SavedGame | null;
  players: Player[];
  activePlayerId: string | null;
  onSelectPlayer: (id: string) => void;
  onAddPlayer: (emoji: string, nickname: string) => void;
  onUpdatePlayer: (id: string, emoji: string, nickname: string) => void;
  onRemovePlayer: (id: string) => void;
  busy: string | null;
  error: string | null;
  onCamera: () => void;
  onFolderFiles: (files: File[]) => void;
  onPhoto: (file: File) => void;
  onStarter: (id: string) => void;
  onContinue: () => void;
  onForget: () => void;
  onLibrary: () => void;
  onLeaderboard: () => void;
};

export function HomeScreen({
  saved,
  players,
  activePlayerId,
  onSelectPlayer,
  onAddPlayer,
  onUpdatePlayer,
  onRemovePlayer,
  busy,
  error,
  onCamera,
  onFolderFiles,
  onPhoto,
  onStarter,
  onContinue,
  onForget,
  onLibrary,
  onLeaderboard,
}: HomeScreenProps) {
  const folderSupported = canPickDirectory();
  const [folderInput, setFolderInput] = useState<HTMLInputElement | null>(null);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const stickers = loadStickers();
  const active = players.find((player) => player.id === activePlayerId) ?? null;
  const mine = active ? starsForPlayer(scores, active) : null;
  const mineStickers = active ? (stickers[active.id] ?? []) : [];

  useEffect(() => {
    void listScores()
      .then(setScores)
      .catch(() => setScores([]));
  }, []);

  useEffect(() => {
    if (!folderInput) return;
    folderInput.setAttribute("webkitdirectory", "");
    folderInput.setAttribute("directory", "");
  }, [folderInput]);

  return (
    <div className="shell with-nav">
      <header className="hero home-hero">
        <p className="eyebrow">For kids</p>
        <h1 tabIndex={-1}>Picture puzzle</h1>
        <p className="lede">Make a puzzle from a picture. It stays on this phone.</p>
      </header>
      <PlayerBar
        players={players}
        activeId={activePlayerId}
        onSelect={onSelectPlayer}
        onAdd={onAddPlayer}
        onUpdate={onUpdatePlayer}
        onRemove={onRemovePlayer}
      />
      <p className="hint">
        {active && mine && mine.stars > 0
          ? `${displayName(active)} has ${mine.stars === 1 ? "1 star" : `${mine.stars} stars`}.`
          : "Play a puzzle. Then see your best time."}
      </p>
      {mineStickers.length > 0 ? (
        <p className="sticker-row" aria-label="Stickers">
          {mineStickers.join(" ")}
        </p>
      ) : null}
      <section className="starter-block">
        <h2>Pick a picture</h2>
        <p className="hint">These pictures are drawn here. Tap one to play.</p>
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
        <button type="button" className="action" onClick={onLibrary}>
          My puzzles
        </button>
        <button type="button" className="action" onClick={onLeaderboard}>
          Leaderboard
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
          Photos, saved puzzles, scores, and stickers stay on this phone. Nothing is uploaded. There are no accounts,
          ads, or links away. The camera card is only read. Starter pictures are drawn in the app. They include nature,
          animals, trucks, and Louisiana bayou scenes. The leaderboard keeps the best time and the fewest moves for each
          saved puzzle. The clock can be hidden while you play, and the time is still saved. Gentle hint glows one spot.
          It does not solve the puzzle. Tap Quiet to turn the sound off. Save a backup
          file if you want a copy on this phone. Reset scores and Delete puzzle ask a grown-up to answer a question
          first.
        </p>
      </details>
      <BottomNav current="home" onHome={() => undefined} onPuzzles={onLibrary} onScores={onLeaderboard} />
    </div>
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
