export const CELEBRATION_MS = 2200;

export type ConfettiBit = {
  id: number;
  left: string;
  delay: string;
  color: string;
};

const COLORS = ["#ffe56a", "#ff7eb6", "#ffffff", "#5cc8ff", "#6ee7a8", "#ef7d32"] as const;

export const CONFETTI: ConfettiBit[] = Array.from({ length: 14 }, (_, id) => ({
  id,
  left: `${6 + ((id * 17) % 88)}%`,
  delay: `${(id % 5) * 0.08}s`,
  color: colorAt(id),
}));

export function winTunePlays(soundOn: boolean): boolean {
  return soundOn;
}

function colorAt(index: number): string {
  const color = COLORS[index % COLORS.length];
  if (!color) return "#ffe56a";
  return color;
}
