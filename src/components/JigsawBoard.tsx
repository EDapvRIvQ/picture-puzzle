import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { JigsawPiece } from "../jigsaw";
import { playTone } from "../sound";
import type { JigsawProgress } from "../storage";

type JigsawBoardProps = {
  pieces: JigsawPiece[];
  cols: number;
  rows: number;
  initial: JigsawProgress;
  soundOn: boolean;
  onChange: (progress: JigsawProgress) => void;
  onMove: () => void;
  onWin: () => void;
};

const MIN_CELL = 48;
const TAP_SLOP = 18;

type Drag = {
  id: number;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  originX: number;
  originY: number;
  moved: boolean;
  width: number;
  height: number;
};

export function JigsawBoard({ pieces, cols, rows, initial, soundOn, onChange, onMove, onWin }: JigsawBoardProps) {
  const [placed, setPlaced] = useState<number[]>(initial.placed);
  const [tray, setTray] = useState<number[]>(initial.tray);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [pulseId, setPulseId] = useState<number | null>(null);
  const [boardSize, setBoardSize] = useState({ width: 320, height: 220 });
  const [trayHeight, setTrayHeight] = useState(96);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const floaterRef = useRef<HTMLDivElement>(null);
  const missesRef = useRef<Record<number, number>>({});
  const placedRef = useRef(placed);
  const trayRef = useRef(tray);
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
      if (!sample || maxWidth < 20) return;
      const aspect = (sample.cellWidth * cols) / (sample.cellHeight * rows);
      const fraction = window.innerHeight < 520 ? 0.34 : 0.42;
      const maxHeight = Math.max(120, Math.min(window.innerHeight * fraction, 640));
      let width = maxWidth;
      let height = width / aspect;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * aspect;
      }
      const cell = Math.min(width / cols, height / rows);
      if (cell > 0 && cell < MIN_CELL) {
        const scale = MIN_CELL / cell;
        width *= scale;
        height *= scale;
      }
      setBoardSize({ width: Math.floor(width), height: Math.floor(height) });
      setTrayHeight(window.innerHeight < 520 ? 64 : 96);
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
    if (pulseId === null) return;
    const timeout = window.setTimeout(() => setPulseId(null), 1200);
    return () => window.clearTimeout(timeout);
  }, [pulseId]);

  useEffect(() => {
    const hideFloater = () => {
      const floater = floaterRef.current;
      if (floater) floater.hidden = true;
      dragRef.current = null;
      setDraggingId(null);
    };

    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.originX;
      const dy = event.clientY - drag.originY;
      if (dx * dx + dy * dy > TAP_SLOP * TAP_SLOP) drag.moved = true;
      const floater = floaterRef.current;
      if (!floater) return;
      floater.style.transform = `translate3d(${event.clientX - drag.offsetX}px, ${event.clientY - drag.offsetY}px, 0)`;
    };

    const placePiece = (id: number) => {
      setPlaced((current) => (current.includes(id) ? current : [...current, id]));
      setTray((current) => current.filter((pieceId) => pieceId !== id));
      missesRef.current[id] = 0;
      playTone("snap", soundRef.current);
    };

    const finish = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const cancelled = event.type === "pointercancel";
      const moved = drag.moved;
      const id = drag.id;
      hideFloater();
      if (cancelled) return;
      onMoveRef.current();
      if (!moved) {
        placePiece(id);
        return;
      }
      const slot = document.querySelector(`[data-slot="${drag.id}"]`);
      if (!(slot instanceof HTMLElement)) return;
      const rect = slot.getBoundingClientRect();
      const minSide = Math.min(rect.width, rect.height);
      const within = (pad: number) =>
        event.clientX >= rect.left - pad &&
        event.clientX <= rect.right + pad &&
        event.clientY >= rect.top - pad &&
        event.clientY <= rect.bottom + pad;
      if (within(Math.max(24, minSide * 0.45))) {
        placePiece(id);
        return;
      }
      if (within(Math.max(36, minSide * 0.9))) {
        const misses = (missesRef.current[id] ?? 0) + 1;
        missesRef.current[id] = misses;
        if (misses >= 3) setPulseId(id);
      }
    };

    window.addEventListener("pointermove", move);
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
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      id: piece.id,
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      originX: event.clientX,
      originY: event.clientY,
      moved: false,
      width: rect.width,
      height: rect.height,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The window listeners still follow the finger when capture is refused.
    }
    const floater = floaterRef.current;
    const image = floater?.querySelector("canvas");
    if (floater && image instanceof HTMLCanvasElement) {
      image.width = piece.canvas.width;
      image.height = piece.canvas.height;
      image.getContext("2d")?.drawImage(piece.canvas, 0, 0);
      image.style.width = `${rect.width}px`;
      image.style.height = `${rect.height}px`;
      floater.hidden = false;
      floater.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    }
    setDraggingId(piece.id);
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
            return (
              <div
                key={piece.id}
                className={pulseId === piece.id ? "slot pulse" : "slot"}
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
              </div>
            );
          })}
        </div>
      </div>
      <div className="tray" aria-label="Loose pieces">
        {tray.map((id) => {
          const piece = byId.get(id);
          if (!piece) return null;
          const displayHeight = trayHeight;
          const displayWidth = Math.max(MIN_CELL, displayHeight * (piece.canvas.width / piece.canvas.height));
          return (
            <button
              key={id}
              type="button"
              className={draggingId === id ? "tray-piece is-dragging" : "tray-piece"}
              data-piece={id}
              aria-label={`Piece in row ${piece.row + 1}, column ${piece.col + 1}`}
              onPointerDown={(event) => startDrag(event, piece)}
            >
              <CanvasView canvas={piece.canvas} style={{ width: displayWidth, height: displayHeight }} />
            </button>
          );
        })}
      </div>
      <p className="hint">Tap a piece to put it in place, or drag it.</p>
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
