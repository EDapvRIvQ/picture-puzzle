import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { JigsawPiece } from "../jigsaw";
import { playTone } from "../sound";
import { isNearMiss, shouldSnap } from "../snap";
import type { JigsawProgress } from "../storage";

type JigsawBoardProps = {
  pieces: JigsawPiece[];
  cols: number;
  rows: number;
  initial: JigsawProgress;
  soundOn: boolean;
  hintToken: number;
  onChange: (progress: JigsawProgress) => void;
  onMove: () => void;
  onWin: () => void;
};

type Drag = {
  id: number;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  width: number;
  height: number;
  moved: boolean;
  piece: JigsawPiece;
};

const TAP_SLOP = 12;

export function JigsawBoard({ pieces, cols, rows, initial, soundOn, hintToken, onChange, onMove, onWin }: JigsawBoardProps) {
  const [placed, setPlaced] = useState<number[]>(initial.placed);
  const [tray, setTray] = useState<number[]>(initial.tray);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pulseId, setPulseId] = useState<number | null>(null);
  const [hintPieceId, setHintPieceId] = useState<number | null>(null);
  const [snapId, setSnapId] = useState<number | null>(null);
  const [boardSize, setBoardSize] = useState({ width: 640, height: 420 });
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const floaterRef = useRef<HTMLDivElement>(null);
  const missesRef = useRef<Record<number, number>>({});
  const placedRef = useRef(placed);
  const trayRef = useRef(tray);
  const seenHint = useRef(0);
  const onChangeRef = useRef(onChange);
  const onMoveRef = useRef(onMove);
  const onWinRef = useRef(onWin);
  const soundRef = useRef(soundOn);
  placedRef.current = placed;
  trayRef.current = tray;
  onChangeRef.current = onChange;
  onMoveRef.current = onMove;
  onWinRef.current = onWin;
  soundRef.current = soundOn;

  const byId = useMemo(() => new Map(pieces.map((piece) => [piece.id, piece])), [pieces]);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () => {
      const sample = pieces[0];
      const maxWidth = element.clientWidth;
      const maxHeight = element.clientHeight;
      if (!sample || maxWidth < 20 || maxHeight < 20) return;
      const aspect = (sample.cellWidth * cols) / (sample.cellHeight * rows);
      let width = maxWidth;
      let height = width / aspect;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * aspect;
      }
      setBoardSize({ width: Math.floor(width), height: Math.floor(height) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [cols, pieces, rows]);

  useEffect(() => {
    onChangeRef.current({ placed, tray });
    if (placed.length === pieces.length) onWinRef.current();
  }, [placed, pieces.length, tray]);

  useEffect(() => {
    if (hintToken === seenHint.current) return;
    seenHint.current = hintToken;
    const id = trayRef.current[0];
    setHintPieceId(id ?? null);
    if (id === undefined) return;
    const timeout = window.setTimeout(() => setHintPieceId(null), 1600);
    return () => window.clearTimeout(timeout);
  }, [hintToken]);

  useEffect(() => {
    if (pulseId === null) return;
    const timeout = window.setTimeout(() => setPulseId(null), 1200);
    return () => window.clearTimeout(timeout);
  }, [pulseId]);

  const placePiece = (id: number) => {
    if (placedRef.current.includes(id)) return;
    const nextPlaced = [...placedRef.current, id];
    const nextTray = trayRef.current.filter((pieceId) => pieceId !== id);
    placedRef.current = nextPlaced;
    trayRef.current = nextTray;
    setPlaced(nextPlaced);
    setTray(nextTray);
    setSelectedId(null);
    setDraggingId(null);
    missesRef.current[id] = 0;
    playTone("snap", soundRef.current);
    setSnapId(id);
    window.setTimeout(() => setSnapId((current) => (current === id ? null : current)), 280);
    onMoveRef.current();
  };

  const selectPiece = (id: number) => {
    setSelectedId(id);
    setPulseId(id);
  };

  useEffect(() => {
    const hideFloater = () => {
      const floater = floaterRef.current;
      if (floater) floater.hidden = true;
      dragRef.current = null;
      setDraggingId(null);
      document.body.classList.remove("is-dragging-piece");
    };

    const showFloater = (drag: Drag, piece: JigsawPiece) => {
      const floater = floaterRef.current;
      const image = floater?.querySelector("canvas");
      if (!(floater && image instanceof HTMLCanvasElement)) return;
      image.width = piece.canvas.width;
      image.height = piece.canvas.height;
      image.getContext("2d")?.drawImage(piece.canvas, 0, 0);
      image.style.width = `${drag.width}px`;
      image.style.height = `${drag.height}px`;
      floater.hidden = false;
      floater.style.transform = `translate3d(${drag.startX - drag.offsetX}px, ${drag.startY - drag.offsetY}px, 0)`;
    };

    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (!drag.moved && distance < TAP_SLOP) return;
      if (!drag.moved) {
        drag.moved = true;
        showFloater(drag, drag.piece);
        setDraggingId(drag.id);
        document.body.classList.add("is-dragging-piece");
      }
      event.preventDefault();
      const floater = floaterRef.current;
      if (!floater) return;
      floater.style.transform = `translate3d(${event.clientX - drag.offsetX}px, ${event.clientY - drag.offsetY}px, 0)`;
    };

    const finish = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const cancelled = event.type === "pointercancel";
      const moved = drag.moved;
      const id = drag.id;
      hideFloater();
      if (cancelled) return;
      if (!moved) {
        selectPiece(id);
        return;
      }
      const slot = document.querySelector(`[data-slot="${id}"]`);
      if (!(slot instanceof HTMLElement)) {
        onMoveRef.current();
        return;
      }
      const rect = slot.getBoundingClientRect();
      if (shouldSnap(event.clientX, event.clientY, rect)) {
        placePiece(id);
        return;
      }
      onMoveRef.current();
      if (isNearMiss(event.clientX, event.clientY, rect)) {
        const misses = (missesRef.current[id] ?? 0) + 1;
        missesRef.current[id] = misses;
        if (misses >= 2) setPulseId(id);
      }
    };

    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, []);

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>, piece: JigsawPiece) => {
    if (event.button !== 0 || placedRef.current.includes(piece.id)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      id: piece.id,
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
      width: rect.width,
      height: rect.height,
      moved: false,
      piece,
    };
  };

  const cellW = boardSize.width / cols;
  const cellH = boardSize.height / rows;

  return (
    <div className="puzzle-column">
      <div className="board-frame" ref={frameRef}>
        <div className="board" style={{ width: boardSize.width, height: boardSize.height }}>
          {pieces.map((piece) => {
            const scale = cellW / piece.cellWidth;
            const placedHere = placed.includes(piece.id);
            const chosen = selectedId === piece.id && !placedHere;
            const slotClass = ["slot", pulseId === piece.id || chosen ? "pulse" : "", chosen ? "chosen" : "", snapId === piece.id ? "snapped" : ""]
              .filter(Boolean)
              .join(" ");
            return (
              <div
                key={piece.id}
                className={slotClass}
                data-slot={piece.id}
                style={{
                  left: piece.col * cellW,
                  top: piece.row * cellH,
                  width: cellW,
                  height: cellH,
                }}
              >
                {placedHere ? (
                  <CanvasView
                    canvas={piece.canvas}
                    className="placed-piece"
                    style={{
                      left: -piece.pad * scale,
                      top: -piece.pad * scale,
                      width: piece.canvas.width * scale,
                      height: piece.canvas.height * scale,
                    }}
                  />
                ) : null}
                {chosen ? (
                  <button type="button" className="slot-target" aria-label="Put the piece here" onClick={() => placePiece(piece.id)}>
                    Here
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <div className="piece-dock">
        <div className="tray" aria-label="Loose pieces">
          {tray.map((id) => {
            const piece = byId.get(id);
            if (!piece) return null;
            const displayHeight = 80;
            const displayWidth = Math.max(72, displayHeight * (piece.canvas.width / piece.canvas.height));
            const selected = selectedId === id;
            return (
              <button
                key={id}
                type="button"
                className={
                  draggingId === id
                    ? "tray-piece is-dragging"
                    : hintPieceId === id
                      ? "tray-piece hint-piece"
                      : selected
                        ? "tray-piece is-selected"
                        : "tray-piece"
                }
                data-piece={id}
                aria-pressed={selected}
                aria-label={`Piece in row ${piece.row + 1}, column ${piece.col + 1}`}
                onPointerDown={(event) => startDrag(event, piece)}
                onClick={(event) => {
                  if (event.detail !== 0) return;
                  selectPiece(id);
                }}
              >
                <CanvasView canvas={piece.canvas} style={{ width: displayWidth, height: displayHeight }} />
              </button>
            );
          })}
        </div>
        <p className="hint">Drag or tap a piece onto the orange spot.</p>
      </div>
      <div className="floater" ref={floaterRef} hidden>
        <canvas />
      </div>
    </div>
  );
}

function CanvasView({
  canvas,
  className,
  style,
}: {
  canvas: HTMLCanvasElement;
  className?: string;
  style?: CSSProperties;
}) {
  const hostRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const shown = document.createElement("canvas");
    shown.width = canvas.width;
    shown.height = canvas.height;
    shown.style.width = "100%";
    shown.style.height = "100%";
    shown.style.display = "block";
    shown.getContext("2d")?.drawImage(canvas, 0, 0);
    host.replaceChildren(shown);
  }, [canvas]);

  return <span ref={hostRef} className={className} style={style} />;
}
