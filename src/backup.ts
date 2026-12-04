import { libraryImage, listLibrary, normalizePuzzleName, saveLibraryPuzzle, type LibraryPuzzle } from "./library";
import { pictureFromBlob } from "./picture";
import { loadActivePlayerId, loadPlayers, mergePlayerLists, parseStoredPlayer, saveActivePlayerId, savePlayers, type Player } from "./players";
import { isScoreEntry, mergeScoreEntries, type ScoreEntry } from "./score";
import { listScores, storeScores } from "./storage";

export type BackupPuzzle = LibraryPuzzle & {
  image: string;
};

export type BackupFile = {
  version: 1;
  exportedAt: number;
  players: Player[];
  activePlayerId: string | null;
  scores: ScoreEntry[];
  puzzles: BackupPuzzle[];
};

const MAX_PUZZLES = 40;
const MAX_SCORES = 2000;
const MAX_IMAGE_CHARS = 2_500_000;

function parseBackupPuzzle(value: unknown): BackupPuzzle | null {
  if (!value || typeof value !== "object") return null;
  const puzzle = value as Partial<BackupPuzzle>;
  if (typeof puzzle.id !== "string" || puzzle.id.length < 1 || puzzle.id.length > 80) return null;
  if (typeof puzzle.name !== "string") return null;
  if (typeof puzzle.createdAt !== "number" || !Number.isFinite(puzzle.createdAt)) return null;
  if (typeof puzzle.width !== "number" || typeof puzzle.height !== "number") return null;
  if (typeof puzzle.image !== "string" || !puzzle.image.startsWith("data:image/")) return null;
  if (puzzle.image.length > MAX_IMAGE_CHARS) return null;
  return {
    id: puzzle.id,
    name: normalizePuzzleName(puzzle.name),
    createdAt: puzzle.createdAt,
    width: puzzle.width,
    height: puzzle.height,
    image: puzzle.image,
  };
}

export function parseBackup(value: unknown): BackupFile | null {
  if (!value || typeof value !== "object") return null;
  const file = value as Partial<BackupFile>;
  if (file.version !== 1) return null;
  if (!Array.isArray(file.players) || !Array.isArray(file.scores) || !Array.isArray(file.puzzles)) return null;
  const players = file.players
    .map(parseStoredPlayer)
    .filter((player): player is Player => player !== null)
    .slice(0, 8);
  const scores = file.scores.filter(isScoreEntry).slice(0, MAX_SCORES);
  const puzzles: BackupPuzzle[] = [];
  for (const item of file.puzzles) {
    const puzzle = parseBackupPuzzle(item);
    if (!puzzle) continue;
    puzzles.push(puzzle);
    if (puzzles.length >= MAX_PUZZLES) break;
  }
  return {
    version: 1,
    exportedAt: typeof file.exportedAt === "number" ? file.exportedAt : Date.now(),
    players,
    activePlayerId: typeof file.activePlayerId === "string" ? file.activePlayerId : null,
    scores,
    puzzles,
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the picture"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the picture"));
    reader.readAsDataURL(blob);
  });
}

export async function createBackupFile(): Promise<BackupFile> {
  const metas = await listLibrary();
  const puzzles: BackupPuzzle[] = [];
  for (const meta of metas) {
    const image = await libraryImage(meta.id);
    if (!image) continue;
    puzzles.push({ ...meta, image: await blobToDataUrl(image) });
  }
  return {
    version: 1,
    exportedAt: Date.now(),
    players: loadPlayers(),
    activePlayerId: loadActivePlayerId(),
    scores: await listScores(),
    puzzles,
  };
}

export function downloadBackup(file: BackupFile): void {
  const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "picture-puzzle-backup.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export type ImportResult = {
  addedPuzzles: number;
  skippedPuzzles: number;
  scores: number;
  players: number;
};

export async function applyBackup(file: BackupFile): Promise<ImportResult> {
  const players = mergePlayerLists(loadPlayers(), file.players);
  savePlayers(players);
  const active = loadActivePlayerId();
  if (!active && file.activePlayerId && players.some((player) => player.id === file.activePlayerId)) {
    saveActivePlayerId(file.activePlayerId);
  }
  const currentScores = await listScores();
  const scores = mergeScoreEntries(currentScores, file.scores).slice(0, MAX_SCORES);
  await storeScores(scores);

  let addedPuzzles = 0;
  let skippedPuzzles = 0;
  for (const puzzle of file.puzzles) {
    const existing = await libraryImage(puzzle.id);
    if (existing) {
      skippedPuzzles += 1;
      continue;
    }
    const response = await fetch(puzzle.image);
    if (!response.ok) throw new Error("Could not read a picture in the backup");
    const blob = await response.blob();
    const picture = await pictureFromBlob(blob, puzzle.name);
    await saveLibraryPuzzle(puzzle.name, picture, { id: puzzle.id, createdAt: puzzle.createdAt });
    addedPuzzles += 1;
  }

  return {
    addedPuzzles,
    skippedPuzzles,
    scores: scores.length,
    players: players.length,
  };
}
