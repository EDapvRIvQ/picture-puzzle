import type { JigsawPiece } from "./jigsaw";
import { describeLayout, type Layout } from "./layouts";
import type { Picture } from "./picture";
import { EMPTY } from "./sliding";
import type { PuzzleKind } from "./types";
import { assertNever } from "./types";

export type SheetInput = {
  picture: Picture;
  kind: PuzzleKind;
  layout: Layout;
  pieces?: JigsawPiece[];
  tray?: number[];
  tiles?: number[];
};

const MAX_WIDTH = 1600;

function font(weight: number, size: number): string {
  return `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
}

export function renderSheet(input: SheetInput): HTMLCanvasElement {
  const margin = 40;
  const gap = 12;
  const header = 200;
  const { cols, rows } = input.layout;
  const inner = MAX_WIDTH - margin * 2;
  const slotW = Math.floor((inner - gap * (cols - 1)) / cols);

  if (input.kind === "jigsaw") {
    const piece = input.pieces?.[0];
    if (!piece || !input.pieces || !input.tray) {
      throw new Error("The jigsaw sheet needs its pieces");
    }
    const scale = (slotW * 0.96) / piece.canvas.width;
    return drawSheet(input, margin, gap, header, piece.canvas.width * scale, piece.canvas.height * scale);
  }
  if (input.kind === "sliding") {
    const photoCellH = input.picture.canvas.height / rows;
    const photoCellW = input.picture.canvas.width / cols;
    const slotH = Math.max(48, Math.round(slotW * (photoCellH / photoCellW)));
    return drawSheet(input, margin, gap, header, slotW, slotH);
  }
  return assertNever(input.kind);
}

function drawSheet(
  input: SheetInput,
  margin: number,
  gap: number,
  header: number,
  cellW: number,
  cellH: number,
): HTMLCanvasElement {
  const { cols, rows } = input.layout;
  const width = Math.ceil(margin * 2 + cols * cellW + (cols - 1) * gap);
  const height = Math.ceil(header + rows * cellH + (rows - 1) * gap + margin);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw the puzzle sheet");

  ctx.fillStyle = "#fffaf3";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#2c2118";
  ctx.font = font(700, 52);
  ctx.fillText("Picture puzzle", margin, 68);
  ctx.font = font(400, 26);
  const subtitle =
    input.kind === "jigsaw"
      ? "Cut along the shapes. The small photo is the guide."
      : "Cut out the squares. One spot stays empty.";
  ctx.fillText(subtitle, margin, 108);
  ctx.font = font(700, 26);
  const kindLabel = input.kind === "jigsaw" ? "Jigsaw" : "Sliding";
  ctx.fillText(`${kindLabel} · ${describeLayout(input.layout)}`, margin, 148);

  const guideH = 140;
  const guideW = Math.min(240, Math.round(guideH * (input.picture.canvas.width / input.picture.canvas.height)));
  const guideX = width - margin - guideW;
  ctx.drawImage(input.picture.canvas, guideX, 28, guideW, guideH);
  ctx.strokeStyle = "#e6d3bb";
  ctx.lineWidth = 4;
  ctx.strokeRect(guideX, 28, guideW, guideH);

  if (input.kind === "jigsaw" && input.pieces && input.tray) {
    const byId = new Map(input.pieces.map((piece) => [piece.id, piece]));
    input.tray.forEach((id, index) => {
      const piece = byId.get(id);
      if (!piece) return;
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = margin + col * (cellW + gap);
      const y = header + row * (cellH + gap);
      ctx.drawImage(piece.canvas, x, y, cellW, cellH);
    });
    return canvas;
  }

  if (input.kind === "sliding" && input.tiles) {
    const srcW = input.picture.canvas.width / cols;
    const srcH = input.picture.canvas.height / rows;
    input.tiles.forEach((tile, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = margin + col * (cellW + gap);
      const y = header + row * (cellH + gap);
      if (tile === EMPTY) {
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = "#c4b09a";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 8, y + 8, cellW - 16, cellH - 16);
        ctx.setLineDash([]);
        ctx.fillStyle = "#8a715c";
        ctx.font = font(700, Math.max(16, Math.min(28, cellW / 5)));
        ctx.fillText("Empty", x + 16, y + cellH / 2);
        return;
      }
      const tileCol = tile % cols;
      const tileRow = Math.floor(tile / cols);
      ctx.drawImage(input.picture.canvas, tileCol * srcW, tileRow * srcH, srcW, srcH, x, y, cellW, cellH);
      ctx.strokeStyle = "rgba(255, 250, 243, 0.9)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, cellW - 3, cellH - 3);
    });
  }

  return canvas;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not save the puzzle"));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      resolve();
    }, "image/png");
  });
}
