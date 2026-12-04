import type { PuzzleKind } from "./types";
import { assertNever } from "./types";

export function gentleHintNote(kind: PuzzleKind): string {
  switch (kind) {
    case "jigsaw":
      return "Look at the glow. You still place the piece.";
    case "sliding":
      return "Try the glowing picture. You still slide it.";
    default:
      return assertNever(kind);
  }
}
