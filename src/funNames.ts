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
  { id: "moose", name: "Mighty Moose", picture: "🫎" },
  { id: "goose", name: "Giggly Goose", picture: "🪿" },
  { id: "lion", name: "Lucky Lion", picture: "🦁" },
  { id: "penguin", name: "Peppy Penguin", picture: "🐧" },
  { id: "seal", name: "Starry Seal", picture: "🦭" },
  { id: "whale", name: "Wiggly Whale", picture: "🐳" },
  { id: "zebra", name: "Zippy Zebra", picture: "🦓" },
  { id: "koala", name: "Cozy Koala", picture: "🐨" },
];

const LEGACY_IDS = ["fox", "bear", "cat", "turtle", "hedgehog", "bunny", "panda", "duck"] as const;

export const LEGACY_FUN_PLAYERS: readonly FunPlayer[] = LEGACY_IDS.map((id) => {
  const player = FUN_PLAYERS.find((item) => item.id === id);
  if (!player) throw new Error(`Missing saved fun name ${id}`);
  return player;
});

export function funPlayerByName(name: string): FunPlayer | null {
  const key = name.trim().toLocaleLowerCase();
  if (!key) return null;
  return FUN_PLAYERS.find((player) => player.name.toLocaleLowerCase() === key) ?? null;
}
