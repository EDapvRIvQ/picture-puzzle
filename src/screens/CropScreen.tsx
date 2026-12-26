import { useEffect, useMemo, useRef, useState } from "react";
import {
  applyCrop,
  clamp,
  cropWindow,
  defaultCrop,
  MAX_ZOOM,
  MIN_ZOOM,
  TOUCH_UPS,
  touchUpFilter,
  type CropDraft,
  type CropShape,
  type TouchUpId,
} from "../crop";
import { pictureFromCanvas, type Picture } from "../picture";

type CropScreenProps = {
  picture: Picture;
  busy: string | null;
  onBack: () => void;
  onReady: (picture: Picture) => void;
};

export function CropScreen({ picture, busy, onBack, onReady }: CropScreenProps) {
  const [draft, setDraft] = useState<CropDraft>(defaultCrop);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const previewUrl = useMemo(() => picture.canvas.toDataURL("image/jpeg", 0.85), [picture]);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const window = cropWindow(picture.canvas.width, picture.canvas.height, draft);
    const size = 720;
    canvas.width = size;
    canvas.height = draft.shape === "square" ? size : Math.max(1, Math.round(size * (window.sh / window.sw)));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = "#fffaf3";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture.canvas, window.sx, window.sy, window.sw, window.sh, 0, 0, canvas.width, canvas.height);
  }, [draft, picture]);

  const setShape = (shape: CropShape) => setDraft((current) => ({ ...current, shape, panX: 0, panY: 0 }));
  const setTouchUp = (touchUp: TouchUpId) => setDraft((current) => ({ ...current, touchUp }));

  return (
    <div className="shell">
      <div className="play-header">
        <button type="button" className="header-button" onClick={onBack}>
          Back
        </button>
        <h1 tabIndex={-1}>Fix the photo</h1>
      </div>
      {busy ? (
        <p className="status-line" role="status">
          {busy}
        </p>
      ) : null}
      <p className="lede">Move the photo, pick a square or the whole picture, then try a gentle look.</p>
      <div className="crop-layout">
        <div
          className="crop-stage"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            dragRef.current = { x: event.clientX, y: event.clientY, panX: draft.panX, panY: draft.panY };
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            if (!drag) return;
            const dx = (event.clientX - drag.x) / 180;
            const dy = (event.clientY - drag.y) / 180;
            setDraft((current) => ({
              ...current,
              panX: clamp(drag.panX - dx, -1, 1),
              panY: clamp(drag.panY - dy, -1, 1),
            }));
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
        >
          <canvas
            ref={previewRef}
            className="crop-preview"
            aria-label="Crop preview"
            style={{ filter: touchUpFilter(draft.touchUp) }}
          />
          <img className="crop-source" src={previewUrl} alt="" hidden />
        </div>
        <div>
          <div className="choice-row" role="group" aria-label="Crop shape">
            <button
              type="button"
              className={draft.shape === "square" ? "choice selected" : "choice"}
              aria-pressed={draft.shape === "square"}
              onClick={() => setShape("square")}
            >
              Square
            </button>
            <button
              type="button"
              className={draft.shape === "photo" ? "choice selected" : "choice"}
              aria-pressed={draft.shape === "photo"}
              onClick={() => setShape("photo")}
            >
              Whole photo
            </button>
          </div>
          <label className="crop-zoom">
            Bigger or smaller
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.05}
              value={draft.zoom}
              onChange={(event) => setDraft((current) => ({ ...current, zoom: Number(event.target.value) }))}
            />
          </label>
          <div className="choice-row" role="group" aria-label="Photo look">
            {TOUCH_UPS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={draft.touchUp === item.id ? "choice selected" : "choice"}
                aria-pressed={draft.touchUp === item.id}
                onClick={() => setTouchUp(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="action primary start-button"
            disabled={busy !== null}
            onClick={() => {
              const cropped = applyCrop(picture.canvas, draft, picture.name);
              onReady(pictureFromCanvas(cropped.canvas, cropped.name));
            }}
          >
            Use this photo
          </button>
        </div>
      </div>
    </div>
  );
}
