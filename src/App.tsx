import { useCallback, useEffect, useState } from "react";
import type { Layout } from "./layouts";
import { layoutForCount } from "./layouts";
import { newSeed } from "./random";
import { photosFromFileList, pickCameraFolder, scanNote, type PhotoFile } from "./photos";
import { pictureBlob, pictureDataUrl, pictureFromBlob, pictureFromDataUrl, type Picture } from "./picture";
import { createScoreId } from "./score";
import { drawSamplePicture } from "./sample";
import { loadStarterPicture } from "./starters";
import { CropScreen } from "./screens/CropScreen";
import { GalleryScreen } from "./screens/GalleryScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { ScoreboardScreen } from "./screens/ScoreboardScreen";
import { SetupScreen } from "./screens/SetupScreen";
import {
  activePlayer,
  ANIMAL_PRESETS,
  loadActivePlayerId,
  loadPlayers,
  makePresetPlayer,
  saveActivePlayerId,
  savePlayers,
  type Player,
} from "./players";
import {
  BACKUP_OPEN_MESSAGE,
  KID_STORAGE_MESSAGE,
  clearGame,
  deleteLibraryPuzzle,
  deletePicture,
  exportBackup,
  importBackup,
  keepDataOnThisComputer,
  listLibraryPuzzles,
  listPictures,
  loadGame,
  loadPlayerName,
  savePicture,
  savePlayerName,
  type LibraryPuzzle,
  type SavedGame,
  type SavedPicture,
} from "./storage";
import { applyTheme, loadTheme, saveTheme } from "./themes";
import type { PuzzleKind } from "./types";
import { assertNever } from "./types";

const SOUND_KEY = "picture-puzzle-sound";

type Screen =
  | { name: "home" }
  | { name: "scores"; returnGame: SavedGame | null }
  | { name: "gallery"; photos: PhotoFile[]; note: string | null }
  | { name: "crop"; picture: Picture }
  | { name: "setup"; picture: Picture; pictureId: string | null }
  | {
      name: "play";
      picture: Picture;
      pictureId: string | null;
      puzzleId: string;
      kind: PuzzleKind;
      layout: Layout;
      seed: number;
      resume: SavedGame | null;
    };

function readSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

function resumeFromPuzzle(puzzle: LibraryPuzzle, dataUrl: string): SavedGame {
  return {
    version: 1,
    name: puzzle.name,
    dataUrl,
    kind: puzzle.kind,
    cols: puzzle.cols,
    rows: puzzle.rows,
    seed: puzzle.seed,
    won: puzzle.won,
    moves: puzzle.moves,
    elapsedMs: puzzle.elapsedMs,
    pictureId: puzzle.pictureId,
    puzzleId: puzzle.id,
    savedAt: puzzle.savedAt,
    ...(puzzle.playerName ? { playerName: puzzle.playerName } : {}),
    ...(puzzle.jigsaw ? { jigsaw: puzzle.jigsaw } : {}),
    ...(puzzle.sliding ? { sliding: puzzle.sliding } : {}),
  };
}

