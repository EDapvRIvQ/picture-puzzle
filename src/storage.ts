import { bestRecords, createScoreId, mergeScoreEntries, type BestRecord, type ScoreEntry } from "./score";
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
  pictureId?: string;
  puzzleId?: string;
  savedAt?: number;
};

export type SavedPicture = {
  id: string;
  name: string;
  blob: Blob;
  addedAt: number;
};

export type LibraryPuzzle = {
  id: string;
  pictureId: string;
  name: string;
  kind: PuzzleKind;
  cols: number;
  rows: number;
  seed: number;
  won: boolean;
  jigsaw?: JigsawProgress;
  sliding?: { tiles: number[] };
  moves: number;
  elapsedMs: number;
  playerName?: string;
  savedAt: number;
};

export const KID_STORAGE_MESSAGE =
  "Your pictures and scores could not be saved on this computer. You can keep playing. A grown-up can try again later.";

export const BACKUP_OPEN_MESSAGE =
  "That backup could not be opened. Ask a grown-up to pick the backup file again.";

const DB_NAME = "picture-puzzle";
const DB_VERSION = 4;
const STORE = "games";
const SCORES = "scores";
const PICTURES = "pictures";
const PUZZLES = "puzzles";
export const PHOTO_LIBRARY_STORE = "photo-library";
const KEY = "current";
const NAME_KEY = "picture-puzzle-player";
const THEME_KEY = "picture-puzzle-theme";
const SCORES_KEY = "picture-puzzle-scores";
const GAME_KEY = "picture-puzzle-game";

type BackupPicture = {
  id: string;
  name: string;
  addedAt: number;
  dataUrl: string;
};

type BackupFile = {
  version: 1;
  exportedAt: number;
  pictures: BackupPicture[];
  puzzles: LibraryPuzzle[];
  scores: ScoreEntry[];
  playerName: string;
  game: SavedGame | null;
  theme?: string | null;
};

export function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error instanceof Error ? error : new Error("Could not open saves"));
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(SCORES)) db.createObjectStore(SCORES);
      if (!db.objectStoreNames.contains(PICTURES)) db.createObjectStore(PICTURES);
      if (!db.objectStoreNames.contains(PUZZLES)) db.createObjectStore(PUZZLES);
      if (!db.objectStoreNames.contains(PHOTO_LIBRARY_STORE)) db.createObjectStore(PHOTO_LIBRARY_STORE);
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

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error(KID_STORAGE_MESSAGE));
    transaction.onerror = () => reject(transaction.error ?? new Error(KID_STORAGE_MESSAGE));
  });
}

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== "object") return false;
  const saved = value as SavedGame;
  return saved.version === 1 && typeof saved.dataUrl === "string" && saved.dataUrl.length > 0;
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === "number");
}

function isLibraryPuzzle(value: unknown): value is LibraryPuzzle {
  if (!value || typeof value !== "object") return false;
  const puzzle = value as Partial<LibraryPuzzle>;
  if (typeof puzzle.id !== "string" || typeof puzzle.pictureId !== "string" || typeof puzzle.name !== "string") return false;
  if (puzzle.kind !== "jigsaw" && puzzle.kind !== "sliding") return false;
  if (typeof puzzle.cols !== "number" || typeof puzzle.rows !== "number" || typeof puzzle.seed !== "number") return false;
  if (typeof puzzle.won !== "boolean" || typeof puzzle.moves !== "number" || typeof puzzle.elapsedMs !== "number") return false;
  if (typeof puzzle.savedAt !== "number") return false;
  if (puzzle.playerName !== undefined && typeof puzzle.playerName !== "string") return false;
  if (puzzle.jigsaw !== undefined) {
    if (!puzzle.jigsaw || !isNumberArray(puzzle.jigsaw.placed) || !isNumberArray(puzzle.jigsaw.tray)) return false;
  }
  if (puzzle.sliding !== undefined) {
    if (!puzzle.sliding || !isNumberArray(puzzle.sliding.tiles)) return false;
  }
  return true;
}

function isSavedPicture(value: unknown): value is SavedPicture {
  if (!value || typeof value !== "object") return false;
  const picture = value as Partial<SavedPicture>;
  return (
    typeof picture.id === "string" &&
    typeof picture.name === "string" &&
    typeof picture.addedAt === "number" &&
    picture.blob instanceof Blob
  );
}

