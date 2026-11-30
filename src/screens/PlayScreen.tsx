import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JigsawBoard } from "../components/JigsawBoard";
import { SlidingBoard } from "../components/SlidingBoard";
import { SoundButton } from "../components/SoundButton";
import { buildJigsaw } from "../jigsaw";
import { describeLayout, type Layout } from "../layouts";
import { pictureDataUrl, type Picture } from "../picture";
import { downloadCanvas, renderSheet } from "../sheet";
import { mixTiles } from "../sliding";
import { playTone } from "../sound";
import type { JigsawProgress, SavedGame } from "../storage";
import { saveGame } from "../storage";
import type { PuzzleKind } from "../types";
import { assertNever } from "../types";

type PlayScreenProps = {
  picture: Picture;
  kind: PuzzleKind;
  layout: Layout;
  seed: number;
  resume: SavedGame | null;
  soundOn: boolean;
  onToggleSound: () => void;
  onNewPicture: () => void;
  onChangeCount: () => void;
  onPlayAgain: () => void;
};

export function PlayScreen({
  picture,
  kind,
  layout,
  seed,
  resume,
  soundOn,
  onToggleSound,
  onNewPicture,
  onChangeCount,
  onPlayAgain,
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

  const [jigsawProgress, setJigsawProgress] = useState<JigsawProgress>(freshJigsaw);
  const [slidingTiles, setSlidingTiles] = useState<number[]>(freshTiles);
  const [won, setWon] = useState(resumeMatches ? resume.won : false);
  const [sessionSeed, setSessionSeed] = useState(seed);
  if (sessionSeed !== seed) {
    setSessionSeed(seed);
    setJigsawProgress(freshJigsaw);
    setSlidingTiles(freshTiles);
    setWon(resumeMatches ? resume.won : false);
  }
  const celebrated = useRef(resumeMatches && resume.won);
  const seenSeed = useRef(seed);
  if (seenSeed.current !== seed) {
    seenSeed.current = seed;
    celebrated.current = resumeMatches && resume.won;
  }
  const [notice, setNotice] = useState<string | null>(null);
  const [printUrl, setPrintUrl] = useState<string | null>(null);
  const [printNonce, setPrintNonce] = useState(0);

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
  }, [dataUrl, jigsawProgress, kind, layout.cols, layout.rows, picture.name, seed, slidingTiles, won]);

  useEffect(() => {
    return () => {
      const game = latestGame.current;
      if (!game) return;
      void saveGame(game).catch(() => undefined);
    };
  }, []);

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

  const onSave = () => {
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
    setWon(true);
    playTone("win", soundOn);
  };

  const placedCount = jigsawProgress.placed.length;
  const progress =
    kind === "jigsaw"
      ? `${placedCount} of ${layout.count} pieces`
      : won
        ? "All pictures are in place"
        : "Slide the pictures";

  return (
    <div className="shell play-shell">
      <div className="play-header">
        <button type="button" className="header-button" onClick={() => void leave(onNewPicture)}>
          New picture
        </button>
        <h1 tabIndex={-1}>{kind === "jigsaw" ? "Jigsaw" : "Sliding"}</h1>
        <div className="header-actions">
          <SoundButton on={soundOn} onToggle={onToggleSound} />
          <button type="button" className="header-button" onClick={onSave}>
            Save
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
        <section className="win-banner">
          <h2>You did it!</h2>
          <div className="win-actions">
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
          <p>{progress}</p>
          <p className="hint">{describeLayout(layout)}</p>
        </aside>
        {kind === "jigsaw" && jigsaw ? (
          <JigsawBoard
            key={`jigsaw-${seed}`}
            pieces={jigsaw.pieces}
            cols={layout.cols}
            rows={layout.rows}
            initial={freshJigsaw}
            soundOn={soundOn}
            onChange={setJigsawProgress}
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
            onChange={setSlidingTiles}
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
    </div>
  );
}
