type SoundButtonProps = {
  on: boolean;
  onToggle: () => void;
};

export function SoundButton({ on, onToggle }: SoundButtonProps) {
  return (
    <button type="button" className="header-button" aria-pressed={on} onClick={onToggle}>
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}
