type SoundButtonProps = {
  on: boolean;
  onToggle: () => void;
};

export function SoundButton({ on, onToggle }: SoundButtonProps) {
  return (
    <button type="button" className="header-button" aria-pressed={on} aria-label={on ? "Sound on" : "Sound off"} onClick={onToggle}>
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}
