import { useState } from "react";
import { AVATARS, displayName, MAX_PLAYERS, normalizeNickname, type Player } from "../players";
import { GrownupGate } from "./GrownupGate";

type PlayerBarProps = {
  players: Player[];
  activeId: string | null;
  compact?: boolean;
  onSelect: (id: string) => void;
  onAdd: (emoji: string, nickname: string) => void;
  onUpdate: (id: string, emoji: string, nickname: string) => void;
  onRemove: (id: string) => void;
};

export function PlayerBar({ players, activeId, compact = false, onSelect, onAdd, onUpdate, onRemove }: PlayerBarProps) {
  const active = players.find((player) => player.id === activeId) ?? null;
  const [open, setOpen] = useState(!compact || !active);
  const [adding, setAdding] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [changingPicture, setChangingPicture] = useState(false);
  const [draftEmoji, setDraftEmoji] = useState<string>(AVATARS[0]);
  const [draftName, setDraftName] = useState("");
  const [editName, setEditName] = useState(active ? active.nickname : "");
  const [editFor, setEditFor] = useState(active?.id ?? null);
  if (active && editFor !== active.id) {
    setEditFor(active.id);
    setEditName(active.nickname);
  }

  if (compact && active && !open) {
    return (
      <div className="player-compact">
        <p>
          <span className="rank-emoji" aria-hidden="true">
            {active.emoji}
          </span>{" "}
          {displayName(active)} is playing
        </p>
        <button type="button" className="header-button" onClick={() => setOpen(true)}>
          Switch player
        </button>
      </div>
    );
  }

  return (
    <section className="player-bar" aria-label="Who is playing">
      <h2>Who is playing?</h2>
      {players.length === 0 ? <p>Add a player. Use a fun name.</p> : null}
      <div className="player-row">
        {players.map((player) => (
          <button
            key={player.id}
            type="button"
            className={player.id === activeId ? "player-chip selected" : "player-chip"}
            aria-pressed={player.id === activeId}
            onClick={() => {
              onSelect(player.id);
              setEditName(player.nickname);
              setRemoving(false);
              setAdding(false);
              setEditingPlayer(false);
            }}
          >
            <span className="emoji" aria-hidden="true">
              {player.emoji}
            </span>
            {displayName(player)}
          </button>
        ))}
        {players.length < MAX_PLAYERS ? (
          <button
            type="button"
            className="player-chip"
            onClick={() => {
              const used = new Set(players.map((player) => player.emoji));
              setDraftEmoji(AVATARS.find((emoji) => !used.has(emoji)) ?? AVATARS[0]);
              setDraftName("");
              setAdding(true);
              setRemoving(false);
              setEditingPlayer(false);
            }}
          >
            <span className="emoji" aria-hidden="true">
              +
            </span>
            Add
          </button>
        ) : (
          <p className="hint">This phone already has {MAX_PLAYERS} players.</p>
        )}
      </div>
      {active && !adding ? (
        <button type="button" className="header-button" onClick={() => setEditingPlayer((value) => !value)}>
          {editingPlayer ? "Close" : "Edit player"}
        </button>
      ) : null}
      {active && editingPlayer && !adding ? (
        <div className="player-edit">
          <label className="name-field">
            Fun name
            <input
              value={editName}
              maxLength={16}
              autoComplete="off"
              aria-label="Fun name"
              placeholder="Fun name"
              onChange={(event) => setEditName(event.target.value)}
              onBlur={() => {
                if (normalizeNickname(editName) !== active.nickname) onUpdate(active.id, active.emoji, editName);
              }}
            />
          </label>
          <p className="hint">Not a real name.</p>
          <button type="button" className="header-button" onClick={() => setChangingPicture((openPicture) => !openPicture)}>
            Change picture
          </button>
          {changingPicture ? (
            <div className="emoji-grid" role="group" aria-label="Player picture">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={active.emoji === emoji ? "emoji-button selected" : "emoji-button"}
                  aria-label={emoji}
                  aria-pressed={active.emoji === emoji}
                  onClick={() => onUpdate(active.id, emoji, editName)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : null}
          {removing ? (
            <GrownupGate
              prompt={`Ask a grown-up before ${displayName(active)} is removed. Old scores stay on the leaderboard.`}
              confirmLabel="Remove player"
              onCancel={() => setRemoving(false)}
              onConfirm={() => {
                setRemoving(false);
                onRemove(active.id);
              }}
            />
          ) : (
            <button type="button" className="text-button" onClick={() => setRemoving(true)}>
              Remove player
            </button>
          )}
        </div>
      ) : null}
      {adding ? (
        <form
          className="player-edit"
          onSubmit={(event) => {
            event.preventDefault();
            onAdd(draftEmoji, draftName);
            setAdding(false);
            setDraftName("");
          }}
        >
          <p>Pick a picture and a fun name.</p>
          <div className="emoji-grid" role="group" aria-label="New player picture">
            {AVATARS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={draftEmoji === emoji ? "emoji-button selected" : "emoji-button"}
                aria-label={emoji}
                aria-pressed={draftEmoji === emoji}
                onClick={() => setDraftEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
          <label className="name-field">
            Fun name
            <input
              value={draftName}
              maxLength={16}
              autoComplete="off"
              aria-label="Fun name for the new player"
              placeholder="Fun name"
              onChange={(event) => setDraftName(event.target.value)}
            />
          </label>
          <p className="hint">Not a real name. This stays on this phone.</p>
          <button type="submit" className="action primary">
            Add player
          </button>
        </form>
      ) : null}
      {compact ? (
        <button type="button" className="header-button" onClick={() => setOpen(false)} disabled={!active}>
          Done
        </button>
      ) : null}
    </section>
  );
}
