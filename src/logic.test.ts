import { describe, expect, it } from "vitest";
import { pieceEdges } from "./edges";
import { describeLayout, LAYOUTS, layoutForCount, stepCount } from "./layouts";
import { photosFromFileList, scanNote } from "./photos";
import { mulberry32 } from "./random";
import { bestRecords, formatClock, mergeScoreEntries, scorePuzzle, totalsByName, type ScoreEntry } from "./score";
import { hasAvatar } from "./avatars";
import { planFinishCelebration } from "./celebration";
import { FUN_PLAYERS, LEGACY_FUN_PLAYERS, funPlayerByName } from "./funNames";
import { isSolved, mixTiles, neighborIndexes, slideDirection, slideTile, solvedTiles } from "./sliding";

describe("layouts", () => {
  it("offers grids from 4 through 100 pieces", () => {
    expect(LAYOUTS[0]?.count).toBe(4);
    expect(LAYOUTS.at(-1)?.count).toBe(100);
    expect(layoutForCount(100)).toEqual({ cols: 10, rows: 10, count: 100 });
    expect(layoutForCount(12)).toEqual({ cols: 4, rows: 3, count: 12 });
    expect(LAYOUTS.every((layout) => layout.count <= 100 && layout.cols >= 2 && layout.rows >= 2)).toBe(true);
    expect(LAYOUTS.some((layout) => layout.count === 7)).toBe(false);
  });

  it("steps through real counts and describes them", () => {
    expect(stepCount(4, 1)).toBe(6);
    expect(stepCount(4, -1)).toBe(4);
    expect(stepCount(100, 1)).toBe(100);
    expect(describeLayout(layoutForCount(12))).toBe("12 pieces, 4 across and 3 down");
  });
});

describe("camera card files", () => {
  it("keeps JPEG photos, prefers DCIM, and skips HEIC", () => {
    const inCard = new File(["a"], "IMG_0001.JPG", { type: "image/jpeg", lastModified: 20 });
    const outside = new File(["b"], "IMG_0002.JPG", { type: "image/jpeg", lastModified: 50 });
    const heic = new File(["c"], "IMG_0003.HEIC", { type: "image/heic", lastModified: 80 });
    Object.defineProperty(inCard, "webkitRelativePath", { value: "DCIM/100CANON/IMG_0001.JPG" });
    Object.defineProperty(outside, "webkitRelativePath", { value: "MISC/IMG_0002.JPG" });
    const scan = photosFromFileList([outside, heic, inCard]);
    expect(scan.photos.map((photo) => photo.name)).toEqual(["IMG_0001.JPG", "IMG_0002.JPG"]);
    expect(scan.photos[0]?.inDcim).toBe(true);
    expect(scan.heicCount).toBe(1);
    expect(scanNote(scan)).toContain("HEIC");
  });
});

describe("jigsaw edges", () => {
  it("keeps borders flat and neighboring edges opposite", () => {
    const rows = 4;
    const cols = 5;
    const edges = pieceEdges(rows, cols, mulberry32(7));
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const piece = edges[row * cols + col];
        expect(piece).toBeDefined();
        if (!piece) continue;
        if (row === 0) expect(piece.top).toBe(0);
        if (row === rows - 1) expect(piece.bottom).toBe(0);
        if (col === 0) expect(piece.left).toBe(0);
        if (col === cols - 1) expect(piece.right).toBe(0);
        if (row < rows - 1) {
          const below = edges[(row + 1) * cols + col];
          expect(below?.top).toBe(piece.bottom === 0 ? 0 : -piece.bottom);
        }
        if (col < cols - 1) {
          const beside = edges[row * cols + col + 1];
          expect(beside?.left).toBe(piece.right === 0 ? 0 : -piece.right);
        }
      }
    }
  });
});

function entry(name: string, score: number, savedAt: number): ScoreEntry {
  return {
    id: `${name}-${savedAt}`,
    name,
    score,
    kind: "jigsaw",
    pieceCount: 4,
    moves: 4,
    elapsedMs: 30_000,
    savedAt,
  };
}

