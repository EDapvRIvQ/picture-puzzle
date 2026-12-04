import { describe, expect, it } from "vitest";
import { parseBackup } from "./backup";
import { defaultPuzzleName, normalizePuzzleName } from "./library";

describe("puzzle names", () => {
  it("turns a camera file name into a short puzzle name", () => {
    expect(defaultPuzzleName("IMG_0001.JPG")).toBe("IMG 0001");
    expect(defaultPuzzleName("Sample picture")).toBe("Sample picture");
    expect(normalizePuzzleName("   ")).toBe("My puzzle");
  });
});

describe("backup files", () => {
  it("reads a backup and ignores a file from a different version", () => {
    expect(parseBackup({ version: 2, players: [], scores: [], puzzles: [] })).toBeNull();
    const parsed = parseBackup({
      version: 1,
      exportedAt: 10,
      players: [{ id: "fox", nickname: "Pip", emoji: "🦊" }],
      activePlayerId: "fox",
      scores: [
        {
          id: "score-1",
          name: "Pip",
          score: 400,
          kind: "jigsaw",
          pieceCount: 4,
          moves: 6,
          elapsedMs: 42_000,
          savedAt: 10,
          puzzleId: "sunny",
          playerId: "fox",
          emoji: "🦊",
        },
        { id: "bad" },
      ],
      puzzles: [
        {
          id: "sunny",
          name: "Sunny day",
          createdAt: 5,
          width: 800,
          height: 600,
          image: "data:image/jpeg;base64,abc",
        },
        {
          id: "huge",
          name: "Too big",
          createdAt: 5,
          width: 10,
          height: 10,
          image: `data:image/jpeg;base64,${"a".repeat(2_500_000)}`,
        },
      ],
    });
    expect(parsed?.players.map((player) => player.nickname)).toEqual(["Pip"]);
    expect(parsed?.scores.map((score) => score.id)).toEqual(["score-1"]);
    expect(parsed?.puzzles.map((puzzle) => puzzle.id)).toEqual(["sunny"]);
  });
});