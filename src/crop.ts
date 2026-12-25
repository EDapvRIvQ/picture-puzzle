export type CropShape = "square" | "photo";

export type TouchUpId = "plain" | "brighter" | "warmer" | "cooler" | "softer";

export type CropDraft = {
  shape: CropShape;
  zoom: number;
  panX: number;
  panY: number;
  touchUp: TouchUpId;
};

export const TOUCH_UPS: readonly { id: TouchUpId; label: string }[] = [
  { id: "plain", label: "Just the photo" },
  { id: "brighter", label: "Brighter" },
  { id: "warmer", label: "Warmer" },
  { id: "cooler", label: "Cooler" },
  { id: "softer", label: "Softer" },
];

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function defaultCrop(): CropDraft {
  return { shape: "square", zoom: 1, panX: 0, panY: 0, touchUp: "plain" };
}

export function cropWindow(
  width: number,
  height: number,
  draft: CropDraft,
): { sx: number; sy: number; sw: number; sh: number } {
  const zoom = clamp(draft.zoom, MIN_ZOOM, MAX_ZOOM);
  const sourceAspect = width / Math.max(1, height);
  const targetAspect = draft.shape === "square" ? 1 : sourceAspect;
  let sw = width;
  let sh = height;
  if (sourceAspect > targetAspect) {
    sw = height * targetAspect;
  } else {
    sh = width / targetAspect;
  }
  sw /= zoom;
  sh /= zoom;
  const maxX = Math.max(0, width - sw);
  const maxY = Math.max(0, height - sh);
  const panX = clamp(draft.panX, -1, 1);
  const panY = clamp(draft.panY, -1, 1);
  const sx = maxX * ((panX + 1) / 2);
  const sy = maxY * ((panY + 1) / 2);
  return { sx, sy, sw, sh };
}

export function touchUpFilter(touchUp: TouchUpId): string {
  if (touchUp === "plain") return "none";
  if (touchUp === "brighter") return "brightness(1.28) saturate(1.08)";
  if (touchUp === "warmer") return "sepia(0.38) saturate(1.25) brightness(1.06)";
  if (touchUp === "cooler") return "saturate(0.85) hue-rotate(28deg) brightness(1.05)";
  if (touchUp === "softer") return "contrast(0.78) brightness(1.12) saturate(0.88)";
  const unexpected: never = touchUp;
  throw new Error(`Unknown touch-up ${String(unexpected)}`);
}

export function applyCrop(
  source: HTMLCanvasElement,
  draft: CropDraft,
  name: string,
): { canvas: HTMLCanvasElement; name: string } {
  const window = cropWindow(source.width, source.height, draft);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(window.sw));
  canvas.height = Math.max(1, Math.round(window.sh));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not crop the picture");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.filter = touchUpFilter(draft.touchUp);
  context.drawImage(source, window.sx, window.sy, window.sw, window.sh, 0, 0, canvas.width, canvas.height);
  context.filter = "none";
  return { canvas, name };
}
