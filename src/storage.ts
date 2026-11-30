import type { PuzzleKind } from "./types";

export type JigsawProgress = {
  placed: number[];
  tray: number[];
};

export type SavedGame = {
  version: 1;
  name: string;
  dataUrl: string;
  kind: PuzzleKind;
  cols: number;
  rows: number;
  seed: number;
  won: boolean;
  jigsaw?: JigsawProgress;
  sliding?: { tiles: number[] };
};

const DB_NAME = "picture-puzzle";
const STORE = "games";
const KEY = "current";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open saves"));
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not use saves"));
  });
}

export async function loadGame(): Promise<SavedGame | null> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(STORE, "readonly").objectStore(STORE).get(KEY));
    if (!result || typeof result !== "object") return null;
    const saved = result as SavedGame;
    if (saved.version !== 1 || !saved.dataUrl) return null;
    return saved;
  } finally {
    db.close();
  }
}

export async function saveGame(game: SavedGame): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(STORE, "readwrite").objectStore(STORE).put(game, KEY));
  } finally {
    db.close();
  }
}

export async function clearGame(): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(STORE, "readwrite").objectStore(STORE).delete(KEY));
  } finally {
    db.close();
  }
}
