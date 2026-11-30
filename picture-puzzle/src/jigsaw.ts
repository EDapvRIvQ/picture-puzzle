import { pieceEdges, type EdgeSign, type PieceEdges } from "./edges";
import type { Layout } from "./layouts";
import type { Picture } from "./picture";
import { mulberry32, shuffleIds } from "./random";

export type JigsawPiece = {
  id: number;
  row: number;
  col: number;
  canvas: HTMLCanvasElement;
  pad: number;
  cellWidth: number;
  cellHeight: number;
};

export type JigsawModel = {
  pieces: JigsawPiece[];
  tray: number[];
};

function traceEdge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  sign: EdgeSign,
  base: number,
): void {
  if (sign === 0) {
    ctx.lineTo(x2, y2);
    return;
  }
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const nx = uy;
  const ny = -ux;
  const depth = base * 0.22 * sign;
  const neck = base * 0.13;
  const half = Math.min(length * 0.18, base * 0.2);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const startX = midX - ux * half;
  const startY = midY - uy * half;
  const endX = midX + ux * half;
  const endY = midY + uy * half;

  ctx.lineTo(startX, startY);
  ctx.bezierCurveTo(
    startX + nx * depth * 0.15,
    startY + ny * depth * 0.15,
    midX - ux * neck + nx * depth,
    midY - uy * neck + ny * depth,
    midX + nx * depth,
    midY + ny * depth,
  );
  ctx.bezierCurveTo(
    midX + ux * neck + nx * depth,
    midY + uy * neck + ny * depth,
    endX + nx * depth * 0.15,
    endY + ny * depth * 0.15,
    endX,
    endY,
  );
  ctx.lineTo(x2, y2);
}

function tracePiece(
  ctx: CanvasRenderingContext2D,
  pad: number,
  cellWidth: number,
  cellHeight: number,
  edges: PieceEdges,
): void {
  const base = Math.min(cellWidth, cellHeight);
  const x = pad;
  const y = pad;
  ctx.beginPath();
  ctx.moveTo(x, y);
  traceEdge(ctx, x, y, x + cellWidth, y, edges.top, base);
  traceEdge(ctx, x + cellWidth, y, x + cellWidth, y + cellHeight, edges.right, base);
  traceEdge(ctx, x + cellWidth, y + cellHeight, x, y + cellHeight, edges.bottom, base);
  traceEdge(ctx, x, y + cellHeight, x, y, edges.left, base);
  ctx.closePath();
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  col: number,
  row: number,
  cellWidth: number,
  cellHeight: number,
  pad: number,
  edges: PieceEdges,
): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  tracePiece(ctx, pad, cellWidth, cellHeight, edges);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, pad - col * cellWidth, pad - row * cellHeight);
  ctx.restore();
  tracePiece(ctx, pad, cellWidth, cellHeight, edges);
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, pad * 0.1);
  ctx.strokeStyle = "#fffaf3";
  ctx.stroke();
  ctx.lineWidth = Math.max(1.25, pad * 0.04);
  ctx.strokeStyle = "rgba(62, 40, 22, 0.55)";
  ctx.stroke();
}

export function buildJigsaw(picture: Picture, layout: Layout, seed: number): JigsawModel {
  const { cols, rows } = layout;
  const cellWidth = picture.canvas.width / cols;
  const cellHeight = picture.canvas.height / rows;
  const pad = Math.ceil(Math.min(cellWidth, cellHeight) * 0.34);
  const rng = mulberry32(seed);
  const edges = pieceEdges(rows, cols, rng);
  const pieces: JigsawPiece[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const id = row * cols + col;
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(cellWidth + pad * 2);
      canvas.height = Math.ceil(cellHeight + pad * 2);
      const context = canvas.getContext("2d");
      const pieceEdgesForId = edges[id];
      if (!context || !pieceEdgesForId) {
        throw new Error("Could not draw a puzzle piece");
      }
      drawPiece(context, picture.canvas, col, row, cellWidth, cellHeight, pad, pieceEdgesForId);
      pieces.push({
        id,
        row,
        col,
        canvas,
        pad,
        cellWidth,
        cellHeight,
      });
    }
  }

  return {
    pieces,
    tray: shuffleIds(
      pieces.map((piece) => piece.id),
      rng,
    ),
  };
}
