import type { PuzzleKind } from "./types";

export type ScoreInput = {
  pieceCount: number;
  kind: PuzzleKind;
  moves: number;
  elapsedMs: number;
};

export type ScoreEntry = {
  id: string;
  name: string;
  score: number;
  kind: PuzzleKind;
  pieceCount: number;
  moves: number;
  elapsedMs: number;
  savedAt: number;
  puzzleId?: string;
  playerId?: string;
  emoji?: string;
};

export function isScoreEntry(value: unknown): value is ScoreEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<ScoreEntry>;
  if (entry.puzzleId !== undefined && typeof entry.puzzleId !== "string") return false;
  if (entry.playerId !== undefined && typeof entry.playerId !== "string") return false;
  if (entry.emoji !== undefined && typeof entry.emoji !== "string") return false;
  return (
    typeof entry.id === "string" &&
    typeof entry.name === "string" &&
    typeof entry.score === "number" &&
    (entry.kind === "jigsaw" || entry.kind === "sliding") &&
    typeof entry.pieceCount === "number" &&
    typeof entry.moves === "number" &&
    typeof entry.elapsedMs === "number" &&
    typeof entry.savedAt === "number"
  );
}

export type PlayerTotal = {
  name: string;
  stars: number;
  points: number;
};

const TIME_BONUS_SECONDS = 300;

export function scorePuzzle({ pieceCount, kind, moves, elapsedMs }: ScoreInput): number {
  const base = pieceCount * 100;
  const targetMoves = kind === "jigsaw" ? pieceCount : pieceCount * 2;
  const moveBonus = Math.max(0, targetMoves * 2 - moves) * 10;
  const seconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const timeBonus = Math.max(0, TIME_BONUS_SECONDS - seconds);
  return base + moveBonus + timeBonus;
}

export function formatClock(elapsedMs: number): string {
  const total = Math.max(0, Math.floor(elapsedMs / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function starsForPlayer(
  entries: ScoreEntry[],
  player: { id: string; nickname: string },
): { stars: number; points: number } {
  const nickname = player.nickname.trim().toLocaleLowerCase();
  const mine = entries.filter((entry) => {
    if (entry.playerId) return entry.playerId === player.id;
    return nickname.length > 0 && entry.name.trim().toLocaleLowerCase() === nickname;
  });
  return {
    stars: mine.length,
    points: mine.reduce((sum, entry) => sum + entry.score, 0),
  };
}

export function totalsByName(entries: ScoreEntry[]): PlayerTotal[] {
  const grouped = new Map<string, PlayerTotal>();
  const ordered = [...entries].sort((a, b) => a.savedAt - b.savedAt);
  for (const entry of ordered) {
    const name = entry.name.trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase();
    const current = grouped.get(key) ?? { name, stars: 0, points: 0 };
    current.name = name;
    current.stars += 1;
    current.points += entry.score;
    grouped.set(key, current);
  }
  return [...grouped.values()].sort(
    (a, b) => b.points - a.points || b.stars - a.stars || a.name.localeCompare(b.name),
  );
}

export function mergeScoreEntries(primary: ScoreEntry[], extra: ScoreEntry[]): ScoreEntry[] {
  const byId = new Map<string, ScoreEntry>();
  for (const entry of extra) byId.set(entry.id, entry);
  for (const entry of primary) byId.set(entry.id, entry);
  return [...byId.values()].sort((a, b) => b.savedAt - a.savedAt);
}

export function createScoreId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `score-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export type BestRecord = {
  id: string;
  kind: PuzzleKind;
  pieceCount: number;
  bestMoves: number;
  bestMovesName: string;
  bestElapsedMs: number;
  bestElapsedName: string;
};

export function bestRecords(entries: ScoreEntry[]): BestRecord[] {
  const grouped = new Map<string, BestRecord>();
  const ordered = [...entries].sort((a, b) => a.savedAt - b.savedAt || a.id.localeCompare(b.id));
  for (const entry of ordered) {
    const id = `${entry.kind}:${entry.pieceCount}`;
    const current = grouped.get(id);
    if (!current) {
      grouped.set(id, {
        id,
        kind: entry.kind,
        pieceCount: entry.pieceCount,
        bestMoves: entry.moves,
        bestMovesName: entry.name,
        bestElapsedMs: entry.elapsedMs,
        bestElapsedName: entry.name,
      });
      continue;
    }
    if (entry.moves < current.bestMoves) {
      current.bestMoves = entry.moves;
      current.bestMovesName = entry.name;
    }
    if (entry.elapsedMs < current.bestElapsedMs) {
      current.bestElapsedMs = entry.elapsedMs;
      current.bestElapsedName = entry.name;
    }
  }
  return [...grouped.values()].sort((a, b) => a.pieceCount - b.pieceCount || a.kind.localeCompare(b.kind));
}
