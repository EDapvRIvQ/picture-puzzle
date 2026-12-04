export type FunPlayer = {
  id: string;
  name: string;
  picture: string;
};

/**
 * Names are stored with scores. Keep every existing name and picture
 * so a scoreboard saved earlier still shows the same kid.
 * Names stay within 24 characters because that is what the save keeps.
 */
export const FUN_PLAYERS: readonly FunPlayer[] = [
  { id: "fox", name: "Sunny Fox", picture: "🦊" },
  { id: "bear", name: "Brave Bear", picture: "🐻" },
  { id: "cat", name: "Cosmic Cat", picture: "🐱" },
  { id: "turtle", name: "Tiny Turtle", picture: "🐢" },
  { id: "hedgehog", name: "Happy Hedgehog", picture: "🦔" },
  { id: "bunny", name: "Bouncy Bunny", picture: "🐰" },
  { id: "panda", name: "Puzzle Panda", picture: "🐼" },
  { id: "duck", name: "Daring Duck", picture: "🦆" },
  { id: "mouse", name: "Merry Mouse", picture: "🐭" },
  { id: "penguin", name: "Peppy Penguin", picture: "🐧" },
  { id: "lion", name: "Lucky Lion", picture: "🦁" },
  { id: "zebra", name: "Zippy Zebra", picture: "🦓" },
  { id: "koala", name: "Cozy Koala", picture: "🐨" },
  { id: "frog", name: "Jumpy Frog", picture: "🐸" },
  { id: "owl", name: "Cloudy Owl", picture: "🦉" },
  { id: "hippo", name: "Happy Hippo", picture: "🦛" },
  { id: "parrot", name: "Pogo Parrot", picture: "🦜" },
  { id: "whale", name: "Wobbly Whale", picture: "🐳" },
];

export function funPlayerByName(name: string): FunPlayer | null {
  const key = name.trim().toLocaleLowerCase();
  if (!key) return null;
  return FUN_PLAYERS.find((player) => player.name.toLocaleLowerCase() === key) ?? null;
}
