import { createScoreId } from "./score";
import { loadPlayerName } from "./storage";

export type Player = {
  id: string;
  nickname: string;
  emoji: string;
};

export const AVATARS = [
  "🐶",
  "🐱",
  "🦊",
  "🐻",
  "🐼",
  "🐸",
  "🐵",
  "🦁",
  "🐯",
  "🐰",
  "🦄",
  "🐙",
  "🦉",
  "🐧",
  "🦕",
  "🌟",
  "🌈",
  "🍓",
  "🚀",
  "🎈",
] as const;

const PLAYERS_KEY = "picture-puzzle-players";
const ACTIVE_KEY = "picture-puzzle-active-player";
export const MAX_PLAYERS = 8;

export function normalizeNickname(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, 16);
}

export function displayName(player: { nickname: string }): string {
  return normalizeNickname(player.nickname) || "Friend";
}

export function cleanEmoji(emoji: string): string {
  const trimmed = emoji.trim();
  if (!trimmed || trimmed.length > 8) return "🌟";
  return trimmed;
}

export function parseStoredPlayer(value: unknown): Player | null {
  if (!value || typeof value !== "object") return null;
  const player = value as Partial<Player>;
  if (typeof player.id !== "string" || player.id.length < 1 || player.id.length > 80) return null;
  if (typeof player.nickname !== "string") return null;
  if (typeof player.emoji !== "string") return null;
  return {
    id: player.id,
    nickname: normalizeNickname(player.nickname),
    emoji: cleanEmoji(player.emoji),
  };
}

export function mergePlayerLists(local: Player[], incoming: Player[]): Player[] {
  const merged = [...local];
  for (const player of incoming) {
    if (merged.some((item) => item.id === player.id)) continue;
    merged.push(player);
  }
  return merged.slice(0, MAX_PLAYERS);
}

export function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(PLAYERS_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(parseStoredPlayer).filter((player): player is Player => player !== null).slice(0, MAX_PLAYERS);
    }
  } catch {
    return [];
  }
  const legacy = loadPlayerName().trim();
  if (!legacy) return [];
  const player: Player = { id: createScoreId(), nickname: normalizeNickname(legacy), emoji: "🌟" };
  savePlayers([player]);
  saveActivePlayerId(player.id);
  return [player];
}

export function savePlayers(players: Player[]): void {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(players.slice(0, MAX_PLAYERS)));
  } catch {
    // The players can stay on the page when storage is blocked.
  }
}

export function loadActivePlayerId(): string | null {
  try {
    const id = localStorage.getItem(ACTIVE_KEY);
    return id && id.length > 0 ? id : null;
  } catch {
    return null;
  }
}

export function saveActivePlayerId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // The choice can stay on the page when storage is blocked.
  }
}
