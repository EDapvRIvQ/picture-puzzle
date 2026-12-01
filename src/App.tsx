import { useCallback, useEffect, useState } from "react";
import type { Layout } from "./layouts";
import { layoutForCount } from "./layouts";
import { newSeed } from "./random";
import { photosFromFileList, pickCameraFolder, scanNote, type PhotoFile } from "./photos";
import { pictureFromBlob, pictureFromDataUrl, type Picture } from "./picture";
import { drawSamplePicture } from "./sample";
import { GalleryScreen } from "./screens/GalleryScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { ScoreboardScreen } from "./screens/ScoreboardScreen";
import { SetupScreen } from "./screens/SetupScreen";
import { clearGame, keepDataOnThisComputer, loadGame, loadPlayerName, savePlayerName, type SavedGame } from "./storage";
import type { PuzzleKind } from "./types";
import { assertNever } from "./types";

const SOUND_KEY = "picture-puzzle-sound";

type Screen =
  | { name: "home" }
  | { name: "scores" }
  | { name: "gallery"; photos: PhotoFile[]; note: string | null }
  | { name: "setup"; picture: Picture }
  | {
      name: "play";
      picture: Picture;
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

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [soundOn, setSoundOn] = useState(readSound);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [playerName, setPlayerName] = useState(loadPlayerName);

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
    keepDataOnThisComputer();
  }, []);

  const refreshSaved = useCallback(() => {
    void loadGame()
      .then((game) => setSaved(game))
      .catch(() => setSaved(null));
  }, []);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved, screen.name]);

  const openPicture = useCallback(async (file: File) => {
    setError(null);
    setBusy("Opening your picture…");
    try {
      const picture = await pictureFromBlob(file, file.name);
      setScreen({ name: "setup", picture });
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

  const onSample = useCallback(() => {
    setError(null);
    setScreen({ name: "setup", picture: drawSamplePicture() });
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

  const focusHeading = screen.name;

  useEffect(() => {
    document.querySelector("h1")?.focus();
  }, [focusHeading]);

  if (screen.name === "home") {
    return (
      <HomeScreen
        saved={saved}
        playerName={playerName}
        onPlayerName={setPlayerName}
        busy={busy}
        error={error}
        onCamera={() => void onCamera()}
        onFolderFiles={onFolderFiles}
        onPhoto={(file) => void openPicture(file)}
        onSample={onSample}
        onContinue={() => void onContinue()}
        onForget={onForget}
        onScoreboard={() => setScreen({ name: "scores" })}
      />
    );
  }

  if (screen.name === "scores") {
    return <ScoreboardScreen onBack={() => setScreen({ name: "home" })} />;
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
        playerName={playerName}
        onPlayerName={setPlayerName}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((value) => !value)}
        onNewPicture={() => setScreen({ name: "home" })}
        onChangeCount={() => setScreen({ name: "setup", picture: screen.picture })}
        onScoreboard={() => setScreen({ name: "scores" })}
        onPlayAgain={() =>
          setScreen({
            name: "play",
            picture: screen.picture,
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