describe("scores", () => {
  it("gives a bigger puzzle a higher score and never drops below the base", () => {
    const small = scorePuzzle({ pieceCount: 4, kind: "jigsaw", moves: 100, elapsedMs: 600_000 });
    const big = scorePuzzle({ pieceCount: 9, kind: "jigsaw", moves: 100, elapsedMs: 600_000 });
    expect(small).toBe(400);
    expect(big).toBe(900);
    expect(small).toBeGreaterThanOrEqual(400);
    expect(big).toBeGreaterThanOrEqual(900);
  });

  it("rewards fewer moves and a faster finish", () => {
    const careful = scorePuzzle({ pieceCount: 4, kind: "jigsaw", moves: 4, elapsedMs: 30_000 });
    const messy = scorePuzzle({ pieceCount: 4, kind: "jigsaw", moves: 12, elapsedMs: 30_000 });
    const slow = scorePuzzle({ pieceCount: 4, kind: "jigsaw", moves: 4, elapsedMs: 120_000 });
    expect(careful).toBeGreaterThan(messy);
    expect(careful).toBeGreaterThan(slow);
  });

  it("adds stars and points for the same name across games", () => {
    const totals = totalsByName([entry("Sam", 400, 1), entry("sam", 900, 2), entry("Ada", 1600, 3)]);
    expect(totals.map((total) => total.name)).toEqual(["Ada", "sam"]);
    expect(totals[1]).toEqual({ name: "sam", stars: 2, points: 1300 });
    expect(formatClock(65_000)).toBe("1:05");
  });

  it("keeps saved stars when an older copy is merged back in", () => {
    const saved = entry("Sam", 400, 2);
    const older = entry("Ada", 900, 1);
    const merged = mergeScoreEntries([saved], [{ ...older, id: "older" }, { ...saved, score: 1 }]);
    expect(merged.map((score) => score.name)).toEqual(["Sam", "Ada"]);
    expect(merged[0]?.score).toBe(400);
  });

  it("keeps the fewest moves and the fastest time for each puzzle size", () => {
    const careful = { ...entry("Sunny Fox", 400, 2), moves: 4, elapsedMs: 120_000 };
    const speedy = { ...entry("Brave Bear", 400, 3), moves: 20, elapsedMs: 10_000, id: "speedy" };
    expect(bestRecords([careful, speedy])).toEqual([
      {
        id: "jigsaw:4",
        kind: "jigsaw",
        pieceCount: 4,
        bestMoves: 4,
        bestMovesName: "Sunny Fox",
        bestElapsedMs: 10_000,
        bestElapsedName: "Brave Bear",
      },
    ]);
  });
});

describe("fun names", () => {
  it("offers pictured fun names and finds one by the name a kid picked", () => {
    expect(FUN_PLAYERS.length).toBeGreaterThanOrEqual(16);
    expect(FUN_PLAYERS.every((player) => player.picture.length > 0 && player.name.includes(" ") && player.name.length <= 24)).toBe(true);
    expect(new Set(FUN_PLAYERS.map((player) => player.id)).size).toBe(FUN_PLAYERS.length);
    expect(new Set(FUN_PLAYERS.map((player) => player.picture)).size).toBe(FUN_PLAYERS.length);
    expect(FUN_PLAYERS.every((player) => hasAvatar(player.id))).toBe(true);
    expect(funPlayerByName("sunny fox")?.picture).toBe(funPlayerByName("Sunny Fox")?.picture);
    expect(funPlayerByName("giggly goose")?.id).toBe("goose");
    expect(funPlayerByName("someone else")).toBeNull();
  });

  it("still matches the fun names that older scores were saved with", () => {
    expect(LEGACY_FUN_PLAYERS.map((player) => [player.id, player.name])).toEqual([
      ["fox", "Sunny Fox"],
      ["bear", "Brave Bear"],
      ["cat", "Cosmic Cat"],
      ["turtle", "Tiny Turtle"],
      ["hedgehog", "Happy Hedgehog"],
      ["bunny", "Bouncy Bunny"],
      ["panda", "Puzzle Panda"],
      ["duck", "Daring Duck"],
    ]);
    for (const player of LEGACY_FUN_PLAYERS) {
      expect(funPlayerByName(player.name)?.id).toBe(player.id);
      expect(hasAvatar(player.id)).toBe(true);
    }
  });
});

describe("finish celebration", () => {
  it("plays a finish sound and confetti when sound is on", () => {
    expect(planFinishCelebration({ soundOn: true, reducedMotion: false })).toEqual({ sound: "win", confetti: true });
  });

  it("keeps the celebration quiet when sound is off", () => {
    expect(planFinishCelebration({ soundOn: false, reducedMotion: false })).toEqual({ sound: null, confetti: true });
  });

  it("skips moving confetti when motion is reduced", () => {
    expect(planFinishCelebration({ soundOn: true, reducedMotion: true })).toEqual({ sound: "win", confetti: false });
    expect(planFinishCelebration({ soundOn: false, reducedMotion: true })).toEqual({ sound: null, confetti: false });
  });
});

describe("sliding", () => {
  it("starts solved with one empty cell and mixes into a solvable board", () => {
    const layout = layoutForCount(4);
    expect(isSolved(solvedTiles(4))).toBe(true);
    const mixed = mixTiles(layout, 3);
    expect(mixed.filter((tile) => tile === -1)).toHaveLength(1);
    expect(isSolved(mixed)).toBe(false);
    expect(new Set(mixed).size).toBe(4);

    let tiles = mixed;
    const seen = new Set<string>();
    for (let guard = 0; guard < 40 && !isSolved(tiles); guard += 1) {
      seen.add(tiles.join(","));
      const empty = tiles.indexOf(-1);
      const move = neighborIndexes(empty, layout.cols, layout.rows).find((index) => {
        const next = slideTile(tiles, index, layout.cols, layout.rows);
        return next && !seen.has(next.join(","));
      });
      const next = move === undefined ? null : slideTile(tiles, move, layout.cols, layout.rows);
      if (!next) break;
      tiles = next;
    }
    expect(isSolved(tiles)).toBe(true);
  });

  it("slides a neighbor with the arrow keys", () => {
    const tiles = [0, 1, 2, -1];
    const next = slideDirection(tiles, "right", 2, 2);
    expect(next).toEqual([0, 1, -1, 2]);
    expect(slideDirection(tiles, "down", 2, 2)).toEqual([0, -1, 2, 1]);
  });
});
