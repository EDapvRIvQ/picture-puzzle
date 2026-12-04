export type Layout = {
  cols: number;
  rows: number;
  count: number;
};

export const PRESETS = [
  { id: "easy", label: "Easy", count: 4, pieces: "Fewer pieces · 4" },
  { id: "medium", label: "Medium", count: 9, pieces: "9 pieces" },
  { id: "hard", label: "Hard", count: 16, pieces: "More pieces · 16" },
] as const;

export function difficultyLabel(count: number): string {
  const preset = PRESETS.find((item) => item.count === count);
  if (preset) return preset.label;
  return count === 1 ? "1 piece" : `${count} pieces`;
}

function squareness(layout: Layout): number {
  return Math.abs(layout.cols - layout.rows);
}

export function buildLayouts(): Layout[] {
  const byCount = new Map<number, Layout>();
  for (let rows = 2; rows <= 10; rows += 1) {
    for (let cols = 2; cols <= 10; cols += 1) {
      const count = rows * cols;
      const candidate: Layout = { cols, rows, count };
      const existing = byCount.get(count);
      if (!existing || squareness(candidate) < squareness(existing)) {
        byCount.set(count, candidate);
      }
    }
  }
  return [...byCount.values()].sort((left, right) => left.count - right.count);
}

export const LAYOUTS: Layout[] = buildLayouts();

export function layoutForCount(count: number): Layout {
  const found = LAYOUTS.find((layout) => layout.count === count);
  if (!found) {
    throw new Error(`No layout for ${count} pieces`);
  }
  return found;
}

export function stepCount(count: number, delta: number): number {
  const index = LAYOUTS.findIndex((layout) => layout.count === count);
  const start = index < 0 ? 0 : index;
  const next = Math.min(LAYOUTS.length - 1, Math.max(0, start + delta));
  const layout = LAYOUTS[next];
  if (!layout) {
    return 4;
  }
  return layout.count;
}

export function describeLayout(layout: Layout): string {
  const across = layout.cols === 1 ? "1 across" : `${layout.cols} across`;
  const down = layout.rows === 1 ? "1 down" : `${layout.rows} down`;
  const pieces = layout.count === 1 ? "1 piece" : `${layout.count} pieces`;
  return `${pieces}, ${across} and ${down}`;
}
