import { useCallback, useEffect, useState } from "react";
import type { Layout } from "./layouts";
import { layoutForCount } from "./layouts";
import { openLibraryPuzzle, saveLibraryPuzzle, type OpenedPuzzle } from "./library";
import { photosFromFileList, pickCameraFolder, scanNote, type PhotoFile } from "./photos";
import { pictureFromBlob, pictureFromDataUrl, type Picture } from "./picture";
import {
  displayName,
  loadActivePlayerId,
  loadPlayers,
  saveActivePlayerId,
  savePlayers,
  type Player,
} from "./players";
import { createScoreId } from "./score";
import { newSeed } from "./random";
import { loadStarterPicture, seedStartersOnce, STARTERS } from "./starters";
import { stopSounds } from "./sound";
import { GalleryScreen } from "./screens/GalleryScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { LeaderboardScreen } from "./screens/LeaderboardScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { SetupScreen } from "./screens/SetupScreen";
import { clearGame, keepDataOnThisComputer, loadGame, renamePlayerScores, savePlayerName, type SavedGame } from "./storage";
import type { PuzzleKind } from "./types";
import { assertNever } from "./types";

const SOUND_KEY = "picture-puzzle-sound";

type Screen =
  | { name: "home" }
  | { name: "library" }
  | { name: "leaderboard"; puzzleId: string | null }
  | { name: "gallery"; photos: PhotoFile[]; note: string | null }
  | { name: "setup"; picture: Picture; puzzleId: string | null; puzzleName: string | null }
  | {
      name: "play";
      picture: Picture;
      puzzleId: string | null;
      puzzleName: string | null;
      kind: PuzzleKind;
      layout: Layout;
      seed: number;
      resume: SavedGame | null;
    };

