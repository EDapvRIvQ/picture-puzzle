import { describe, expect, it } from "vitest";
import { difficultyLabel } from "./layouts";
import { mergePlayerLists, type Player } from "./players";
import { boardsFor, personalBest } from "./records";
import { isScoreEntry, starsForPlayer, type ScoreEntry } from "./score";
import type { PuzzleKind } from "./types";

function score(overrides: Partial<ScoreEntry> & Pick<ScoreEntry, "id" | "name" | "elapsedMs" | "moves">): ScoreEntry {
  return {
    score: 100,
    kind: "jigsaw",
    pieceCount: 4,
    savedAt: 1,
    ...overrides,
  };
}

const fox: Player = { id: "fox", nickname: "Fox", emoji: "🦊" };
const owl: Player = { id: "owl", nickname: "Owl", emoji: "🦉" };

describe("personal records", () => {
  const next = {
    puzzleId: "sunny",
    playerId: "fox",
    kind: "jigsaw" as PuzzleKind,
    pieceCount: 4,
    moves: 8,
    elapsedMs: 50_000,
  };

  it("treats a first finish as a time and move record", () => {
    expect(personalBest([], next)).toEqual({ time: true, moves: true });
  });

  it("notices a faster time without a better move count", () => {
    const earlier = score({
      id: "1",
      name: "Fox",
      playerId: "fox",
      puzzleId: "sunny",
      elapsedMs: 60_000,
      moves: 6,
    });
    expect(personalBest([earlier], next)).toEqual({ time: true, moves: false });
  });

  it("does not call a tie a new record", () => {
    const earlier = score({
      id: "1",
      name: "Fox",
      playerId: "fox",
      puzzleId: "sunny",
      elapsedMs: 50_000,
      moves: 8,
    });
    expect(personalBest([earlier], next)).toEqual({ time: false, moves: false });
  });

  it("ignores a different puzzle, player, difficulty, or puzzle type", () => {
    const other = score({
      id: "1",
      name: "Fox",
      playerId: "fox",
      puzzleId: "beach",
      elapsedMs: 10_000,
      moves: 2,
      pieceCount: 9,
      kind: "sliding",
    });
    expect(personalBest([other], next)).toEqual({ time: true, moves: true });
  });
});

describe("leaderboard ranks", () => {
  it("keeps each player's best time and fewest moves, per difficulty", () => {
    const rows = [
      score({ id: "1", name: "Fox", playerId: "fox", puzzleId: "sunny", elapsedMs: 70_000, moves: 10, savedAt: 1 }),
      score({ id: "2", name: "Fox", playerId: "fox", puzzleId: "sunny", elapsedMs: 40_000, moves: 12, savedAt: 2 }),
      score({ id: "3", name: "Owl", playerId: "owl", puzzleId: "sunny", elapsedMs: 55_000, moves: 7, savedAt: 3 }),
      score({ id: "4", name: "Owl", playerId: "owl", puzzleId: "sunny", elapsedMs: 90_000, moves: 20, pieceCount: 16, savedAt: 4 }),
      score({ id: "5", name: "Fox", playerId: "fox", puzzleId: "sunny", elapsedMs: 5_000, moves: 1, kind: "sliding", savedAt: 5 }),
    ];
    const boards = boardsFor(rows, "jigsaw", [fox, owl]);
    expect(boards.map((board) => board.label)).toEqual(["Easy", "Hard"]);
    expect(boards[0]?.fastest.map((row) => [row.name, row.elapsedMs, row.emoji])).toEqual([
      ["Fox", 40_000, "🦊"],
      ["Owl", 55_000, "🦉"],
    ]);
    expect(boards[0]?.fewestMoves.map((row) => [row.name, row.moves])).toEqual([
      ["Owl", 7],
      ["Fox", 10],
    ]);
    expect(boards[1]?.fastest.map((row) => row.name)).toEqual(["Owl"]);
    expect(difficultyLabel(12)).toBe("12 pieces");
  });
});

describe("players and older scores", () => {
  it("merges players without dropping the ones already on the phone", () => {
    const incoming = Array.from({ length: 8 }, (_, index) => ({
      id: `new-${index}`,
      nickname: `Friend ${index}`,
      emoji: "🌟",
    }));
    const merged = mergePlayerLists([fox], incoming);
    expect(merged[0]).toEqual(fox);
    expect(merged).toHaveLength(8);
    expect(merged.some((player) => player.id === "new-7")).toBe(false);
  });

  it("keeps stars for a player id, and for an older score that only has a name", () => {
    const rows = [
      score({ id: "1", name: "Fox", playerId: "fox", elapsedMs: 1, moves: 1, score: 400 }),
      score({ id: "2", name: "fox", elapsedMs: 1, moves: 1, score: 900 }),
      score({ id: "3", name: "Owl", playerId: "owl", elapsedMs: 1, moves: 1, score: 100 }),
    ];
    expect(starsForPlayer(rows, fox)).toEqual({ stars: 2, points: 1300 });
    expect(isScoreEntry({ id: "old", name: "Otter", score: 10, kind: "jigsaw", pieceCount: 4, moves: 4, elapsedMs: 1000, savedAt: 1 })).toBe(
      true,
    );
  });
});
