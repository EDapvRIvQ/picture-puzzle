import { canvasToJpegBlob, pictureFromBlob, type Picture } from "./picture";
import { createScoreId } from "./score";
import { openDb, PHOTO_LIBRARY_STORE, requestToPromise } from "./storage";

export type LibraryPuzzle = {
  id: string;
  name: string;
  createdAt: number;
  width: number;
  height: number;
};

type StoredPuzzle = LibraryPuzzle & {
  image: Blob;
};

export type OpenedPuzzle = {
  puzzle: LibraryPuzzle;
  picture: Picture;
};

function isStoredPuzzle(value: unknown): value is StoredPuzzle {
  if (!value || typeof value !== "object") return false;
  const puzzle = value as Partial<StoredPuzzle>;
  return (
    typeof puzzle.id === "string" &&
    typeof puzzle.name === "string" &&
    typeof puzzle.createdAt === "number" &&
    typeof puzzle.width === "number" &&
    typeof puzzle.height === "number" &&
    puzzle.image instanceof Blob
  );
}

function toMeta(puzzle: StoredPuzzle): LibraryPuzzle {
  return {
    id: puzzle.id,
    name: puzzle.name,
    createdAt: puzzle.createdAt,
    width: puzzle.width,
    height: puzzle.height,
  };
}

export function normalizePuzzleName(value: string): string {
  const name = value.replace(/\s+/g, " ").trim().slice(0, 24);
  return name || "My puzzle";
}

export function defaultPuzzleName(fileName: string): string {
  const stripped = fileName.replace(/\.[a-z0-9]{1,8}$/i, "").replace(/[_-]+/g, " ").trim();
  return normalizePuzzleName(stripped);
}

async function readStored(id: string): Promise<StoredPuzzle | null> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(PHOTO_LIBRARY_STORE, "readonly").objectStore(PHOTO_LIBRARY_STORE).get(id));
    return isStoredPuzzle(result) ? result : null;
  } finally {
    db.close();
  }
}

export async function listLibrary(): Promise<LibraryPuzzle[]> {
  const db = await openDb();
  try {
    const result = await requestToPromise(db.transaction(PHOTO_LIBRARY_STORE, "readonly").objectStore(PHOTO_LIBRARY_STORE).getAll());
    if (!Array.isArray(result)) return [];
    return result
      .filter(isStoredPuzzle)
      .map(toMeta)
      .sort((left, right) => right.createdAt - left.createdAt || left.name.localeCompare(right.name));
  } finally {
    db.close();
  }
}

export async function libraryImage(id: string): Promise<Blob | null> {
  const stored = await readStored(id);
  return stored?.image ?? null;
}

export async function saveLibraryPuzzle(
  name: string,
  picture: Picture,
  options?: { id?: string; createdAt?: number },
): Promise<LibraryPuzzle> {
  const id = options?.id ?? createScoreId();
  let createdAt = options?.createdAt ?? Date.now();
  if (options?.id && options.createdAt === undefined) {
    const previous = await readStored(options.id);
    if (previous) createdAt = previous.createdAt;
  }
  const image = await canvasToJpegBlob(picture.canvas);
  const stored: StoredPuzzle = {
    id,
    name: normalizePuzzleName(name),
    createdAt,
    width: picture.canvas.width,
    height: picture.canvas.height,
    image,
  };
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(PHOTO_LIBRARY_STORE, "readwrite").objectStore(PHOTO_LIBRARY_STORE).put(stored, id));
  } finally {
    db.close();
  }
  return toMeta(stored);
}

export async function renameLibraryPuzzle(id: string, name: string): Promise<LibraryPuzzle | null> {
  const stored = await readStored(id);
  if (!stored) return null;
  const next = { ...stored, name: normalizePuzzleName(name) };
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(PHOTO_LIBRARY_STORE, "readwrite").objectStore(PHOTO_LIBRARY_STORE).put(next, id));
  } finally {
    db.close();
  }
  return toMeta(next);
}

export async function deleteLibraryPuzzle(id: string): Promise<void> {
  const db = await openDb();
  try {
    await requestToPromise(db.transaction(PHOTO_LIBRARY_STORE, "readwrite").objectStore(PHOTO_LIBRARY_STORE).delete(id));
  } finally {
    db.close();
  }
}

export async function openLibraryPuzzle(id: string): Promise<OpenedPuzzle | null> {
  const stored = await readStored(id);
  if (!stored) return null;
  const picture = await pictureFromBlob(stored.image, stored.name);
  return { puzzle: toMeta(stored), picture };
}