function isBackupPicture(value: unknown): value is BackupPicture {
  if (!value || typeof value !== "object") return false;
  const picture = value as Partial<BackupPicture>;
  return (
    typeof picture.id === "string" &&
    typeof picture.name === "string" &&
    typeof picture.addedAt === "number" &&
    typeof picture.dataUrl === "string"
  );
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

export function loadThemeChoice(): string | null {
  try {
    const value = localStorage.getItem(THEME_KEY)?.trim() ?? "";
    return value ? value.slice(0, 24) : null;
  } catch {
    return null;
  }
}

export function saveThemeChoice(id: string): void {
  try {
    const trimmed = id.trim().slice(0, 24);
    if (!trimmed) return;
    localStorage.setItem(THEME_KEY, trimmed);
  } catch {
    // The look can stay on the page when storage is blocked.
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

async function mirrorScore(entry: ScoreEntry, localWritten: boolean): Promise<void> {
  const db = await openDb();
  try {
    if (localWritten) {
      const stillSaved = readLocalScores().some((score) => score.id === entry.id);
      if (!stillSaved) return;
    }
    await requestToPromise(db.transaction(SCORES, "readwrite").objectStore(SCORES).put(entry, entry.id));
  } finally {
    db.close();
  }
}

export function keepDataOnThisComputer(): void {
  const storage = navigator.storage;
  if (!storage?.persist) return;
  void storage.persist().catch(() => undefined);
}

export function savedScores(): ScoreEntry[] {
  return readLocalScores();
}

export async function storeScores(entries: ScoreEntry[]): Promise<void> {
  writeLocalScores(entries);
  const db = await openDb();
  try {
    const transaction = db.transaction(SCORES, "readwrite");
    const done = transactionDone(transaction);
    const store = transaction.objectStore(SCORES);
    store.clear();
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

export async function listBestRecords(): Promise<BestRecord[]> {
  return bestRecords(await listScores());
}

export async function addScore(entry: ScoreEntry): Promise<void> {
  let localOk = true;
  try {
    const scores = readLocalScores().filter((score) => score.id !== entry.id);
    scores.push(entry);
    writeLocalScores(scores);
  } catch {
    localOk = false;
  }
  let dbOk = true;
  try {
    await mirrorScore(entry, localOk);
  } catch {
    dbOk = false;
  }
  if (!localOk && !dbOk) throw new Error(KID_STORAGE_MESSAGE);
}

export function updateScoreName(id: string, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) return;
  const scores = readLocalScores();
  const current = scores.find((score) => score.id === id);
  if (!current || current.name === trimmed) return;
  const next = { ...current, name: trimmed };
  writeLocalScores(scores.map((score) => (score.id === id ? next : score)));
  void mirrorScore(next, true).catch(() => undefined);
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

export async function savePicture(input: { id?: string; name: string; blob: Blob; addedAt?: number }): Promise<SavedPicture> {
  const picture: SavedPicture = {
    id: input.id && input.id.trim() ? input.id : createScoreId(),
    name: input.name.trim() || "Picture",
    blob: input.blob,
    addedAt: input.addedAt ?? Date.now(),
  };
  try {
    const db = await openDb();
    try {
      await requestToPromise(db.transaction(PICTURES, "readwrite").objectStore(PICTURES).put(picture, picture.id));
    } finally {
      db.close();
    }
    return picture;
  } catch {
    throw new Error(KID_STORAGE_MESSAGE);
  }
}

export async function listPictures(): Promise<SavedPicture[]> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(PICTURES, "readonly").objectStore(PICTURES).getAll());
    if (!Array.isArray(result)) return [];
    return result.filter(isSavedPicture).sort((a, b) => b.addedAt - a.addedAt || a.id.localeCompare(b.id));
  } finally {
    db.close();
  }
}

export async function saveLibraryPuzzle(puzzle: LibraryPuzzle): Promise<void> {
  if (!isLibraryPuzzle(puzzle)) throw new Error(KID_STORAGE_MESSAGE);
  try {
    const db = await openDb();
    try {
      await requestToPromise(db.transaction(PUZZLES, "readwrite").objectStore(PUZZLES).put(puzzle, puzzle.id));
    } finally {
      db.close();
    }
  } catch (error) {
    if (error instanceof Error && error.message === KID_STORAGE_MESSAGE) throw error;
    throw new Error(KID_STORAGE_MESSAGE);
  }
}

export async function listLibraryPuzzles(): Promise<LibraryPuzzle[]> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(PUZZLES, "readonly").objectStore(PUZZLES).getAll());
    if (!Array.isArray(result)) return [];
    return result.filter(isLibraryPuzzle).sort((a, b) => b.savedAt - a.savedAt || a.id.localeCompare(b.id));
  } finally {
    db.close();
  }
}

