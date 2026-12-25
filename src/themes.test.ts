import { beforeEach, describe, expect, it, vi } from "vitest";
// The stylesheet is read as text so the reduced-motion rule can be checked.
import { readFileSync } from "node:fs";
import { contrastRatio, loadTheme, readablePairs, resolveThemeId, saveTheme, themeStyles, THEMES } from "./themes";

class MemoryStorage {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  key(): string | null {
    return null;
  }

  get length(): number {
    return this.map.size;
  }
}

beforeEach(() => {
  vi.stubGlobal("localStorage", new MemoryStorage());
});

describe("theme choice", () => {
  it("uses Classic when nothing is saved", () => {
    expect(loadTheme()).toBe("classic");
    expect(resolveThemeId(null)).toBe("classic");
    expect(resolveThemeId("")).toBe("classic");
  });

  it("saves a theme and restores it", () => {
    saveTheme("ocean");
    expect(loadTheme()).toBe("ocean");
    saveTheme("candy");
    expect(loadTheme()).toBe("candy");
  });

  it("uses Classic when the saved theme is not one we know", () => {
    localStorage.setItem("picture-puzzle-theme", "rainbow");
    expect(loadTheme()).toBe("classic");
    expect(resolveThemeId("space")).toBe("space");
  });

  it("offers Classic and five kid themes", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual([
      "classic",
      "ocean",
      "jungle",
      "space",
      "farm",
      "candy",
      "bayou",
      "meadow",
      "night",
      "trail",
    ]);
    expect(THEMES.map((theme) => theme.name)).toEqual([
      "Classic",
      "Ocean",
      "Jungle",
      "Space",
      "Farm",
      "Candy",
      "Bayou Marsh",
      "Sunny Meadow",
      "Starry Night",
      "Forest Trail",
    ]);
  });
});

describe("readable colors", () => {
  it("keeps Classic text readable on the page and on cards", () => {
    const classic = THEMES.find((theme) => theme.id === "classic");
    expect(classic).toBeDefined();
    if (!classic) return;
    for (const background of ["#ff7eb6", "#5cc8ff", "#6ee7a8", "#fffaf3"]) {
      expect(contrastRatio(classic.ink, background), `ink on ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the Classic orange button at least 4.5 to 1", () => {
    const classic = THEMES.find((theme) => theme.id === "classic");
    expect(classic).toBeDefined();
    if (!classic) return;
    expect(contrastRatio(classic.primaryInk, classic.primaryBg)).toBeGreaterThanOrEqual(4.5);
    const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
    expect(css).toContain(`background: ${classic.primaryBg}`);
    expect(css).toContain(`color: ${classic.primaryInk}`);
  });

  it("keeps the new themes at WCAG AA for text", () => {
    for (const theme of THEMES) {
      if (theme.id === "classic") continue;
      for (const pair of readablePairs(theme)) {
        expect(contrastRatio(pair.foreground, pair.background), `${theme.id} ${pair.label}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("theme styles", () => {
  it("paints the new themes and leaves the Classic rules alone", () => {
    const css = themeStyles();
    expect(css).not.toContain('[data-theme="classic"]');
    for (const theme of THEMES) {
      if (theme.id === "classic") continue;
      expect(css).toContain(`html[data-theme="${theme.id}"]`);
      expect(css).toContain(theme.primaryBg);
      expect(css).toContain(theme.boardRing);
    }
    expect(css).toContain("clip-path");
    expect(css).toMatch(/html\[data-theme="farm"\] body \{[^}]*animation:\s*none/);
    expect(css).toContain("@media print");
  });

  it("turns off theme-tile motion when the device asks for less motion", () => {
    const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toContain(".sky-piece");
    expect(reduced).toContain(".theme-tile");
    expect(reduced).toContain("animation: none");
  });
});
