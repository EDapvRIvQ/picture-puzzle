import { beforeEach, describe, expect, it, vi } from "vitest";

type Recorded = { peaks: number[]; stops: number[]; oscillators: number };

function installAudio(recorded: Recorded) {
  class FakeContext {
    currentTime = 0;
    state = "running";
    destination = {};

    resume() {
      return Promise.resolve();
    }

    createOscillator() {
      recorded.oscillators += 1;
      return {
        type: "sine",
        frequency: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
        start() {},
        stop(time: number) {
          recorded.stops.push(time);
        },
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime(value: number) {
            recorded.peaks.push(value);
          },
        },
        connect() {},
      };
    }
  }

  vi.stubGlobal("AudioContext", FakeContext);
}

describe("puzzle sounds", () => {
  let recorded: Recorded;
  let playTone: typeof import("./sound").playTone;

  beforeEach(async () => {
    recorded = { peaks: [], stops: [], oscillators: 0 };
    installAudio(recorded);
    vi.resetModules();
    ({ playTone } = await import("./sound"));
  });

  it("stays silent when sound is off", () => {
    playTone("snap", false);
    playTone("win", false);
    playTone("slide", false);
    expect(recorded.oscillators).toBe(0);
    expect(recorded.peaks).toEqual([]);
  });

  it("keeps the piece snap short and quiet", () => {
    playTone("snap", true);
    expect(recorded.oscillators).toBeGreaterThan(0);
    expect(recorded.peaks.length).toBeGreaterThan(0);
    expect(Math.max(...recorded.peaks)).toBeLessThanOrEqual(0.06);
    expect(Math.max(...recorded.stops)).toBeLessThanOrEqual(0.2);
  });

  it("keeps the finish cheer short and quiet", () => {
    playTone("win", true);
    expect(recorded.oscillators).toBeGreaterThanOrEqual(3);
    expect(Math.max(...recorded.peaks)).toBeLessThanOrEqual(0.06);
    expect(Math.max(...recorded.stops)).toBeLessThanOrEqual(0.7);
  });
});
