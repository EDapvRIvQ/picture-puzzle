import { useEffect, useRef, useState } from "react";
import { playTone } from "../sound";
import { EMPTY, hintIndex, isSolved, neighborIndexes, slideDirection, slideTile, type SlideDirection } from "../sliding";

type SlidingBoardProps = {
  pictureUrl: string;
  aspect: number;
  cols: number;
  rows: number;
  initialTiles: number[];
  soundOn: boolean;
  hintToken: number;
  onChange: (tiles: number[]) => void;
  onMove: () => void;
  onWin: () => void;
};

export function SlidingBoard({
  pictureUrl,
  aspect,
  cols,
  rows,
  initialTiles,
  soundOn,
  hintToken,
  onChange,
  onMove,
  onWin,
}: SlidingBoardProps) {
  const [tiles, setTiles] = useState(initialTiles);
  const [glowIndex, setGlowIndex] = useState<number | null>(null);
  const [boardSize, setBoardSize] = useState({ width: 640, height: 420 });
  const frameRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const onChangeRef = useRef(onChange);
  const onMoveRef = useRef(onMove);
  const onWinRef = useRef(onWin);
  const soundRef = useRef(soundOn);
  onChangeRef.current = onChange;
  onMoveRef.current = onMove;
  onWinRef.current = onWin;
  soundRef.current = soundOn;
  const wonRef = useRef(false);
  const seenHint = useRef(0);

  useEffect(() => {
    if (hintToken === seenHint.current) return;
    seenHint.current = hintToken;
    const index = hintIndex(tilesRef.current, cols, rows);
    setGlowIndex(index);
    const timeout = window.setTimeout(() => setGlowIndex(null), 1600);
    return () => window.clearTimeout(timeout);
  }, [cols, hintToken, rows]);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () => {
      const maxWidth = element.clientWidth;
      const maxHeight = element.clientHeight;
      let width = maxWidth;
      let height = width / aspect;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * aspect;
      }
      setBoardSize({ width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [aspect]);

  useEffect(() => {
    onChangeRef.current(tiles);
    if (isSolved(tiles) && !wonRef.current) {
      wonRef.current = true;
      onWinRef.current();
    }
  }, [tiles]);

  const applySlide = (next: number[] | null) => {
    if (!next) return;
    tilesRef.current = next;
    playTone("slide", soundRef.current);
    onMoveRef.current();
    setTiles(next);
  };

  const move = (index: number) => {
    applySlide(slideTile(tilesRef.current, index, cols, rows));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const directionByKey: Record<string, SlideDirection | undefined> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
    };
    const direction = directionByKey[event.key];
    if (!direction) return;
    event.preventDefault();
    applySlide(slideDirection(tilesRef.current, direction, cols, rows));
  };

  const empty = tiles.indexOf(EMPTY);

  return (
    <div className="puzzle-column">
      <div className="board-frame" ref={frameRef}>
        <div
          className="sliding-grid"
          style={{
            width: boardSize.width,
            height: boardSize.height,
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
          }}
          tabIndex={0}
          role="group"
          aria-label="Sliding puzzle. Arrow keys slide a picture into the empty spot."
          onKeyDown={onKeyDown}
        >
          {tiles.map((tile, index) => {
            if (tile === EMPTY) {
              return <div key="empty" className="empty-tile" aria-label="Empty spot" />;
            }
            const tileCol = tile % cols;
            const tileRow = Math.floor(tile / cols);
            const movable = neighborIndexes(index, cols, rows).includes(empty);
            const backgroundX = cols === 1 ? "0%" : `${(tileCol / (cols - 1)) * 100}%`;
            const backgroundY = rows === 1 ? "0%" : `${(tileRow / (rows - 1)) * 100}%`;
            return (
              <button
                key={`${tile}-${index}`}
                type="button"
                className={glowIndex === index ? "sliding-tile hint-tile" : "sliding-tile"}
                data-tile={tile}
                disabled={!movable}
                aria-label={`Picture tile ${tile + 1}${movable ? ", next to the empty spot" : ""}`}
                style={{
                  backgroundImage: `url("${pictureUrl}")`,
                  backgroundSize: `${cols * 100}% ${rows * 100}%`,
                  backgroundPosition: `${backgroundX} ${backgroundY}`,
                }}
                onClick={() => move(index)}
              />
            );
          })}
        </div>
      </div>
      {isSolved(tiles) ? null : (
        <p className="hint">Tap a picture next to the empty spot, or use the arrow keys.</p>
      )}
    </div>
  );
}
