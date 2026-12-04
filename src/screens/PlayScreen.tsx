import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Celebration } from "../components/Celebration";
import { FunNamePicker } from "../components/FunNamePicker";
import { JigsawBoard } from "../components/JigsawBoard";
import { LeaveDialog } from "../components/LeaveDialog";
import { SlidingBoard } from "../components/SlidingBoard";
import { SoundButton } from "../components/SoundButton";
import { funPlayerByName } from "../funNames";
import { buildJigsaw } from "../jigsaw";
import { gentleHintNote } from "../hint";
import { describeLayout, type Layout } from "../layouts";
import { pictureDataUrl, type Picture } from "../picture";
import { createScoreId, formatClock, scorePuzzle } from "../score";
import { downloadCanvas, renderSheet } from "../sheet";
import { mixTiles } from "../sliding";
import { playTone, triggerCelebration, type CelebrationVisual } from "../sound";
import type { JigsawProgress, LibraryPuzzle, SavedGame } from "../storage";
import { KID_STORAGE_MESSAGE, addScore, rememberGame, saveGame, saveLibraryPuzzle, updateScoreName } from "../storage";
import type { PuzzleKind } from "../types";
import { assertNever } from "../types";

type PlayScreenProps = {
  picture: Picture;
  pictureId: string | null;
  puzzleId: string;
  kind: PuzzleKind;
  layout: Layout;
  seed: number;
  resume: SavedGame | null;
  playerName: string;
  onPlayerName: (name: string) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onNewPicture: () => void;
  onChangeCount: () => void;
  onPlayAgain: () => void;
  onScoreboard: (game: SavedGame) => void;
};

function libraryPuzzleFromGame(game: SavedGame): LibraryPuzzle | null {
  if (!game.pictureId || !game.puzzleId) return null;
  return {
    id: game.puzzleId,
    pictureId: game.pictureId,
    name: game.name,
    kind: game.kind,
    cols: game.cols,
    rows: game.rows,
    seed: game.seed,
    won: game.won,
    moves: game.moves ?? 0,
    elapsedMs: game.elapsedMs ?? 0,
    savedAt: game.savedAt ?? Date.now(),
    ...(game.playerName ? { playerName: game.playerName } : {}),
    ...(game.jigsaw ? { jigsaw: game.jigsaw } : {}),
    ...(game.sliding ? { sliding: game.sliding } : {}),
  };
}

async function storeProgress(game: SavedGame): Promise<void> {
  await saveGame(game);
  const puzzle = libraryPuzzleFromGame(game);
  if (puzzle) await saveLibraryPuzzle(puzzle);
}

