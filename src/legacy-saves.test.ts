import { beforeEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { listPictures, listScores, loadGame, loadPlayerName, savePicture } from "./storage";

class MemoryStorage {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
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
}

const OLD_PICTURE = "data:image/png;base64,QQ==";

const oldScore = {
  id: "score-before",
  name: "Turtle",
  score: 420,
  kind: "jigsaw" as const,
  pieceCount: 6,
  moves: 8,
  elapsedMs: 12500,
  savedAt: 1_700_000_000_000,
};

const oldGame = {
  version: 1,
  name: "Camera photo",
  dataUrl: OLD_PICTURE,
  kind: "jigsaw" as const,
  cols: 3,
  rows: 2,
  seed: 11,
  won: false,
  jigsaw: { placed: [0, 2], tray: [1, 3, 4, 5] },
  moves: 5,
  elapsedMs: 9000,
  playerName: "Turtle",
  savedAt: 1_700_000_000_100,
};

beforeEach(() => {
  vi.stubGlobal("localStorage", new MemoryStorage());
  vi.stubGlobal("indexedDB", new IDBFactory());
});

function openOldDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("picture-puzzle", 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("games")) db.createObjectStore("games");
      if (!db.objectStoreNames.contains("scores")) db.createObjectStore("scores");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open the old database"));
  });
}

function put(store: IDBObjectStore, value: unknown, key: IDBValidKey): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = store.put(value, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error ?? new Error("Could not write the old save"));
  });
}

describe("saves from before this stack", () => {
  it("loads a name, scores, and an in-progress puzzle with its picture from local storage", async () => {
    localStorage.setItem("picture-puzzle-player", "Turtle");
    localStorage.setItem("picture-puzzle-scores", JSON.stringify([oldScore]));
    localStorage.setItem("picture-puzzle-game", JSON.stringify(oldGame));

    expect(loadPlayerName()).toBe("Turtle");
    expect(await listScores()).toEqual([oldScore]);
    const game = await loadGame();
    expect(game?.name).toBe("Camera photo");
    expect(game?.dataUrl).toBe(OLD_PICTURE);
    expect(game?.jigsaw).toEqual({ placed: [0, 2], tray: [1, 3, 4, 5] });
    expect(game?.moves).toBe(5);
    expect(game?.won).toBe(false);
  });

  it("loads a picture and scores left in the older database", async () => {
    const db = await openOldDatabase();
    const transaction = db.transaction(["games", "scores"], "readwrite");
    await put(transaction.objectStore("games"), oldGame, "current");
    await put(transaction.objectStore("scores"), oldScore, oldScore.id);
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Could not finish the old save"));
    });
    db.close();

    expect(loadPlayerName()).toBe("");
    const game = await loadGame();
    expect(game?.dataUrl).toBe(OLD_PICTURE);
    expect(game?.jigsaw?.placed).toEqual([0, 2]);
    expect((await listScores()).map((entry) => entry.id)).toEqual(["score-before"]);
  });

  it("still lists a picture saved in the picture library", async () => {
    const bytes = new Uint8Array([1, 2, 3, 4]);
    const saved = await savePicture({
      id: "pic-before",
      name: "Old photo",
      blob: new Blob([bytes], { type: "image/png" }),
      addedAt: 20,
    });

    const pictures = await listPictures();
    expect(pictures.map((picture) => picture.id)).toEqual([saved.id]);
    expect(pictures[0]?.name).toBe("Old photo");
    expect(new Uint8Array(await pictures[0]!.blob.arrayBuffer())).toEqual(bytes);
  });
});
