import { useId } from "react";
import { FUN_PLAYERS } from "../funNames";

type FunNamePickerProps = {
  name: string;
  onName: (name: string) => void;
  variant?: "grid" | "row";
};

export function FunNamePicker({ name, onName, variant = "grid" }: FunNamePickerProps) {
  const labelId = useId();
  const selectedName = name.trim().toLocaleLowerCase();
  return (
    <div className={variant === "row" ? "name-field fun-name-field fun-name-row" : "name-field fun-name-field"}>
      <span id={labelId}>Pick a fun name</span>
      {variant === "row" ? (
        <p className="hint">Scroll sideways for more names.</p>
      ) : (
        <p className="hint name-scroll-hint">Scroll sideways for more names.</p>
      )}
      <div className={variant === "row" ? "fun-names row" : "fun-names"} role="group" aria-labelledby={labelId}>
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
              <span className="fun-avatar" aria-hidden="true">
                {player.picture}
              </span>
              {player.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
