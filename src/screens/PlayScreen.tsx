import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JigsawBoard } from "../components/JigsawBoard";
import { PlayerBar } from "../components/PlayerBar";
import { SavePuzzleForm } from "../components/SavePuzzleForm";
import { SlidingBoard } from "../components/SlidingBoard";
import { SoundButton } from "../components/SoundButton";
import { WinParty } from "../components/WinParty";
import { CELEBRATION_MS, winTunePlays } from "../celebration";
import { gentleHintNote } from "../hint";
import { buildJigsaw } from "../jigsaw";
import { defaultPuzzleName } from "../library";
import { describeLayout, difficultyLabel, type Layout } from "../layouts";
import { displayName, type Player } from "../players";
import { pictureDataUrl, type Picture } from "../picture";
import { personalBest, type RecordHit } from "../records";
import { createScoreId, formatClock, scorePuzzle, type ScoreEntry } from "../score";
import { downloadCanvas, renderSheet } from "../sheet";
import { mixTiles } from "../sliding";
import { playTone } from "../sound";
import { awardSticker, loadStickers, saveStickers } from "../stickers";
import type { JigsawProgress, SavedGame } from "../storage";
import { addScore, linkScoreToPuzzle, rememberGame, saveGame, savedScores, updateScorePlayer } from "../storage";
import type { PuzzleKind } from "../types";
import { assertNever } from "../types";

type PlayScreenProps = {
  picture: Picture;
  kind: PuzzleKind;
  layout: Layout;
  seed: number;
  resume: SavedGame | null;
  puzzleId: string | null;
  puzzleName: string | null;
  player: Player | null;
  players: Player[];
  onSelectPlayer: (id: string) => void;
  onAddPlayer: (emoji: string, nickname: string) => void;
  onUpdatePlayer: (id: string, emoji: string, nickname: string) => void;
  onRemovePlayer: (id: string) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onNewPicture: () => void;
  onChangeCount: () => void;
  onPlayAgain: () => void;
  onLeaderboard: () => void;
  onSavePuzzle: (name: string) => Promise<void>;
};

