export type PuzzleKind = "jigsaw" | "sliding";

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}