function friendlyBackupError(error: unknown): string {
  if (error instanceof Error && (error.message === BACKUP_OPEN_MESSAGE || error.message === KID_STORAGE_MESSAGE)) {
    return error.message;
  }
  return BACKUP_OPEN_MESSAGE;
}

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [soundOn, setSoundOn] = useState(readSound);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [pictures, setPictures] = useState<SavedPicture[]>([]);
  const [puzzles, setPuzzles] = useState<LibraryPuzzle[]>([]);
  const [players, setPlayers] = useState<Player[]>(loadPlayers);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(loadActivePlayerId);
  const [playerName, setPlayerName] = useState(() => activePlayer(loadPlayers(), loadActivePlayerId())?.nickname ?? loadPlayerName());
  const [themeId, setThemeId] = useState(loadTheme);
  const currentPlayer = activePlayer(players, activePlayerId);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    } catch {
      // The sound choice can stay in memory when storage is blocked.
    }
  }, [soundOn]);

  useEffect(() => {
    savePlayerName(playerName);
  }, [playerName]);

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    saveActivePlayerId(activePlayerId);
    const player = activePlayer(players, activePlayerId);
    if (player) setPlayerName(player.nickname);
  }, [activePlayerId, players]);

  useEffect(() => {
    applyTheme(themeId);
    saveTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    keepDataOnThisComputer();
  }, []);

  const refreshSaved = useCallback(() => {
    void loadGame()
      .then((game) => setSaved(game))
      .catch(() => setSaved(null));
  }, []);

  const refreshLibrary = useCallback(() => {
    void Promise.allSettled([listPictures(), listLibraryPuzzles()]).then(([pictureResult, puzzleResult]) => {
      setPictures(pictureResult.status === "fulfilled" ? pictureResult.value : []);
      setPuzzles(puzzleResult.status === "fulfilled" ? puzzleResult.value : []);
      if (pictureResult.status === "rejected" || puzzleResult.status === "rejected") {
        setError(KID_STORAGE_MESSAGE);
        return;
      }
      setError((current) => (current === KID_STORAGE_MESSAGE ? null : current));
    });
  }, []);

  useEffect(() => {
    refreshSaved();
    refreshLibrary();
  }, [refreshLibrary, refreshSaved, screen.name]);

  const rememberPicture = useCallback(async (picture: Picture, existingId: string | null = null) => {
    if (existingId) return existingId;
    try {
      if (picture.name === "Sample picture") {
        const existing = (await listPictures()).find((item) => item.name === "Sample picture");
        if (existing) return existing.id;
      }
      const stored = await savePicture({ name: picture.name, blob: await pictureBlob(picture) });
      return stored.id;
    } catch {
      setError(KID_STORAGE_MESSAGE);
      return null;
    }
  }, []);

  const openPicture = useCallback(async (file: File) => {
    setError(null);
    setNotice(null);
    setBusy("Opening your picture…");
    try {
      const picture = await pictureFromBlob(file, file.name);
      setScreen({ name: "crop", picture });
    } catch {
      setError("That photo could not be opened. Try a JPEG, PNG, or WebP picture.");
    } finally {
      setBusy(null);
    }
  }, [rememberPicture]);

  const onCamera = useCallback(async () => {
    setError(null);
    setNotice(null);
    setBusy("Looking at the camera card…");
    try {
      const scan = await pickCameraFolder();
      if (!scan) return;
      setScreen({ name: "gallery", photos: scan.photos, note: scanNote(scan) });
    } catch {
      setError("The camera card could not be opened. You can pick one photo instead.");
    } finally {
      setBusy(null);
    }
  }, []);

  const onFolderFiles = useCallback((files: File[]) => {
    const scan = photosFromFileList(files);
    setError(null);
    setNotice(null);
    setScreen({ name: "gallery", photos: scan.photos, note: scanNote(scan) });
  }, []);

  const onSample = useCallback(() => {
    setError(null);
    setNotice(null);
    const picture = drawSamplePicture();
    setBusy("Saving your picture…");
    void rememberPicture(picture).then((pictureId) => {
      setBusy(null);
      setScreen({ name: "setup", picture, pictureId });
    });
  }, [rememberPicture]);

  const onStarter = useCallback(
    (id: string) => {
      setError(null);
      setNotice(null);
      setBusy("Opening the picture…");
      void loadStarterPicture(id)
        .then(async (picture) => {
          const pictureId = await rememberPicture(picture);
          setScreen({ name: "setup", picture, pictureId });
        })
        .catch(() => setError("That picture could not be opened."))
        .finally(() => setBusy(null));
    },
    [rememberPicture],
  );

  const openSaved = useCallback(
    async (game: SavedGame) => {
      setError(null);
      setNotice(null);
      setBusy("Opening your saved puzzle…");
      try {
        const picture = await pictureFromDataUrl(game.dataUrl, game.name);
        const pictureId = await rememberPicture(picture, game.pictureId ?? null);
        const puzzleId = game.puzzleId ?? createScoreId();
        setScreen({
          name: "play",
          picture,
          pictureId,
          puzzleId,
          kind: game.kind,
          layout: layoutForCount(game.cols * game.rows),
          seed: game.seed,
          resume: {
            ...game,
            puzzleId,
            ...(pictureId ? { pictureId } : {}),
          },
        });
      } catch {
        setError("The saved puzzle could not be opened.");
        setScreen({ name: "home" });
      } finally {
        setBusy(null);
      }
    },
    [rememberPicture],
  );

  const onContinue = useCallback(() => {
    if (!saved) return;
    void openSaved(saved);
  }, [openSaved, saved]);

  const onOpenLibraryPicture = useCallback(async (stored: SavedPicture) => {
    setError(null);
    setNotice(null);
    setBusy("Opening your picture…");
    try {
      const picture = await pictureFromBlob(stored.blob, stored.name);
      setScreen({ name: "setup", picture, pictureId: stored.id });
    } catch {
      setError("That photo could not be opened. Try a JPEG, PNG, or WebP picture.");
    } finally {
      setBusy(null);
    }
  }, []);

  const onOpenLibraryPuzzle = useCallback(
    async (puzzle: LibraryPuzzle) => {
      const stored = pictures.find((picture) => picture.id === puzzle.pictureId);
      if (!stored) {
        setError("That puzzle's picture could not be opened.");
        return;
      }
      setError(null);
      setNotice(null);
      setBusy("Opening your saved puzzle…");
      try {
        const picture = await pictureFromBlob(stored.blob, stored.name);
        if (puzzle.won) {
          setScreen({ name: "setup", picture, pictureId: stored.id });
          return;
        }
        setScreen({
          name: "play",
          picture,
          pictureId: stored.id,
          puzzleId: puzzle.id,
          kind: puzzle.kind,
          layout: layoutForCount(puzzle.cols * puzzle.rows),
          seed: puzzle.seed,
          resume: resumeFromPuzzle(puzzle, pictureDataUrl(picture)),
        });
      } catch {
        setError("The saved puzzle could not be opened.");
      } finally {
        setBusy(null);
      }
    },
    [pictures],
  );

  const onDeletePicture = useCallback(
    (id: string) => {
      setNotice(null);
      void deletePicture(id)
        .then(() => {
          refreshLibrary();
          refreshSaved();
        })
        .catch(() => setError(KID_STORAGE_MESSAGE));
    },
    [refreshLibrary, refreshSaved],
  );

  const onExport = useCallback(() => {
    setError(null);
    void exportBackup()
      .then((json) => {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "picture-puzzle-backup.json";
        link.click();
        URL.revokeObjectURL(url);
        setNotice("A backup file was saved. A grown-up can keep that file.");
      })
      .catch(() => setError(KID_STORAGE_MESSAGE));
  }, []);

  const onImport = useCallback(
    (file: File) => {
      setError(null);
      setNotice(null);
      void file
        .text()
        .then((json) => importBackup(json))
        .then(() => {
          refreshLibrary();
          refreshSaved();
          setPlayers(loadPlayers());
          setActivePlayerId(loadActivePlayerId());
          setPlayerName(activePlayer(loadPlayers(), loadActivePlayerId())?.nickname ?? loadPlayerName());
          setNotice("The backup is back on this computer.");
        })
        .catch((importError: unknown) => setError(friendlyBackupError(importError)));
    },
    [refreshLibrary, refreshSaved],
  );

  const onForget = useCallback(() => {
    const puzzleId = saved?.puzzleId;
    void clearGame()
      .then(async () => {
        if (puzzleId) await deleteLibraryPuzzle(puzzleId);
        setSaved(null);
        refreshLibrary();
      })
      .catch(() => setError("The saved puzzle could not be removed."));
  }, [refreshLibrary, saved]);

  const focusHeading = screen.name;

  useEffect(() => {
    document.querySelector("h1")?.focus();
  }, [focusHeading]);

  if (screen.name === "home") {
    return (
      <HomeScreen
        saved={saved}
        pictures={pictures}
        puzzles={puzzles}
        playerName={playerName}
        players={players}
        activePlayerId={currentPlayer?.id ?? null}
        onSelectPlayer={setActivePlayerId}
        onAddPlayer={(presetId) => {
          const preset = ANIMAL_PRESETS.find((item) => item.id === presetId);
          if (!preset) return;
          if (players.some((player) => player.nickname === preset.name)) return;
          const player = makePresetPlayer(preset);
          setPlayers((current) => [...current, player]);
          setActivePlayerId(player.id);
        }}
        busy={busy}
        error={error}
        notice={notice}
        onCamera={() => void onCamera()}
        onFolderFiles={onFolderFiles}
        onPhoto={(file) => void openPicture(file)}
        onSample={onSample}
        onStarter={onStarter}
        onContinue={() => void onContinue()}
        onForget={onForget}
        onOpenPicture={(picture) => void onOpenLibraryPicture(picture)}
        onOpenPuzzle={(puzzle) => void onOpenLibraryPuzzle(puzzle)}
        onDeletePicture={onDeletePicture}
        onScoreboard={() => setScreen({ name: "scores", returnGame: null })}
        onExport={onExport}
        onImport={onImport}
        themeId={themeId}
        onTheme={setThemeId}
      />
    );
  }

  if (screen.name === "scores") {
    const returnGame = screen.returnGame;
    return (
      <ScoreboardScreen
        backLabel={returnGame ? "Back to puzzle" : "Back"}
        onBack={() => {
          if (returnGame) {
            void openSaved(returnGame);
            return;
          }
          setScreen({ name: "home" });
        }}
      />
    );
  }

  if (screen.name === "crop") {
    return (
      <CropScreen
        picture={screen.picture}
        busy={busy}
        onBack={() => setScreen({ name: "home" })}
        onReady={(picture) => {
          setBusy("Saving your picture…");
          void rememberPicture(picture).then((pictureId) => {
            setBusy(null);
            setScreen({ name: "setup", picture, pictureId });
          });
        }}
      />
    );
  }

  if (screen.name === "gallery") {
    return (
      <GalleryScreen
        photos={screen.photos}
        note={screen.note}
        onBack={() => setScreen({ name: "home" })}
        onPick={(photo) => void openPicture(photo.file)}
      />
    );
  }

  if (screen.name === "setup") {
    return (
      <SetupScreen
        picture={screen.picture}
        busy={busy}
        onBack={() => setScreen({ name: "home" })}
        onStart={(kind, layout) => {
          setBusy(null);
          setScreen({
            name: "play",
            picture: screen.picture,
            pictureId: screen.pictureId,
            puzzleId: createScoreId(),
            kind,
            layout,
            seed: newSeed(),
            resume: null,
          });
        }}
      />
    );
  }

  if (screen.name === "play") {
    return (
      <PlayScreen
        picture={screen.picture}
        pictureId={screen.pictureId}
        puzzleId={screen.puzzleId}
        kind={screen.kind}
        layout={screen.layout}
        seed={screen.seed}
        resume={screen.resume}
        playerName={playerName}
        playerId={currentPlayer?.id ?? null}
        playerEmoji={currentPlayer?.emoji ?? null}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((value) => !value)}
        onNewPicture={() => setScreen({ name: "home" })}
        onChangeCount={() => setScreen({ name: "setup", picture: screen.picture, pictureId: screen.pictureId })}
        onScoreboard={(game) => setScreen({ name: "scores", returnGame: game })}
        onPlayAgain={() =>
          setScreen({
            name: "play",
            picture: screen.picture,
            pictureId: screen.pictureId,
            puzzleId: createScoreId(),
            kind: screen.kind,
            layout: screen.layout,
            seed: newSeed(),
            resume: null,
          })
        }
      />
    );
  }

  return assertNever(screen);
}