export function PlayScreen({
  picture,
  kind,
  layout,
  seed,
  resume,
  puzzleId,
  puzzleName,
  player,
  players,
  onSelectPlayer,
  onAddPlayer,
  onUpdatePlayer,
  onRemovePlayer,
  soundOn,
  onToggleSound,
  onNewPicture,
  onChangeCount,
  onPlayAgain,
  onLeaderboard,
  onSavePuzzle,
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
  const [records, setRecords] = useState<RecordHit | null>(null);
  const [hintToken, setHintToken] = useState(0);
  const [hintNote, setHintNote] = useState<string | null>(null);
  const [sticker, setSticker] = useState<string | null>(null);
  const [party, setParty] = useState(false);
  const [showTime, setShowTime] = useState(readShowTime);
  const [sessionSeed, setSessionSeed] = useState(seed);
  if (sessionSeed !== seed) {
    setSessionSeed(seed);
    setJigsawProgress(freshJigsaw);
    setSlidingTiles(freshTiles);
    setWon(resumeMatches ? resume.won : false);
    setMoves(resumedMoves);
    setElapsedMs(resumedElapsed);
    setScoreId(resumedScoreId);
    setSaveRequest(0);
    setRecords(null);
    setHintToken(0);
    setHintNote(null);
    setSticker(null);
    setParty(false);
  }
  const celebrated = useRef(resumeMatches && resume.won);
  const winRef = useRef<HTMLElement | null>(null);
  const freshWin = useRef(false);
  const recording = useRef(false);
  const seenSeed = useRef(seed);
  const originRef = useRef<number | null>(null);
  const elapsedRef = useRef(elapsedMs);
  const movesRef = useRef(moves);
  const wonRef = useRef(won);
  const scoredSignature = useRef<string | null>(null);
  const linkedPuzzle = useRef<string | null>(null);
  const stickerGiven = useRef(false);
  const resultRef = useRef<{ moves: number; elapsedMs: number } | null>(
    resumeMatches && resume.won ? { moves: resumedMoves, elapsedMs: resumedElapsed } : null,
  );
  if (seenSeed.current !== seed) {
    seenSeed.current = seed;
    celebrated.current = resumeMatches && resume.won;
    freshWin.current = false;
    recording.current = false;
    scoredSignature.current = null;
    linkedPuzzle.current = null;
    stickerGiven.current = false;
    resultRef.current = resumeMatches && resume.won ? { moves: resumedMoves, elapsedMs: resumedElapsed } : null;
  }
  const [notice, setNotice] = useState<string | null>(null);
  const [printUrl, setPrintUrl] = useState<string | null>(null);
  const [printNonce, setPrintNonce] = useState(0);
  elapsedRef.current = elapsedMs;
  movesRef.current = moves;
  wonRef.current = won;

  const playerLabel = player ? displayName(player) : "";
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
    ...(playerLabel ? { playerName: playerLabel } : {}),
    ...(scoreId ? { scoreId } : {}),
    ...(puzzleId ? { puzzleId, puzzleName: puzzleName ?? undefined } : {}),
    ...(kind === "jigsaw" ? { jigsaw: jigsawProgress } : { sliding: { tiles: slidingTiles } }),
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const game = latestGame.current;
      if (!game) return;
      void saveGame(game).catch(() => {
        setNotice("This puzzle could not be saved on the computer.");
      });
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [
    dataUrl,
    elapsedMs,
    jigsawProgress,
    kind,
    layout.cols,
    layout.rows,
    moves,
    picture.name,
    playerLabel,
    puzzleId,
    puzzleName,
    scoreId,
    seed,
    slidingTiles,
    won,
  ]);

  useEffect(() => {
    const flush = () => {
      const game = latestGame.current;
      if (!game) return;
      try {
        rememberGame(game);
      } catch {
        // A very large picture still uses the database copy.
      }
      void saveGame(game).catch(() => undefined);
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  useEffect(() => {
    if (!won) return;
    winRef.current?.scrollIntoView({ block: "start" });
  }, [won]);

  useEffect(() => {
    if (!party) return;
    const timeout = window.setTimeout(() => setParty(false), CELEBRATION_MS);
    return () => window.clearTimeout(timeout);
  }, [party]);

  useEffect(() => {
    if (won) return;
    const origin = Date.now() - elapsedRef.current;
    originRef.current = origin;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - origin);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionSeed, won]);

  const rememberScore = (current: Player | null) => {
    if (recording.current || !current) return;
    recording.current = true;
    const id = createScoreId();
    const movesAtWin = resultRef.current?.moves ?? movesRef.current;
    const elapsedAtWin = resultRef.current?.elapsedMs ?? elapsedRef.current;
    const entry: ScoreEntry = {
      id,
      name: displayName(current),
      emoji: current.emoji,
      playerId: current.id,
      ...(puzzleId ? { puzzleId } : {}),
      score: scorePuzzle({ pieceCount: layout.count, kind, moves: movesAtWin, elapsedMs: elapsedAtWin }),
      kind,
      pieceCount: layout.count,
      moves: movesAtWin,
      elapsedMs: elapsedAtWin,
      savedAt: Date.now(),
    };
    if (puzzleId) {
      setRecords(
        personalBest(savedScores(), {
          puzzleId,
          playerId: current.id,
          kind,
          pieceCount: layout.count,
          moves: movesAtWin,
          elapsedMs: elapsedAtWin,
        }),
      );
    }
    try {
      addScore(entry);
    } catch {
      recording.current = false;
      setRecords(null);
      setNotice("The score could not be saved on this phone.");
      return;
    }
    scoredSignature.current = `${current.id}|${displayName(current)}|${current.emoji}`;
    linkedPuzzle.current = puzzleId;
    if (!stickerGiven.current) {
      stickerGiven.current = true;
      const awarded = awardSticker(loadStickers(), current.id);
      saveStickers(awarded.book);
      setSticker(awarded.sticker);
    }
    setScoreId(id);
  };
  const rememberScoreRef = useRef(rememberScore);
  rememberScoreRef.current = rememberScore;

  useEffect(() => {
    if (!won || scoreId) return;
    if (!freshWin.current && saveRequest === 0) return;
    rememberScoreRef.current(player);
  }, [player, saveRequest, scoreId, won]);

  useEffect(() => {
    if (!scoreId || !player) return;
    const signature = `${player.id}|${displayName(player)}|${player.emoji}`;
    if (scoredSignature.current === signature) return;
    try {
      updateScorePlayer(scoreId, { id: player.id, name: displayName(player), emoji: player.emoji });
      scoredSignature.current = signature;
    } catch {
      setNotice("The player could not be saved on this phone.");
      return;
    }
    if (!freshWin.current || !puzzleId) return;
    const movesAtWin = resultRef.current?.moves ?? movesRef.current;
    const elapsedAtWin = resultRef.current?.elapsedMs ?? elapsedRef.current;
    setRecords(
      personalBest(
        savedScores().filter((score) => score.id !== scoreId),
        {
          puzzleId,
          playerId: player.id,
          kind,
          pieceCount: layout.count,
          moves: movesAtWin,
          elapsedMs: elapsedAtWin,
        },
      ),
    );
  }, [kind, layout.count, player, puzzleId, scoreId]);

  useEffect(() => {
    if (!scoreId || !puzzleId || linkedPuzzle.current === puzzleId) return;
    try {
      linkScoreToPuzzle(scoreId, puzzleId);
      linkedPuzzle.current = puzzleId;
    } catch {
      setNotice("This score could not be added to the puzzle.");
      return;
    }
    if (!freshWin.current || !player) return;
    const movesAtWin = resultRef.current?.moves ?? movesRef.current;
    const elapsedAtWin = resultRef.current?.elapsedMs ?? elapsedRef.current;
    setRecords(
      personalBest(
        savedScores().filter((score) => score.id !== scoreId),
        {
          puzzleId,
          playerId: player.id,
          kind,
          pieceCount: layout.count,
          moves: movesAtWin,
          elapsedMs: elapsedAtWin,
        },
      ),
    );
  }, [kind, layout.count, player, puzzleId, scoreId]);

  const sheet = () =>
    renderSheet({
      picture,
      kind,
      layout,
      pieces: jigsaw?.pieces,
      tray: jigsaw?.tray,
      tiles: startingTiles ?? undefined,
    });

  const leave = async (go: () => void) => {
    const game = latestGame.current;
    if (game) {
      try {
        await saveGame(game);
      } catch {
        setNotice("This puzzle could not be saved on the computer.");
      }
    }
    go();
  };

  const onSaveProgress = () => {
    const game = latestGame.current;
    if (!game) return;
    setNotice("Saving your progress…");
    void saveGame(game)
      .then(() => setNotice("Progress saved. You can continue this puzzle later."))
      .catch(() => setNotice("This puzzle could not be saved on the computer."));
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
    setParty(true);
    playTone("win", winTunePlays(soundOn));
    rememberScoreRef.current(player);
  };

  const keepScore = () => {
    if (!player) {
      setNotice("Pick a player to keep this score.");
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
  const recordHit = records !== null && (records.time || records.moves);
  const playerBar = (
    <PlayerBar
      compact
      players={players}
      activeId={player?.id ?? null}
      onSelect={onSelectPlayer}
      onAdd={onAddPlayer}
      onUpdate={onUpdatePlayer}
      onRemove={onRemovePlayer}
    />
  );

  return (
    <div className="shell play-shell">
      <div className="play-header">
        <button type="button" className="header-button" onClick={() => void leave(onNewPicture)}>
          New picture
        </button>
        <h1 tabIndex={-1}>{kind === "jigsaw" ? "Jigsaw" : "Sliding"}</h1>
        <div className="header-actions">
          <SoundButton on={soundOn} onToggle={onToggleSound} />
          <button type="button" className="header-button" onClick={onSaveProgress}>
            Save progress
          </button>
          <button type="button" className="header-button" onClick={onSavePicture}>
            Save picture
          </button>
          <button type="button" className="header-button" onClick={onPrint}>
            Print
          </button>
        </div>
      </div>
      {notice ? (
        <p className="status-line" role="status">
          {notice}
        </p>
      ) : null}
      {won ? (
        <section ref={winRef} className={party ? "win-banner is-party" : "win-banner"}>
          {party ? <WinParty /> : null}
          <h2>You did it!</h2>
          {sticker ? (
            <p className="sticker-pop">
              <span className="sticker" aria-hidden="true">
                {sticker}
              </span>{" "}
              You got a sticker!
            </p>
          ) : null}
          {recordHit && records ? (
            <div className="record-pop">
              <p className="record-line">New record!</p>
              {records.time ? <p>Fastest {difficultyLabel(layout.count)} time.</p> : null}
              {records.moves ? <p>Fewest {difficultyLabel(layout.count)} moves.</p> : null}
            </div>
          ) : null}
          <p className="star-line">
            <span aria-hidden="true">★</span> 1 star
          </p>
          <p className="record-time">
            {formatClock(shownElapsed)} · {shownMoves} {shownMoves === 1 ? "move" : "moves"}
          </p>
          <p>{points.toLocaleString()} points</p>
          {playerBar}
          {scoreId ? (
            <p>Saved for {playerLabel || "this player"}. Stars and points stay on this phone.</p>
          ) : (
            <p>Pick a player to keep this star and these points.</p>
          )}
          {puzzleId ? (
            <p>This time is on the leaderboard for {puzzleName ?? "this puzzle"}.</p>
          ) : (
            <>
              <p>Save this puzzle to keep this time on its leaderboard.</p>
              <SavePuzzleForm initialName={defaultPuzzleName(picture.name)} saved={false} onSave={onSavePuzzle} />
            </>
          )}
          <div className="win-actions">
            <SoundButton on={soundOn} onToggle={onToggleSound} />
            {scoreId ? null : (
              <button type="button" className="action light" onClick={keepScore}>
                Save star and points
              </button>
            )}
            <button type="button" className="action light" onClick={() => void leave(onLeaderboard)}>
              Leaderboard
            </button>
            <button type="button" className="action light" onClick={onPlayAgain}>
              Play again
            </button>
            <button type="button" className="action light" onClick={() => void leave(onChangeCount)}>
              Another number
            </button>
            <button type="button" className="action light" onClick={() => void leave(onNewPicture)}>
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
              {showTime ? `${formatClock(shownElapsed)} · ` : "Time is hidden. "}
              {shownMoves} {shownMoves === 1 ? "move" : "moves"}
            </p>
            <p className="hint">{describeLayout(layout)}</p>
            {won ? null : playerBar}
            {won ? null : (
              <SavePuzzleForm
                initialName={puzzleName ?? defaultPuzzleName(picture.name)}
                saved={puzzleId !== null}
                onSave={onSavePuzzle}
              />
            )}
          </div>
        </aside>
        {won ? null : (
          <div className="play-tools">
            <button
              type="button"
              className="action hint-button"
              onClick={() => {
                setHintToken((value) => value + 1);
                setHintNote(gentleHintNote(kind));
                playTone("hint", soundOn);
              }}
            >
              Gentle hint
            </button>
            <button
              type="button"
              className="action"
              onClick={() =>
                setShowTime((value) => {
                  const next = !value;
                  try {
                    localStorage.setItem(CLOCK_KEY, next ? "on" : "off");
                  } catch {
                    // The choice can stay on the page when storage is blocked.
                  }
                  return next;
                })
              }
            >
              {showTime ? "Hide time" : "Show time"}
            </button>
          </div>
        )}
        {hintNote && !won ? <p className="status-line play-note">{hintNote}</p> : null}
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
              <img key={printNonce} src={printUrl} alt="Puzzle pieces to print" onLoad={() => window.print()} />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

const CLOCK_KEY = "picture-puzzle-clock";

function readShowTime(): boolean {
  try {
    return localStorage.getItem(CLOCK_KEY) !== "off";
  } catch {
    return true;
  }
}