function readSound(): boolean {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === null) return true;
    return saved === "on";
  } catch {
    return true;
  }
}

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [soundOn, setSoundOn] = useState(readSound);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [players, setPlayers] = useState<Player[]>(loadPlayers);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(loadActivePlayerId);
  const activePlayer = players.find((player) => player.id === activePlayerId) ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    } catch {
      // The sound choice can stay in memory when storage is blocked.
    }
  }, [soundOn]);

  useEffect(() => {
    savePlayers(players);
  }, [players]);

  useEffect(() => {
    saveActivePlayerId(activePlayerId);
    savePlayerName(activePlayer ? displayName(activePlayer) : "");
  }, [activePlayer, activePlayerId]);

  useEffect(() => {
    if (activePlayerId && !players.some((player) => player.id === activePlayerId)) {
      setActivePlayerId(players[0]?.id ?? null);
    }
  }, [activePlayerId, players]);

  useEffect(() => {
    keepDataOnThisComputer();
    void seedStartersOnce().catch(() => undefined);
  }, []);

  const refreshSaved = useCallback(() => {
    void loadGame()
      .then((game) => setSaved(game))
      .catch(() => setSaved(null));
  }, []);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved, screen.name]);

  const reloadPlayers = useCallback(() => {
    setPlayers(loadPlayers());
    setActivePlayerId(loadActivePlayerId());
  }, []);

  const openPicture = useCallback(async (file: File) => {
    setError(null);
    setBusy("Opening your picture…");
    try {
      const picture = await pictureFromBlob(file, file.name);
      setScreen({ name: "setup", picture, puzzleId: null, puzzleName: null });
    } catch {
      setError("That photo could not be opened. Try a JPEG, PNG, or WebP picture.");
    } finally {
      setBusy(null);
    }
  }, []);

  const onCamera = useCallback(async () => {
    setError(null);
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
    setScreen({ name: "gallery", photos: scan.photos, note: scanNote(scan) });
  }, []);

  const onStarter = useCallback(async (id: string) => {
    const starter = STARTERS.find((item) => item.id === id);
    if (!starter) return;
    setError(null);
    setBusy("Opening the puzzle…");
    try {
      const opened = await openLibraryPuzzle(starter.id);
      if (opened) {
        setScreen({
          name: "setup",
          picture: opened.picture,
          puzzleId: opened.puzzle.id,
          puzzleName: opened.puzzle.name,
        });
        return;
      }
      const picture = await loadStarterPicture(starter.id);
      const meta = await saveLibraryPuzzle(starter.name, picture, { id: starter.id, createdAt: starter.createdAt });
      setScreen({ name: "setup", picture, puzzleId: meta.id, puzzleName: meta.name });
    } catch {
      try {
        const picture = await loadStarterPicture(starter.id);
        setScreen({ name: "setup", picture, puzzleId: starter.id, puzzleName: starter.name });
      } catch {
        setError("That puzzle could not be opened.");
      }
    } finally {
      setBusy(null);
    }
  }, []);

  const onContinue = useCallback(async () => {
    if (!saved) return;
    setError(null);
    setBusy("Opening your saved puzzle…");
    try {
      const picture = await pictureFromDataUrl(saved.dataUrl, saved.name);
      setScreen({
        name: "play",
        picture,
        puzzleId: saved.puzzleId ?? null,
        puzzleName: saved.puzzleName ?? null,
        kind: saved.kind,
        layout: layoutForCount(saved.cols * saved.rows),
        seed: saved.seed,
        resume: saved,
      });
    } catch {
      setError("The saved puzzle could not be opened.");
    } finally {
      setBusy(null);
    }
  }, [saved]);

  const onForget = useCallback(() => {
    void clearGame()
      .then(() => setSaved(null))
      .catch(() => setError("The saved puzzle could not be removed."));
  }, []);

  const goHome = useCallback(() => setScreen({ name: "home" }), []);
  const goLibrary = useCallback(() => setScreen({ name: "library" }), []);
  const goLeaderboard = useCallback((puzzleId: string | null) => setScreen({ name: "leaderboard", puzzleId }), []);

  const addPlayer = (emoji: string, nickname: string) => {
    if (players.length >= 8) return;
    const player: Player = { id: createScoreId(), nickname: nickname.replace(/\s+/g, " ").trim().slice(0, 16), emoji };
    setPlayers((current) => [...current, player].slice(0, 8));
    setActivePlayerId(player.id);
  };

  const updatePlayer = (id: string, emoji: string, nickname: string) => {
    const name = nickname.replace(/\s+/g, " ").trim().slice(0, 16);
    setPlayers((current) => current.map((item) => (item.id === id ? { ...item, emoji, nickname: name } : item)));
    renamePlayerScores(id, name || "Friend", emoji);
  };

  const removePlayer = (id: string) => {
    setPlayers((current) => current.filter((item) => item.id !== id));
    setActivePlayerId((current) => (current === id ? null : current));
  };

  const saveCurrentPicture = async (name: string) => {
    if (screen.name !== "setup" && screen.name !== "play") return;
    const picture = screen.picture;
    const existingId = screen.puzzleId;
    const meta = await saveLibraryPuzzle(name, picture, existingId ? { id: existingId } : undefined);
    setScreen((current) => {
      if ((current.name !== "setup" && current.name !== "play") || current.picture !== picture) return current;
      return { ...current, puzzleId: meta.id, puzzleName: meta.name };
    });
  };

  const openSavedPuzzle = (opened: OpenedPuzzle) => {
    setScreen({
      name: "setup",
      picture: opened.picture,
      puzzleId: opened.puzzle.id,
      puzzleName: opened.puzzle.name,
    });
  };

  const focusHeading = screen.name;

  useEffect(() => {
    document.querySelector("h1")?.focus();
  }, [focusHeading]);

  const playerProps = {
    players,
    onSelectPlayer: setActivePlayerId,
    onAddPlayer: addPlayer,
    onUpdatePlayer: updatePlayer,
    onRemovePlayer: removePlayer,
  };

  if (screen.name === "home") {
    return (
      <HomeScreen
        saved={saved}
        activePlayerId={activePlayerId}
        {...playerProps}
        busy={busy}
        error={error}
        onCamera={() => void onCamera()}
        onFolderFiles={onFolderFiles}
        onPhoto={(file) => void openPicture(file)}
        onStarter={(id) => void onStarter(id)}
        onContinue={() => void onContinue()}
        onForget={onForget}
        onLibrary={goLibrary}
        onLeaderboard={() => goLeaderboard(null)}
      />
    );
  }

  if (screen.name === "library") {
    return (
      <LibraryScreen
        onHome={goHome}
        onLeaderboard={goLeaderboard}
        onOpen={openSavedPuzzle}
        onPlayersChanged={reloadPlayers}
      />
    );
  }

  if (screen.name === "leaderboard") {
    return (
      <LeaderboardScreen
        puzzleId={screen.puzzleId}
        players={players}
        onHome={goHome}
        onLibrary={goLibrary}
        onPlayersChanged={reloadPlayers}
      />
    );
  }

  if (screen.name === "gallery") {
    return (
      <GalleryScreen
        photos={screen.photos}
        note={screen.note}
        onBack={goHome}
        onHome={goHome}
        onLibrary={goLibrary}
        onLeaderboard={() => goLeaderboard(null)}
        onPick={(photo) => void openPicture(photo.file)}
      />
    );
  }

  if (screen.name === "setup") {
    return (
      <SetupScreen
        picture={screen.picture}
        busy={busy}
        puzzleId={screen.puzzleId}
        puzzleName={screen.puzzleName}
        onBack={goHome}
        onHome={goHome}
        onLibrary={goLibrary}
        onLeaderboard={() => goLeaderboard(screen.puzzleId)}
        onSave={saveCurrentPicture}
        onStart={(kind, layout) => {
          setBusy(null);
          setScreen({
            name: "play",
            picture: screen.picture,
            puzzleId: screen.puzzleId,
            puzzleName: screen.puzzleName,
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
        kind={screen.kind}
        layout={screen.layout}
        seed={screen.seed}
        resume={screen.resume}
        puzzleId={screen.puzzleId}
        puzzleName={screen.puzzleName}
        player={activePlayer}
        {...playerProps}
        soundOn={soundOn}
        onToggleSound={() =>
          setSoundOn((value) => {
            if (value) stopSounds();
            return !value;
          })
        }
        onNewPicture={goHome}
        onChangeCount={() =>
          setScreen({
            name: "setup",
            picture: screen.picture,
            puzzleId: screen.puzzleId,
            puzzleName: screen.puzzleName,
          })
        }
        onLeaderboard={() => goLeaderboard(screen.puzzleId)}
        onSavePuzzle={saveCurrentPicture}
        onPlayAgain={() =>
          setScreen({
            name: "play",
            picture: screen.picture,
            puzzleId: screen.puzzleId,
            puzzleName: screen.puzzleName,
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
