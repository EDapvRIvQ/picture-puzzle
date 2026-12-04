import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { gentleHintNote } from "./hint";
import { PRESETS, layoutForCount } from "./layouts";
import { prefersReducedMotion, soundButtonLabel, triggerCelebration } from "./sound";
import { STARTER_GROUPS, STARTERS } from "./starters";
import { THEME_PICTURES, isOriginalSvg } from "./themes";

describe("kid picture themes", () => {
  it("adds original svg scenes for nature, animals, trucks, and the bayou", () => {
    expect(new Set(THEME_PICTURES.map((picture) => picture.theme))).toEqual(
      new Set(["nature", "animals", "trucks", "bayou"]),
    );
    for (const theme of ["nature", "animals", "trucks", "bayou"] as const) {
      expect(THEME_PICTURES.filter((picture) => picture.theme === theme).length).toBeGreaterThanOrEqual(2);
    }
    expect(THEME_PICTURES.length).toBeGreaterThanOrEqual(8);
    for (const picture of THEME_PICTURES) {
      expect(isOriginalSvg(picture.svg)).toBe(true);
      expect(picture.name.length).toBeGreaterThan(1);
      expect(picture.name.length).toBeLessThanOrEqual(16);
    }
    const names = THEME_PICTURES.map((picture) => picture.name);
    expect(new Set(names).size).toBe(names.length);
    for (const picture of THEME_PICTURES) {
      const starter = STARTERS.find((item) => item.id === picture.id);
      expect(starter?.name).toBe(picture.name);
      expect(starter?.group).toBe(picture.theme);
      expect(starter?.svg).toBe(picture.svg);
    }
  });

  it("keeps the first four pictures and groups the new ones in plain words", () => {
    expect(STARTERS.slice(0, 4).map((starter) => starter.name)).toEqual(["Sunny", "Kitty", "Boat", "Rainbow"]);
    expect(new Set(STARTERS.map((starter) => starter.id)).size).toBe(STARTERS.length);
    expect(STARTER_GROUPS.map((group) => group.title)).toEqual(["Pictures", "Nature", "Animals", "Trucks", "Bayou"]);
    expect(STARTER_GROUPS.find((group) => group.id === "bayou")?.blurb.toLowerCase()).toContain("louisiana");
  });
});

describe("easy medium and hard", () => {
  it("uses big-piece words, with fewer pieces on easy and more on hard", () => {
    expect(PRESETS.map((preset) => [preset.id, preset.label, preset.count, preset.pieces])).toEqual([
      ["easy", "Easy", 4, "Fewer pieces · 4"],
      ["medium", "Medium", 9, "9 pieces"],
      ["hard", "Hard", 16, "More pieces · 16"],
    ]);
    expect(PRESETS[0]?.count).toBeLessThan(PRESETS[1]?.count ?? 0);
    expect(PRESETS[1]?.count).toBeLessThan(PRESETS[2]?.count ?? 0);
    expect(layoutForCount(4)).toEqual({ cols: 2, rows: 2, count: 4 });
    expect(layoutForCount(9)).toEqual({ cols: 3, rows: 3, count: 9 });
    expect(layoutForCount(16)).toEqual({ cols: 4, rows: 4, count: 16 });
  });

  it("keeps level, hint, and header taps large", () => {
    const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
    expect(minHeight(css, ".level-choice")).toBeGreaterThanOrEqual(80);
    expect(minHeight(css, ".hint-button")).toBeGreaterThanOrEqual(72);
    expect(minHeight(css, ".header-button")).toBeGreaterThanOrEqual(64);
    expect(minHeight(css, ".text-button")).toBeGreaterThanOrEqual(64);
  });
});

describe("gentle hint and win celebration", () => {
  it("tells the child to keep going", () => {
    expect(gentleHintNote("jigsaw")).toBe("Look at the glow. You still place the piece.");
    expect(gentleHintNote("sliding")).toBe("Try the glowing picture. You still slide it.");
  });

  it("uses quiet confetti, and stars when motion is reduced", () => {
    vi.stubGlobal("AudioContext", class {
      currentTime = 0;
      state = "running";
      createOscillator() {
        return { type: "triangle", frequency: { setValueAtTime() {} }, connect() {}, start() {}, stop() {}, onended: null };
      }
      createGain() {
        return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }, connect() {} };
      }
      resume() {
        return Promise.resolve();
      }
      close() {
        return Promise.resolve();
      }
    });
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    expect(prefersReducedMotion()).toBe(false);
    expect(triggerCelebration(true)).toBe("confetti");
    expect(triggerCelebration(false)).toBe("confetti");
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    expect(prefersReducedMotion()).toBe(true);
    expect(triggerCelebration(true)).toBe("still");
    expect(triggerCelebration(false)).toBe("still");
    vi.unstubAllGlobals();
  });

  it("names the mute button in plain words", () => {
    expect(soundButtonLabel(true)).toBe("Quiet");
    expect(soundButtonLabel(false)).toBe("Hear sound");
  });
});

function minHeight(css: string, selector: string): number {
  const blocks = css.match(/[^{}]+\{[^}]*\}/g) ?? [];
  let found = 0;
  for (const block of blocks) {
    const head = block.split("{")[0] ?? "";
    const body = block.split("{")[1] ?? "";
    const listed = head.split(",").some((part) => part.trim() === selector);
    if (!listed) continue;
    const height = body.match(/min-height:\s*(\d+)px/);
    if (height?.[1]) found = Number(height[1]);
  }
  return found;
}
