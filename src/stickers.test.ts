import { describe, expect, it } from "vitest";
import { STARTERS } from "./starters";
import { awardSticker, nextSticker } from "./stickers";

describe("stickers", () => {
  it("gives the next sticker and keeps them for that player", () => {
    expect(nextSticker(0)).toBe("⭐");
    const first = awardSticker({}, "fox");
    const second = awardSticker(first.book, "fox");
    expect(first.sticker).toBe("⭐");
    expect(second.sticker).toBe("🌈");
    expect(second.book.fox).toEqual(["⭐", "🌈"]);
  });
});

describe("starter puzzles", () => {
  it("uses a short name and a stable id for each picture", () => {
    expect(STARTERS.slice(0, 4).map((starter) => starter.name)).toEqual(["Sunny", "Kitty", "Boat", "Rainbow"]);
    expect(STARTERS.length).toBeGreaterThan(4);
    expect(new Set(STARTERS.map((starter) => starter.id)).size).toBe(STARTERS.length);
  });
});
