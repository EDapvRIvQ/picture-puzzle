import { useEffect, useRef } from "react";
import { FunAvatar } from "../avatars";
import { FUN_PLAYERS, funPlayerByName } from "../funNames";

type FunNamePickerProps = {
  name: string;
  onName: (name: string) => void;
};

export function FunNamePicker({ name, onName }: FunNamePickerProps) {
  const selectedName = name.trim().toLocaleLowerCase();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const selected = listRef.current?.querySelector(".choice.selected");
    if (!(selected instanceof HTMLElement)) return;
    selected.scrollIntoView({ inline: "center", block: "nearest" });
  }, [selectedName]);

  return (
    <div className="name-field fun-name-field">
      <span id="fun-name-label">Pick a fun name</span>
      <div className="fun-names" role="group" aria-labelledby="fun-name-label" ref={listRef}>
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
              <FunAvatar id={player.id} />
              {player.name}
            </button>
          );
        })}
      </div>
      <p className="hint fun-swipe-hint">Swipe for more names.</p>
    </div>
  );
}

export function FunPlayerLabel({ name }: { name: string }) {
  const fun = funPlayerByName(name);
  if (!fun) return <>{name}</>;
  return (
    <span className="player-name">
      <FunAvatar id={fun.id} />
      {fun.name}
    </span>
  );
}
