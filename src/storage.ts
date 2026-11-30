import type { ScoreEntry } from "./score";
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
  moves?: number;
  elapsedMs?: number;
  playerName?: string;
  scoreId?: string;
};

const DB_NAME = "picture-puzzle";
const DB_VERSION = 2;
const STORE = "games";
const SCORES = "scores";
const KEY = "current";
const NAME_KEY = "picture-puzzle-player";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
      if (!db.objectStoreNames.contains(SCORES)) {
        db.createObjectStore(SCORES);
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

export function loadPlayerName(): string {
  try {
    return (localStorage.getItem(NAME_KEY) ?? "").slice(0, 24);
  } catch {
    return "";
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name.slice(0, 24));
  } catch {
    // The name can stay on the page when storage is blocked.
  }
}

function isScoreEntry(value: unknown): value is ScoreEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<ScoreEntry>;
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

export async function listScores(): Promise<ScoreEntry[]> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(SCORES, "readonly").objectStore(SCORES).getAll());
    if (!Array.isArray(result)) return [];
    return result.filter(isScoreEntry).sort((a, b) => b.savedAt - a.savedAt);
  } finally {
    db.close();
  }
}

export async function addScore(entry: ScoreEntry): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(SCORES, "readwrite").objectStore(SCORES).put(entry, entry.id));
  } finally {
    db.close();
  }
}

export async function updateScoreName(id: string, name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) return;
  const db = await openDb();
  try {
    const current = await requestToPromise(db.transaction(SCORES, "readonly").objectStore(SCORES).get(id));
    if (!isScoreEntry(current)) return;
    await requestToPromise(
      db.transaction(SCORES, "readwrite").objectStore(SCORES).put({ ...current, name: trimmed }, id),
    );
  } finally {
    db.close();
  }
}

export async function clearScores(): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(SCORES, "readwrite").objectStore(SCORES).clear());
  } finally {
    db.close();
  }
}