export async function deleteLibraryPuzzle(id: string): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(PUZZLES, "readwrite").objectStore(PUZZLES).delete(id));
  } finally {
    db.close();
  }
}

export async function deletePicture(id: string): Promise<void> {
  const puzzles = await listLibraryPuzzles();
  const db = await openDb();
  try {
    const transaction = db.transaction([PICTURES, PUZZLES], "readwrite");
    transaction.objectStore(PICTURES).delete(id);
    for (const puzzle of puzzles) {
      if (puzzle.pictureId === id) transaction.objectStore(PUZZLES).delete(puzzle.id);
    }
    await transactionDone(transaction);
  } finally {
    db.close();
  }
  try {
    const game = await loadGame();
    if (game?.pictureId === id) await clearGame();
  } catch {
    // The picture is already gone. The continue card can be cleared on the next visit.
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return `data:${blob.type || "application/octet-stream"};base64,${btoa(binary)}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(",");
  if (!dataUrl.startsWith("data:") || comma < 0) throw new Error(BACKUP_OPEN_MESSAGE);
  const header = dataUrl.slice(5, comma);
  const payload = dataUrl.slice(comma + 1);
  const type = header.split(";")[0] || "application/octet-stream";
  if (!header.includes("base64")) return new Blob([decodeURIComponent(payload)], { type });
  let binary: string;
  try {
    binary = atob(payload);
  } catch {
    throw new Error(BACKUP_OPEN_MESSAGE);
  }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

function isBackup(value: unknown): value is BackupFile {
  if (!value || typeof value !== "object") return false;
  const backup = value as Partial<BackupFile>;
  if (backup.version !== 1 || !Array.isArray(backup.pictures) || !Array.isArray(backup.puzzles) || !Array.isArray(backup.scores)) {
    return false;
  }
  if (backup.playerName !== undefined && typeof backup.playerName !== "string") return false;
  if (backup.theme !== undefined && backup.theme !== null && typeof backup.theme !== "string") return false;
  if (backup.game !== undefined && backup.game !== null && !isSavedGame(backup.game)) return false;
  return backup.pictures.every(isBackupPicture) && backup.puzzles.every(isLibraryPuzzle) && backup.scores.every(isScoreEntry);
}

export async function exportBackup(): Promise<string> {
  const pictures = await Promise.all(
    (await listPictures()).map(async (picture) => ({
      id: picture.id,
      name: picture.name,
      addedAt: picture.addedAt,
      dataUrl: await blobToDataUrl(picture.blob),
    })),
  );
  const backup: BackupFile = {
    version: 1,
    exportedAt: Date.now(),
    pictures,
    puzzles: await listLibraryPuzzles(),
    scores: await listScores(),
    playerName: loadPlayerName(),
    game: await loadGame(),
    theme: loadThemeChoice(),
  };
  return JSON.stringify(backup);
}

export async function importBackup(json: string): Promise<void> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error(BACKUP_OPEN_MESSAGE);
  }
  if (!isBackup(parsed)) throw new Error(BACKUP_OPEN_MESSAGE);
  try {
    for (const picture of parsed.pictures) {
      await savePicture({
        id: picture.id,
        name: picture.name,
        blob: dataUrlToBlob(picture.dataUrl),
        addedAt: picture.addedAt,
      });
    }
    for (const puzzle of parsed.puzzles) await saveLibraryPuzzle(puzzle);
    for (const entry of parsed.scores) await addScore(entry);
    if (parsed.playerName) savePlayerName(parsed.playerName);
    if (typeof parsed.theme === "string" && parsed.theme.trim()) saveThemeChoice(parsed.theme);
    if (parsed.game) await saveGame(parsed.game);
  } catch (error) {
    if (error instanceof Error && (error.message === BACKUP_OPEN_MESSAGE || error.message === KID_STORAGE_MESSAGE)) throw error;
    throw new Error(BACKUP_OPEN_MESSAGE);
  }
}
