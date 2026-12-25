import { describe, expect, it } from "vitest";
import { isNearMiss, shouldSnap, snapPad } from "./snap";

const slot = { left: 100, right: 180, top: 100, bottom: 180, width: 80, height: 80 };

describe("magnetic snap", () => {
  it("uses a generous pad so small hands can drop near the slot", () => {
    expect(snapPad(80)).toBeGreaterThanOrEqual(36);
    expect(snapPad(40)).toBe(36);
  });

  it("snaps when the finger lands inside or just beside the slot", () => {
    expect(shouldSnap(140, 140, slot)).toBe(true);
    expect(shouldSnap(70, 140, slot)).toBe(true);
    expect(shouldSnap(20, 20, slot)).toBe(false);
  });

  it("treats a close miss as a near miss, not a snap", () => {
    expect(isNearMiss(40, 140, slot)).toBe(true);
    expect(isNearMiss(140, 140, slot)).toBe(false);
  });
});
