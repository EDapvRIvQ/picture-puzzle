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
  width: number;
  height: number;
};

export function JigsawBoard({ pieces, cols, rows, initial, soundOn, hintToken, onChange, onMove, onWin }: JigsawBoardProps) {
  const [placed, setPlaced] = useState<number[]>(initial.placed);
  const [tray, setTray] = useState<number[]>(initial.tray);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [pulseId, setPulseId] = useState<number | null>(null);
  const [popId, setPopId] = useState<number | null>(null);
  const [boardSize, setBoardSize] = useState({ width: 640, height: 420 });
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
    if (pulseId === null) return;
    const timeout = window.setTimeout(() => setPulseId(null), 1600);
    return () => window.clearTimeout(timeout);
  }, [pulseId]);

  useEffect(() => {
    if (popId === null) return;
    const timeout = window.setTimeout(() => setPopId(null), 450);
    return () => window.clearTimeout(timeout);
  }, [popId]);

  const seenHint = useRef(0);
  useEffect(() => {
    if (hintToken === seenHint.current) return;
    seenHint.current = hintToken;
    const id = trayRef.current[0];
    if (id === undefined) return;
    setPulseId(id);
  }, [hintToken]);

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
      const floater = floaterRef.current;
      if (!floater) return;
      floater.style.transform = `translate3d(${event.clientX - drag.offsetX}px, ${event.clientY - drag.offsetY}px, 0)`;
    };

    const finish = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const cancelled = event.type === "pointercancel";
      hideFloater();
      if (cancelled) return;
      onMoveRef.current();
      const slot = document.querySelector(`[data-slot="${drag.id}"]`);
      if (!(slot instanceof HTMLElement)) return;
      const rect = slot.getBoundingClientRect();
      const minSide = Math.min(rect.width, rect.height);
      const within = (pad: number) =>
        event.clientX >= rect.left - pad &&
        event.clientX <= rect.right + pad &&
        event.clientY >= rect.top - pad &&
        event.clientY <= rect.bottom + pad;
      if (within(Math.max(18, minSide * 0.35))) {
        setPlaced((current) => (current.includes(drag.id) ? current : [...current, drag.id]));
        setTray((current) => current.filter((id) => id !== drag.id));
        setPopId(drag.id);
        missesRef.current[drag.id] = 0;
        playTone("snap", soundRef.current);
        return;
      }
      if (within(Math.max(36, minSide * 0.9))) {
        const misses = (missesRef.current[drag.id] ?? 0) + 1;
        missesRef.current[drag.id] = misses;
        if (misses >= 3) setPulseId(drag.id);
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
      width: rect.width,
      height: rect.height,
    };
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
                    className={popId === piece.id ? "placed-piece pop" : "placed-piece"}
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
          const displayHeight = 120;
          const displayWidth = displayHeight * (piece.canvas.width / piece.canvas.height);
          return (
            <button
              key={id}
              type="button"
              className={
                draggingId === id ? "tray-piece is-dragging" : pulseId === id ? "tray-piece hint-piece" : "tray-piece"
              }
              data-piece={id}
              aria-label={`Piece in row ${piece.row + 1}, column ${piece.col + 1}`}
              onPointerDown={(event) => startDrag(event, piece)}
            >
              <CanvasView canvas={piece.canvas} style={{ width: displayWidth, height: displayHeight }} />
            </button>
          );
        })}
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
