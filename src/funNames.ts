export type FunPlayer = {
  id: string;
  name: string;
  picture: string;
};

export const FUN_PLAYERS: readonly FunPlayer[] = [
  { id: "fox", name: "Sunny Fox", picture: "🦊" },
  { id: "bear", name: "Brave Bear", picture: "🐻" },
  { id: "cat", name: "Cosmic Cat", picture: "🐱" },
  { id: "turtle", name: "Tiny Turtle", picture: "🐢" },
  { id: "hedgehog", name: "Happy Hedgehog", picture: "🦔" },
  { id: "bunny", name: "Bouncy Bunny", picture: "🐰" },
  { id: "panda", name: "Puzzle Panda", picture: "🐼" },
  { id: "duck", name: "Daring Duck", picture: "🦆" },
];

export function funPlayerByName(name: string): FunPlayer | null {
  const key = name.trim().toLocaleLowerCase();
  if (!key) return null;
  return FUN_PLAYERS.find((player) => player.name.toLocaleLowerCase() === key) ?? null;
}
