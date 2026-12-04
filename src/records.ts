import { difficultyLabel } from "./layouts";
import { displayName, type Player } from "./players";
import type { ScoreEntry } from "./score";
import type { PuzzleKind } from "./types";

export type RecordHit = {
  time: boolean;
  moves: boolean;
};

export type RankedScore = {
  playerId: string | null;
  name: string;
  emoji: string;
  moves: number;
  elapsedMs: number;
  savedAt: number;
};

export type DifficultyBoard = {
  pieceCount: number;
  label: string;
  fastest: RankedScore[];
  fewestMoves: RankedScore[];
};

type Attempt = {
  puzzleId: string;
  playerId: string;
  kind: PuzzleKind;
  pieceCount: number;
  moves: number;
  elapsedMs: number;
};

export function personalBest(existing: ScoreEntry[], next: Attempt): RecordHit {
  const mine = existing.filter(
    (entry) =>
      entry.puzzleId === next.puzzleId &&
      entry.playerId === next.playerId &&
      entry.kind === next.kind &&
      entry.pieceCount === next.pieceCount,
  );
  let bestTime = Number.POSITIVE_INFINITY;
  let bestMoves = Number.POSITIVE_INFINITY;
  for (const entry of mine) {
    bestTime = Math.min(bestTime, entry.elapsedMs);
    bestMoves = Math.min(bestMoves, entry.moves);
  }
  return {
    time: next.elapsedMs < bestTime,
    moves: next.moves < bestMoves,
  };
}

function difficultyOrder(count: number): number {
  if (count === 4) return 0;
  if (count === 9) return 1;
  if (count === 16) return 2;
  return 10 + count;
}

function playerKey(entry: ScoreEntry): string {
  if (entry.playerId) return `id:${entry.playerId}`;
  return `name:${entry.name.trim().toLocaleLowerCase()}`;
}

function decorate(entry: ScoreEntry, players: Player[]): RankedScore {
  const player = entry.playerId ? players.find((item) => item.id === entry.playerId) : undefined;
  return {
    playerId: entry.playerId ?? null,
    name: player ? displayName(player) : entry.name.trim() || "Friend",
    emoji: player?.emoji || entry.emoji || "🌟",
    moves: entry.moves,
    elapsedMs: entry.elapsedMs,
    savedAt: entry.savedAt,
  };
}

function bestByPlayer(entries: ScoreEntry[], players: Player[], field: "elapsedMs" | "moves"): RankedScore[] {
  const best = new Map<string, ScoreEntry>();
  for (const entry of entries) {
    const key = playerKey(entry);
    const current = best.get(key);
    if (!current || entry[field] < current[field] || (entry[field] === current[field] && entry.savedAt < current.savedAt)) {
      best.set(key, entry);
    }
  }
  return [...best.values()]
    .sort((left, right) => left[field] - right[field] || left.savedAt - right.savedAt || left.name.localeCompare(right.name))
    .map((entry) => decorate(entry, players));
}

export function boardsFor(entries: ScoreEntry[], kind: PuzzleKind, players: Player[]): DifficultyBoard[] {
  const matching = entries.filter((entry) => entry.kind === kind);
  const counts = [...new Set(matching.map((entry) => entry.pieceCount))].sort((left, right) => difficultyOrder(left) - difficultyOrder(right));
  return counts.map((pieceCount) => {
    const rows = matching.filter((entry) => entry.pieceCount === pieceCount);
    return {
      pieceCount,
      label: difficultyLabel(pieceCount),
      fastest: bestByPlayer(rows, players, "elapsedMs"),
      fewestMoves: bestByPlayer(rows, players, "moves"),
    };
  });
}

export const PRESET_COUNTS = [4, 9, 16] as const;
