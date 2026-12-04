import { beforeEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import type { ScoreEntry } from "./score";
import {
  BACKUP_OPEN_MESSAGE,
  KID_STORAGE_MESSAGE,
  addScore,
  deleteLibraryPuzzle,
  deletePicture,
  exportBackup,
  importBackup,
  keepDataOnThisComputer,
  listBestRecords,
  listLibraryPuzzles,
  listPictures,
  listScores,
  loadGame,
  loadPlayerName,
  loadThemeChoice,
  saveGame,
  saveLibraryPuzzle,
  savePicture,
  saveThemeChoice,
  type LibraryPuzzle,
} from "./storage";

class MemoryStorage {
  private map = new Map<string, string>();
  failKeys = new Set<string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failKeys.has(key)) throw new Error("full");
    this.map.set(key, String(value));
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  key(): string | null {
    return null;
  }

  get length(): number {
    return this.map.size;
  }

  dump(): string {
    return [...this.map.values()].join("\n");
  }
}

let memory: MemoryStorage;

beforeEach(() => {
  memory = new MemoryStorage();
  vi.stubGlobal("localStorage", memory);
  vi.stubGlobal("indexedDB", new IDBFactory());
});

function score(id: string, name: string, moves: number, elapsedMs: number): ScoreEntry {
  return {
    id,
    name,
    score: 100,
    kind: "jigsaw",
    pieceCount: 4,
    moves,
    elapsedMs,
    savedAt: elapsedMs,
  };
}

function puzzle(id: string, pictureId: string): LibraryPuzzle {
  return {
    id,
    pictureId,
    name: "Sky",
    kind: "jigsaw",
    cols: 2,
    rows: 2,
    seed: 7,
    won: false,
    jigsaw: { placed: [1], tray: [0, 2] },
    moves: 3,
    elapsedMs: 4000,
    savedAt: 10,
  };
}

describe("picture library", () => {
  it("saves a picture in the database and reloads the same bytes", async () => {
    const blob = new Blob(["picture-bytes"], { type: "image/jpeg" });
    const saved = await savePicture({ name: "Sky.jpg", blob });
    const listed = await listPictures();

    expect(listed).toHaveLength(1);
    expect(listed[0]?.id).toBe(saved.id);
    expect(listed[0]?.name).toBe("Sky.jpg");
    expect(await listed[0]?.blob.text()).toBe("picture-bytes");
    expect(memory.dump()).not.toContain("picture-bytes");
  });

  it("removes a picture and the puzzles made from it", async () => {
    const saved = await savePicture({ name: "Sky.jpg", blob: new Blob(["picture-bytes"]) });
    await saveLibraryPuzzle(puzzle("puzzle-1", saved.id));
    await saveLibraryPuzzle(puzzle("puzzle-2", "other-picture"));

    await deletePicture(saved.id);

    expect(await listPictures()).toEqual([]);
    const remaining = (await listLibraryPuzzles()).map((item) => item.id);
    expect(remaining).toContain("puzzle-2");
    expect(remaining).not.toContain("puzzle-1");
  });
});

describe("puzzle library", () => {
  it("reloads an in-progress puzzle after the database is opened again", async () => {
    await saveLibraryPuzzle(puzzle("puzzle-1", "pic-1"));
    expect(await listLibraryPuzzles()).toEqual([puzzle("puzzle-1", "pic-1")]);
  });

  it("removes one saved puzzle and leaves the picture", async () => {
    await savePicture({ id: "pic-1", name: "Sky.jpg", blob: new Blob(["picture-bytes"]) });
    await saveLibraryPuzzle(puzzle("puzzle-1", "pic-1"));
    await saveLibraryPuzzle(puzzle("puzzle-2", "pic-1"));

    await deleteLibraryPuzzle("puzzle-1");

    expect((await listPictures()).map((picture) => picture.id)).toEqual(["pic-1"]);
    expect((await listLibraryPuzzles()).map((item) => item.id)).toEqual(["puzzle-2"]);
  });
});

