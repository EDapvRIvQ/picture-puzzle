import type { Layout } from "./layouts";
import { mulberry32 } from "./random";

export const EMPTY = -1;

export function neighborIndexes(index: number, cols: number, rows: number): number[] {
  const row = Math.floor(index / cols);
  const col = index % cols;
  const neighbors: number[] = [];
  if (col > 0) neighbors.push(index - 1);
  if (col < cols - 1) neighbors.push(index + 1);
  if (row > 0) neighbors.push(index - cols);
  if (row < rows - 1) neighbors.push(index + cols);
  return neighbors;
}

export function solvedTiles(count: number): number[] {
  const tiles = Array.from({ length: count }, (_, index) => index);
  tiles[count - 1] = EMPTY;
  return tiles;
}

export function isSolved(tiles: number[]): boolean {
  return tiles.every((tile, index) => (index === tiles.length - 1 ? tile === EMPTY : tile === index));
}

export function mixTiles(layout: Layout, seed: number): number[] {
  const rng = mulberry32(seed);
  const tiles = solvedTiles(layout.count);
  let empty = layout.count - 1;
  let previous = -1;
  const steps = Math.max(8, layout.count * 2);
  for (let step = 0; step < steps; step += 1) {
    const options = neighborIndexes(empty, layout.cols, layout.rows).filter((index) => index !== previous);
    const choice = options[Math.floor(rng() * options.length)];
    if (choice === undefined) break;
    const moving = tiles[choice];
    if (moving === undefined) break;
    tiles[empty] = moving;
    tiles[choice] = EMPTY;
    previous = empty;
    empty = choice;
  }
  if (isSolved(tiles)) {
    const nudge = neighborIndexes(tiles.indexOf(EMPTY), layout.cols, layout.rows)[0];
    if (nudge !== undefined) {
      const moving = tiles[nudge];
      const emptyIndex = tiles.indexOf(EMPTY);
      if (moving !== undefined) {
        tiles[emptyIndex] = moving;
        tiles[nudge] = EMPTY;
      }
    }
  }
  return tiles;
}

function tileDistance(tiles: number[], cols: number): number {
  let sum = 0;
  tiles.forEach((tile, index) => {
    if (tile === EMPTY) return;
    const goalCol = tile % cols;
    const goalRow = Math.floor(tile / cols);
    const col = index % cols;
    const row = Math.floor(index / cols);
    sum += Math.abs(goalCol - col) + Math.abs(goalRow - row);
  });
  return sum;
}

export function hintIndex(tiles: number[], cols: number, rows: number): number | null {
  if (isSolved(tiles)) return null;
  const empty = tiles.indexOf(EMPTY);
  let bestIndex: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const index of neighborIndexes(empty, cols, rows)) {
    const next = slideTile(tiles, index, cols, rows);
    if (!next) continue;
    const distance = tileDistance(next, cols);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  return bestIndex;
}

export function slideTile(tiles: number[], index: number, cols: number, rows: number): number[] | null {
  const empty = tiles.indexOf(EMPTY);
  if (!neighborIndexes(index, cols, rows).includes(empty)) return null;
  const moving = tiles[index];
  if (moving === undefined) return null;
  const next = tiles.slice();
  next[empty] = moving;
  next[index] = EMPTY;
  return next;
}

export type SlideDirection = "left" | "right" | "up" | "down";

export function slideDirection(
  tiles: number[],
  direction: SlideDirection,
  cols: number,
  rows: number,
): number[] | null {
  const empty = tiles.indexOf(EMPTY);
  const col = empty % cols;
  const row = Math.floor(empty / cols);
  let index = -1;
  if (direction === "right" && col > 0) index = empty - 1;
  else if (direction === "left" && col < cols - 1) index = empty + 1;
  else if (direction === "down" && row > 0) index = empty - cols;
  else if (direction === "up" && row < rows - 1) index = empty + cols;
  if (index < 0) return null;
  return slideTile(tiles, index, cols, rows);
}
