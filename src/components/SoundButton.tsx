import { soundButtonLabel } from "../sound";

type SoundButtonProps = {
  on: boolean;
  onToggle: () => void;
};

export function SoundButton({ on, onToggle }: SoundButtonProps) {
  return (
    <button type="button" className="header-button" aria-pressed={on} onClick={onToggle}>
      {soundButtonLabel(on)}
    </button>
  );
}
