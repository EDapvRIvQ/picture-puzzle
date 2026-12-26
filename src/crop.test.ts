import { describe, expect, it } from "vitest";
import { cropWindow, defaultCrop, touchUpFilter } from "./crop";

describe("photo crop", () => {
  it("starts with a square crop of the middle of a wide photo", () => {
    const window = cropWindow(1200, 900, defaultCrop());
    expect(window.sw).toBe(900);
    expect(window.sh).toBe(900);
    expect(window.sx).toBe(150);
    expect(window.sy).toBe(0);
  });

  it("keeps the whole photo when that shape is chosen", () => {
    const window = cropWindow(1200, 900, { ...defaultCrop(), shape: "photo" });
    expect(window).toEqual({ sx: 0, sy: 0, sw: 1200, sh: 900 });
  });

  it("zooms in and can pan toward an edge", () => {
    const zoomed = cropWindow(1000, 1000, { ...defaultCrop(), zoom: 2, panX: 1, panY: -1 });
    expect(zoomed.sw).toBe(500);
    expect(zoomed.sh).toBe(500);
    expect(zoomed.sx).toBe(500);
    expect(zoomed.sy).toBe(0);
  });

  it("offers kid-safe client-side looks", () => {
    expect(touchUpFilter("plain")).toBe("none");
    expect(touchUpFilter("brighter")).toContain("brightness");
    expect(touchUpFilter("warmer")).toContain("sepia");
    expect(touchUpFilter("cooler")).toContain("hue-rotate");
    expect(touchUpFilter("softer")).toContain("contrast");
  });
});
