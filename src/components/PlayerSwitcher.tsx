import { displayName, unusedPresets, type Player } from "../players";

type PlayerSwitcherProps = {
  players: Player[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onAdd: (presetId: string) => void;
};

export function PlayerSwitcher({ players, activeId, onSelect, onAdd }: PlayerSwitcherProps) {
  const openPresets = unusedPresets(players);
  return (
    <section className="player-switcher" aria-label="Who is playing">
      <h2>Who is playing?</h2>
      <p className="hint">Pick an animal friend. Each friend keeps their own stars on this computer.</p>
      <div className="player-row">
        {players.map((player) => (
          <button
            key={player.id}
            type="button"
            className={player.id === activeId ? "player-chip selected" : "player-chip"}
            aria-pressed={player.id === activeId}
            onClick={() => onSelect(player.id)}
          >
            <span className="emoji" aria-hidden="true">
              {player.emoji}
            </span>
            {displayName(player)}
          </button>
        ))}
      </div>
      {openPresets.length > 0 ? (
        <div className="animal-presets" role="group" aria-label="Add an animal friend">
          {openPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="choice animal-choice"
              onClick={() => onAdd(preset.id)}
            >
              <span className="fun-avatar" aria-hidden="true">
                {preset.emoji}
              </span>
              {players.length === 0 ? `Play as ${preset.name}` : `Add ${preset.name}`}
            </button>
          ))}
        </div>
      ) : (
        <p className="hint">Every animal friend is already on this computer.</p>
      )}
      {players.length === 0 ? (
        <p className="hint">Use an animal name. Real names stay off this game.</p>
      ) : null}
    </section>
  );
}