describe("best times and fewest moves", () => {
  it("reloads fun names that were saved before the newer names existed", async () => {
    const names = [
      "Sunny Fox",
      "Brave Bear",
      "Cosmic Cat",
      "Tiny Turtle",
      "Happy Hedgehog",
      "Bouncy Bunny",
      "Puzzle Panda",
      "Daring Duck",
    ];
    for (const [index, name] of names.entries()) {
      await addScore(score(`saved-${index}`, name, 4, 30_000 + index));
    }
    const loaded = await listScores();
    expect(loaded.map((entry) => entry.name).sort()).toEqual([...names].sort());
  });

  it("remembers the best time and the fewest moves after a reload", async () => {
    await addScore(score("slow", "Sunny Fox", 4, 120_000));
    await addScore(score("fast", "Brave Bear", 20, 10_000));

    const records = await listBestRecords();
    expect(records).toEqual([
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
    expect(await listBestRecords()).toEqual(records);
  });

  it("keeps a score when browser storage is full", async () => {
    memory.failKeys.add("picture-puzzle-scores");
    await addScore(score("one", "Sunny Fox", 4, 30_000));
    const scores = await listScores();
    expect(scores.map((entry) => entry.id)).toEqual(["one"]);
  });

  it("uses a kid-friendly message when a score cannot be saved anywhere", async () => {
    memory.failKeys.add("picture-puzzle-scores");
    vi.stubGlobal("indexedDB", {
      open: () => {
        throw new Error("blocked");
      },
    });
    await expect(addScore(score("one", "Sunny Fox", 4, 30_000))).rejects.toThrow(KID_STORAGE_MESSAGE);
  });
});

describe("backup", () => {
  it("exports and imports pictures, puzzles, scores, and the in-progress game", async () => {
    const saved = await savePicture({ id: "pic-1", name: "Sky.jpg", blob: new Blob(["picture-bytes"]) });
    await saveLibraryPuzzle(puzzle("puzzle-1", saved.id));
    await addScore(score("one", "Sunny Fox", 4, 30_000));
    await saveGame({
      version: 1,
      name: "Sky.jpg",
      dataUrl: "data:image/jpeg;base64,QQ==",
      kind: "sliding",
      cols: 2,
      rows: 2,
      seed: 3,
      won: false,
      sliding: { tiles: [1, 0, 2, -1] },
      moves: 2,
      elapsedMs: 1500,
      pictureId: saved.id,
      puzzleId: "puzzle-1",
      savedAt: 50,
    });

    const json = await exportBackup();
    memory.clear();
    vi.stubGlobal("indexedDB", new IDBFactory());

    await importBackup(json);

    expect(await (await listPictures())[0]?.blob.text()).toBe("picture-bytes");
    expect(await listLibraryPuzzles()).toEqual([puzzle("puzzle-1", "pic-1")]);
    expect((await listScores()).map((entry) => entry.id)).toEqual(["one"]);
    expect((await loadGame())?.sliding?.tiles).toEqual([1, 0, 2, -1]);
  });

  it("rejects a file that is not a backup", async () => {
    await expect(importBackup("nope")).rejects.toThrow(BACKUP_OPEN_MESSAGE);
  });
});

describe("themes on this computer", () => {
  it("saves a theme and reads it back", () => {
    expect(loadThemeChoice()).toBeNull();
    saveThemeChoice("ocean");
    expect(loadThemeChoice()).toBe("ocean");
  });

  it("loads a puzzle and scores saved before themes existed", async () => {
    localStorage.setItem(
      "picture-puzzle-game",
      JSON.stringify({
        version: 1,
        name: "Old photo",
        dataUrl: "data:image/png;base64,QQ==",
        kind: "jigsaw",
        cols: 3,
        rows: 2,
        seed: 4,
        won: false,
      }),
    );
    localStorage.setItem("picture-puzzle-scores", JSON.stringify([score("old", "Sunny Fox", 2, 5000)]));

    expect((await loadGame())?.name).toBe("Old photo");
    expect((await listScores()).map((entry) => entry.id)).toEqual(["old"]);
    expect(loadThemeChoice()).toBeNull();
  });

  it("opens a backup saved before themes existed", async () => {
    saveThemeChoice("ocean");
    await importBackup(
      JSON.stringify({
        version: 1,
        exportedAt: 1,
        pictures: [],
        puzzles: [],
        scores: [],
        playerName: "Sunny Fox",
      }),
    );

    expect(loadThemeChoice()).toBe("ocean");
    expect(loadPlayerName()).toBe("Sunny Fox");
  });

  it("puts the saved theme in a backup and restores it", async () => {
    saveThemeChoice("farm");
    const json = await exportBackup();
    memory.clear();
    vi.stubGlobal("indexedDB", new IDBFactory());

    expect(loadThemeChoice()).toBeNull();
    await importBackup(json);
    expect(loadThemeChoice()).toBe("farm");
  });
});

describe("persistent storage", () => {
  it("asks the browser to keep data on this computer", () => {
    const persist = vi.fn(() => Promise.resolve(true));
    vi.stubGlobal("navigator", { storage: { persist } });
    keepDataOnThisComputer();
    expect(persist).toHaveBeenCalledOnce();
  });

  it("uses a kid-friendly message when a picture cannot be saved", async () => {
    vi.stubGlobal("indexedDB", {
      open: () => {
        throw new Error("blocked");
      },
    });
    await expect(savePicture({ name: "Sky.jpg", blob: new Blob(["x"]) })).rejects.toThrow(KID_STORAGE_MESSAGE);
  });
});
