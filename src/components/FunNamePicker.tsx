import { FUN_PLAYERS } from "../funNames";

type FunNamePickerProps = {
  name: string;
  onName: (name: string) => void;
};

export function FunNamePicker({ name, onName }: FunNamePickerProps) {
  const selectedName = name.trim().toLocaleLowerCase();
  return (
    <div className="name-field fun-name-field">
      <span id="fun-name-label">Pick a fun name</span>
      <div className="fun-names" role="group" aria-labelledby="fun-name-label">
        {FUN_PLAYERS.map((player) => {
          const selected = selectedName === player.name.toLocaleLowerCase();
          return (
            <button
              key={player.id}
              type="button"
              className={selected ? "choice selected" : "choice"}
              aria-pressed={selected}
              onClick={() => onName(player.name)}
            >
              <span aria-hidden="true">{player.picture}</span>
              {player.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