export function PlayScreen({
  picture,
  pictureId,
  puzzleId,
  kind,
  layout,
  seed,
  resume,
  playerName,
  onPlayerName,
  soundOn,
  onToggleSound,
  onNewPicture,
  onChangeCount,
  onPlayAgain,
  onScoreboard,
}: PlayScreenProps) {
  const dataUrl = useMemo(() => pictureDataUrl(picture), [picture]);
  const jigsaw = useMemo(
    () => (kind === "jigsaw" ? buildJigsaw(picture, layout, seed) : null),
    [kind, layout, picture, seed],
  );
  const startingTiles = useMemo(
    () => (kind === "sliding" ? mixTiles(layout, seed) : null),
    [kind, layout, seed],
  );
  const resumeMatches =
    resume !== null && resume.kind === kind && resume.cols === layout.cols && resume.rows === layout.rows && resume.seed === seed;
  const freshJigsaw: JigsawProgress =
    resumeMatches && resume.jigsaw ? resume.jigsaw : { placed: [], tray: jigsaw?.tray ?? [] };
  const freshTiles = resumeMatches && resume.sliding ? resume.sliding.tiles : (startingTiles ?? []);
  const resumedMoves = resumeMatches ? (resume.moves ?? 0) : 0;
  const resumedElapsed = resumeMatches ? (resume.elapsedMs ?? 0) : 0;
  const resumedScoreId = resumeMatches ? (resume.scoreId ?? null) : null;

  const [jigsawProgress, setJigsawProgress] = useState<JigsawProgress>(freshJigsaw);
  const [slidingTiles, setSlidingTiles] = useState<number[]>(freshTiles);
  const [won, setWon] = useState(resumeMatches ? resume.won : false);
  const [moves, setMoves] = useState(resumedMoves);
  const [elapsedMs, setElapsedMs] = useState(resumedElapsed);
  const [scoreId, setScoreId] = useState<string | null>(resumedScoreId);
  const [saveRequest, setSaveRequest] = useState(0);
  const [sessionSeed, setSessionSeed] = useState(seed);
  const [celebration, setCelebration] = useState<CelebrationVisual | "off">("off");
  const [hintToken, setHintToken] = useState(0);
  const [hintNote, setHintNote] = useState<string | null>(null);
  const [namesOpen, setNamesOpen] = useState(playerName.trim().length === 0);
  const [leaveChoice, setLeaveChoice] = useState<null | "picture" | "count">(null);
  if (sessionSeed !== seed) {
    setSessionSeed(seed);
    setJigsawProgress(freshJigsaw);
    setSlidingTiles(freshTiles);
    setWon(resumeMatches ? resume.won : false);
    setMoves(resumedMoves);
    setElapsedMs(resumedElapsed);
    setScoreId(resumedScoreId);
    setSaveRequest(0);
    setCelebration("off");
    setNamesOpen(playerName.trim().length === 0);
    setLeaveChoice(null);
  }
  const celebrated = useRef(resumeMatches && resume.won);
  const freshWin = useRef(false);
  const recording = useRef(false);
  const seenSeed = useRef(seed);
  const originRef = useRef<number | null>(null);
  const elapsedRef = useRef(elapsedMs);
  const movesRef = useRef(moves);
  const wonRef = useRef(won);
  const scoredName = useRef<string | null>(null);
  const scoreSave = useRef<Promise<void> | null>(null);
  const resultRef = useRef<{ moves: number; elapsedMs: number } | null>(
    resumeMatches && resume.won ? { moves: resumedMoves, elapsedMs: resumedElapsed } : null,
  );
  if (seenSeed.current !== seed) {
    seenSeed.current = seed;
    celebrated.current = resumeMatches && resume.won;
    freshWin.current = false;
    recording.current = false;
    scoredName.current = null;
    scoreSave.current = null;
    resultRef.current = resumeMatches && resume.won ? { moves: resumedMoves, elapsedMs: resumedElapsed } : null;
  }
  const [notice, setNotice] = useState<string | null>(null);
  const [printUrl, setPrintUrl] = useState<string | null>(null);
  const [printNonce, setPrintNonce] = useState(0);
  elapsedRef.current = elapsedMs;
  movesRef.current = moves;
  wonRef.current = won;

  const trimmedName = playerName.trim();
  const shownMoves = resultRef.current?.moves ?? moves;
  const shownElapsed = resultRef.current?.elapsedMs ?? elapsedMs;
  const points = scorePuzzle({ pieceCount: layout.count, kind, moves: shownMoves, elapsedMs: shownElapsed });

  const latestGame = useRef<SavedGame | null>(null);
  latestGame.current = {
    version: 1,
    name: picture.name,
    dataUrl,
    kind,
    cols: layout.cols,
    rows: layout.rows,
    seed,
    won,
    moves,
    elapsedMs,
    ...(trimmedName ? { playerName: trimmedName } : {}),
    ...(scoreId ? { scoreId } : {}),
    ...(pictureId ? { pictureId } : {}),
    puzzleId,
    ...(kind === "jigsaw" ? { jigsaw: jigsawProgress } : { sliding: { tiles: slidingTiles } }),
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const game = latestGame.current;
      if (!game) return;
      void storeProgress(game).catch(() => {
        setNotice(KID_STORAGE_MESSAGE);
      });
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [dataUrl, elapsedMs, jigsawProgress, kind, layout.cols, layout.rows, moves, picture.name, pictureId, puzzleId, scoreId, seed, slidingTiles, trimmedName, won]);

  useEffect(() => {
    const flush = () => {
      const game = latestGame.current;
      if (!game) return;
      try {
        rememberGame(game);
      } catch {
        // A very large picture still uses the database copy.
      }
      void storeProgress(game).catch(() => undefined);
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  useEffect(() => {
    if (won) return;
    const origin = Date.now() - elapsedRef.current;
    originRef.current = origin;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - origin);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionSeed, won]);

  const rememberScore = (name: string) => {
    if (recording.current) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    recording.current = true;
    const id = createScoreId();
    const movesAtWin = resultRef.current?.moves ?? movesRef.current;
    const elapsedAtWin = resultRef.current?.elapsedMs ?? elapsedRef.current;
    const entry = {
      id,
      name: trimmed,
      score: scorePuzzle({ pieceCount: layout.count, kind, moves: movesAtWin, elapsedMs: elapsedAtWin }),
      kind,
      pieceCount: layout.count,
      moves: movesAtWin,
      elapsedMs: elapsedAtWin,
      savedAt: Date.now(),
    };
    scoreSave.current = addScore(entry)
      .then(() => {
        scoredName.current = trimmed;
        setScoreId(id);
      })
      .catch(() => {
        recording.current = false;
        setNotice(KID_STORAGE_MESSAGE);
      });
  };
  const rememberScoreRef = useRef(rememberScore);
  rememberScoreRef.current = rememberScore;

  useEffect(() => {
    if (!won || scoreId) return;
    if (!freshWin.current && saveRequest === 0) return;
    rememberScoreRef.current(trimmedName);
  }, [saveRequest, scoreId, trimmedName, won]);

  useEffect(() => {
    if (!scoreId || !trimmedName || scoredName.current === trimmedName) return;
    try {
      updateScoreName(scoreId, trimmedName);
      scoredName.current = trimmedName;
    } catch {
      setNotice(KID_STORAGE_MESSAGE);
    }
  }, [scoreId, trimmedName]);

  const sheet = () =>
    renderSheet({
      picture,
      kind,
      layout,
      pieces: jigsaw?.pieces,
      tray: jigsaw?.tray,
      tiles: startingTiles ?? undefined,
    });

  const leave = async (go: () => void | Promise<void>) => {
    const game = latestGame.current;
    if (game) {
      try {
        await storeProgress(game);
      } catch {
        setNotice(KID_STORAGE_MESSAGE);
      }
    }
    await scoreSave.current;
    await go();
  };

  const onSaveProgress = () => {
    const game = latestGame.current;
    if (!game) return;
    setNotice("Saving your progress…");
    void storeProgress(game)
      .then(() => setNotice("Progress saved. You can continue this puzzle later."))
      .catch(() => setNotice(KID_STORAGE_MESSAGE));
  };

  const onSavePicture = () => {
    setNotice("Saving the piece picture…");
    void downloadCanvas(sheet(), "picture-puzzle.png")
      .then(() => setNotice("Saved a picture of the pieces."))
      .catch(() => setNotice("The piece picture could not be saved."));
  };

  const onPrint = () => {
    setPrintNonce((value) => value + 1);
    setPrintUrl(sheet().toDataURL("image/png"));
  };

  const celebrate = () => {
    if (celebrated.current) return;
    celebrated.current = true;
    freshWin.current = true;
    const elapsedAtWin = originRef.current !== null ? Date.now() - originRef.current : elapsedRef.current;
    resultRef.current = { moves: movesRef.current, elapsedMs: elapsedAtWin };
    setElapsedMs(elapsedAtWin);
    setWon(true);
    setNamesOpen(false);
    setCelebration(triggerCelebration(soundOn));
    rememberScoreRef.current(playerName);
  };

  const onName = (value: string) => {
    onPlayerName(value.slice(0, 24));
    if (value.trim()) setNamesOpen(false);
  };

  const openScoreboard = () => {
    const game = latestGame.current;
    if (!game) return;
    void leave(() => onScoreboard(game));
  };

  const askLeave = (choice: "picture" | "count") => {
    if (wonRef.current) {
      if (choice === "picture") {
        void leave(onNewPicture);
        return;
      }
      if (choice === "count") {
        void leave(onChangeCount);
        return;
      }
      const finished: never = choice;
      throw new Error(`Unknown leave ${String(finished)}`);
    }
    setLeaveChoice(choice);
  };

  const keepScore = () => {
    if (!trimmedName) {
      setNotice("Pick a fun name to keep this star and these points.");
      return;
    }
    setSaveRequest((value) => value + 1);
  };

  const placedCount = jigsawProgress.placed.length;
  const progress =
    kind === "jigsaw"
      ? `${placedCount} of ${layout.count} pieces`
      : won
        ? "All pictures are in place"
        : "Slide the pictures";
  const playingAs = funPlayerByName(playerName);

  return (
    <div className="shell play-shell">
      <div className="play-header">
        <button type="button" className="header-button" onClick={() => askLeave("picture")}>
          New picture
        </button>
        <h1 tabIndex={-1}>{kind === "jigsaw" ? "Jigsaw" : "Sliding"}</h1>
        {won ? null : (
          <div className="player-bar">
            {namesOpen ? null : (
              <button type="button" className="player-chip" onClick={() => setNamesOpen(true)}>
                <span className="fun-avatar" aria-hidden="true">
                  {playingAs?.picture ?? "★"}
                </span>
                <span className="player-chip-name">{playingAs?.name ?? "Pick a fun name"}</span>
                <span className="chip-action">Change</span>
              </button>
            )}
          </div>
        )}
        <div className="header-actions">
          <SoundButton on={soundOn} onToggle={onToggleSound} />
          <button type="button" className="header-button" aria-label="Save progress" onClick={onSaveProgress}>
            Save
          </button>
          <div className="header-extra">
            <button type="button" className="header-button" onClick={onSavePicture}>
              Save picture
            </button>
            <button type="button" className="header-button" onClick={onPrint}>
              Print
            </button>
          </div>
          <details className="more-tools">
            <summary>More</summary>
            <button type="button" className="header-button" onClick={onSavePicture}>
              Save picture
            </button>
            <button type="button" className="header-button" onClick={onPrint}>
              Print
            </button>
          </details>
        </div>
      </div>
      {notice ? (
        <p className="status-line" role="status">
          {notice}
        </p>
      ) : null}
      {won || !namesOpen ? null : (
        <div className="player-bar player-bar-open">
          <FunNamePicker variant="row" name={playerName} onName={onName} />
        </div>
      )}
      {won ? (
        <section className="win-banner" data-celebration={celebration}>
          <Celebration mode={celebration} />
          <h2>Hooray! You did it!</h2>
          <p className="star-line">
            <span aria-hidden="true">★</span> 1 star
          </p>
          <p>
            {points.toLocaleString()} points · {shownMoves} {shownMoves === 1 ? "move" : "moves"} · {formatClock(shownElapsed)}
          </p>
          <FunNamePicker variant="row" name={playerName} onName={onName} />
          {scoreId ? (
            <p>Saved for {trimmedName}. Stars and points stay on this computer.</p>
          ) : (
            <p>Pick a fun name to keep this star and these points.</p>
          )}
          <div className="win-actions">
            {scoreId ? null : (
              <button type="button" className="action light" onClick={keepScore}>
                Save star and points
              </button>
            )}
            <button type="button" className="action light" onClick={openScoreboard}>
              Scoreboard
            </button>
            <button type="button" className="action light" onClick={onPlayAgain}>
              Play again
            </button>
            <button type="button" className="action light" onClick={() => askLeave("count")}>
              Another number
            </button>
            <button type="button" className="action light" onClick={() => askLeave("picture")}>
              New picture
            </button>
          </div>
        </section>
      ) : null}
      <div className="play-layout">
        <aside className="guide">
          <img src={dataUrl} alt="Guide showing the whole photo" />
          <div>
            <p>{progress}</p>
            <p className="hint">
              {formatClock(shownElapsed)} · {shownMoves} {shownMoves === 1 ? "move" : "moves"}
            </p>
            <p className="hint layout-note">{describeLayout(layout)}</p>
            {hintNote && !won ? <p className="status-line play-note">{hintNote}</p> : null}
            <button
              type="button"
              className="action hint-button"
              onClick={() => {
                playTone("hint", soundOn);
                setHintNote(gentleHintNote(kind));
                setHintToken((token) => token + 1);
              }}
            >
              Gentle hint
            </button>
          </div>
        </aside>
        {kind === "jigsaw" && jigsaw ? (
          <JigsawBoard
            key={`jigsaw-${seed}`}
            pieces={jigsaw.pieces}
            cols={layout.cols}
            rows={layout.rows}
            initial={freshJigsaw}
            soundOn={soundOn}
            hintToken={hintToken}
            onChange={setJigsawProgress}
            onMove={() => {
              if (wonRef.current) return;
              setMoves((count) => count + 1);
            }}
            onWin={celebrate}
          />
        ) : null}
        {kind === "sliding" && startingTiles ? (
          <SlidingBoard
            key={`sliding-${seed}`}
            pictureUrl={dataUrl}
            aspect={picture.canvas.width / picture.canvas.height}
            cols={layout.cols}
            rows={layout.rows}
            initialTiles={freshTiles}
            soundOn={soundOn}
            hintToken={hintToken}
            onChange={setSlidingTiles}
            onMove={() => {
              if (wonRef.current) return;
              setMoves((count) => count + 1);
            }}
            onWin={celebrate}
          />
        ) : null}
        {kind === "jigsaw" || kind === "sliding" ? null : assertNever(kind)}
      </div>
      {printUrl
        ? createPortal(
            <div className="print-root">
              <img
                key={printNonce}
                src={printUrl}
                alt="Puzzle pieces to print"
                onLoad={() => window.print()}
              />
            </div>,
            document.body,
          )
        : null}
      {leaveChoice ? (
        <LeaveDialog
          onStay={() => setLeaveChoice(null)}
          onLeave={() => {
            const choice = leaveChoice;
            setLeaveChoice(null);
            if (choice === "picture") {
              void leave(onNewPicture);
              return;
            }
            if (choice === "count") {
              void leave(onChangeCount);
              return;
            }
            const unexpected: never = choice;
            throw new Error(`Unknown leave ${String(unexpected)}`);
          }}
        />
      ) : null}
    </div>
  );
}

