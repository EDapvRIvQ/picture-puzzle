import { isScoreEntry, mergeScoreEntries, type ScoreEntry } from "./score";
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
  savedAt?: number;
  puzzleId?: string;
  puzzleName?: string;
};

const DB_NAME = "picture-puzzle";
const DB_VERSION = 3;
const STORE = "games";
const SCORES = "scores";
export const PUZZLE_STORE = "puzzles";
const KEY = "current";
const NAME_KEY = "picture-puzzle-player";
const SCORES_KEY = "picture-puzzle-scores";
const GAME_KEY = "picture-puzzle-game";

export function openDb(): Promise<IDBDatabase> {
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
      if (!db.objectStoreNames.contains(PUZZLE_STORE)) {
        db.createObjectStore(PUZZLE_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open saves"));
  });
}

export function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not use saves"));
  });
}

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== "object") return false;
  const saved = value as SavedGame;
  return saved.version === 1 && typeof saved.dataUrl === "string" && saved.dataUrl.length > 0;
}

function readLocalGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSavedGame(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalGame(game: SavedGame): void {
  localStorage.setItem(GAME_KEY, JSON.stringify(game));
}

async function readDbGame(): Promise<SavedGame | null> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(STORE, "readonly").objectStore(STORE).get(KEY));
    return isSavedGame(result) ? result : null;
  } finally {
    db.close();
  }
}

function newerGame(local: SavedGame | null, stored: SavedGame | null): SavedGame | null {
  if (!local) return stored;
  if (!stored) return local;
  return (local.savedAt ?? 0) >= (stored.savedAt ?? 0) ? local : stored;
}

export async function loadGame(): Promise<SavedGame | null> {
  const local = readLocalGame();
  let stored: SavedGame | null = null;
  try {
    stored = await readDbGame();
  } catch {
    stored = null;
  }
  return newerGame(local, stored);
}

export function rememberGame(game: SavedGame): SavedGame {
  const stamped = { ...game, savedAt: Date.now() };
  writeLocalGame(stamped);
  return stamped;
}

export async function saveGame(game: SavedGame): Promise<void> {
  let stamped = game;
  try {
    stamped = rememberGame(game);
  } catch {
    stamped = { ...game, savedAt: Date.now() };
  }
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(STORE, "readwrite").objectStore(STORE).put(stamped, KEY));
  } finally {
    db.close();
  }
}

export async function clearGame(): Promise<void> {
  localStorage.removeItem(GAME_KEY);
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

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not use saves"));
    transaction.onabort = () => reject(transaction.error ?? new Error("Could not use saves"));
  });
}

function readLocalScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isScoreEntry);
  } catch {
    return [];
  }
}

function writeLocalScores(entries: ScoreEntry[]): void {
  localStorage.setItem(SCORES_KEY, JSON.stringify(entries));
}

async function readDbScores(): Promise<ScoreEntry[]> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(SCORES, "readonly").objectStore(SCORES).getAll());
    if (!Array.isArray(result)) return [];
    return result.filter(isScoreEntry);
  } finally {
    db.close();
  }
}

function mirrorScore(entry: ScoreEntry): Promise<void> {
  return openDb().then(async (db) => {
    try {
      const stillSaved = readLocalScores().some((score) => score.id === entry.id);
      if (!stillSaved) return;
      await requestToPromise(db.transaction(SCORES, "readwrite").objectStore(SCORES).put(entry, entry.id));
    } finally {
      db.close();
    }
  });
}

export function keepDataOnThisComputer(): void {
  const storage = navigator.storage;
  if (!storage?.persist) return;
  void storage.persist().catch(() => undefined);
}

export function savedScores(): ScoreEntry[] {
  return readLocalScores();
}

export function linkScoreToPuzzle(id: string, puzzleId: string): void {
  const scores = readLocalScores();
  const current = scores.find((score) => score.id === id);
  if (!current || current.puzzleId === puzzleId) return;
  const next = { ...current, puzzleId };
  writeLocalScores(scores.map((score) => (score.id === id ? next : score)));
  void mirrorScore(next).catch(() => undefined);
}

export function updateScorePlayer(id: string, player: { id: string; name: string; emoji: string }): void {
  const scores = readLocalScores();
  const current = scores.find((score) => score.id === id);
  if (!current) return;
  if (current.playerId === player.id && current.name === player.name && current.emoji === player.emoji) return;
  const next = { ...current, playerId: player.id, name: player.name, emoji: player.emoji };
  writeLocalScores(scores.map((score) => (score.id === id ? next : score)));
  void mirrorScore(next).catch(() => undefined);
}

export function renamePlayerScores(playerId: string, name: string, emoji: string): void {
  const scores = readLocalScores();
  let changed = false;
  const next = scores.map((score) => {
    if (score.playerId !== playerId) return score;
    if (score.name === name && score.emoji === emoji) return score;
    changed = true;
    return { ...score, name, emoji };
  });
  if (!changed) return;
  writeLocalScores(next);
  for (const score of next) {
    if (score.playerId === playerId) void mirrorScore(score).catch(() => undefined);
  }
}

export async function storeScores(entries: ScoreEntry[]): Promise<void> {
  writeLocalScores(entries);
  const db = await openDb();
  try {
    const transaction = db.transaction(SCORES, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(SCORES);
    for (const entry of entries) store.put(entry, entry.id);
    await done;
  } finally {
    db.close();
  }
}

export async function deleteScoresForPuzzle(puzzleId: string): Promise<void> {
  const current = readLocalScores();
  const removed = current.filter((score) => score.puzzleId === puzzleId);
  writeLocalScores(current.filter((score) => score.puzzleId !== puzzleId));
  if (removed.length === 0) return;
  const db = await openDb();
  try {
    const transaction = db.transaction(SCORES, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(SCORES);
    for (const score of removed) store.delete(score.id);
    await done;
  } finally {
    db.close();
  }
}

export async function listScores(): Promise<ScoreEntry[]> {
  const local = readLocalScores();
  let stored: ScoreEntry[] = [];
  try {
    stored = await readDbScores();
  } catch {
    stored = [];
  }
  const merged = mergeScoreEntries(local, stored);
  if (JSON.stringify(merged) !== JSON.stringify(local)) {
    try {
      writeLocalScores(merged);
    } catch {
      // The scoreboard can still be shown from the copy already read.
    }
  }
  return merged;
}

export function addScore(entry: ScoreEntry): void {
  const scores = readLocalScores().filter((score) => score.id !== entry.id);
  scores.push(entry);
  writeLocalScores(scores);
  void mirrorScore(entry).catch(() => undefined);
}

export function updateScoreName(id: string, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) return;
  const scores = readLocalScores();
  const current = scores.find((score) => score.id === id);
  if (!current || current.name === trimmed) return;
  const next = { ...current, name: trimmed };
  writeLocalScores(scores.map((score) => (score.id === id ? next : score)));
  void mirrorScore(next).catch(() => undefined);
}

export async function clearScores(): Promise<void> {
  localStorage.removeItem(SCORES_KEY);
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(SCORES, "readwrite").objectStore(SCORES).clear());
  } finally {
    db.close();
  }
}
