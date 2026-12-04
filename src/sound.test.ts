import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playTone, prefersReducedMotion, resetSoundForTests, triggerCelebration } from "./sound";

type GainCall = { method: string; value: number };

let constructed = 0;
let started = 0;
let gainCalls: GainCall[] = [];

class FakeContext {
  state = "running";
  currentTime = 0;
  destination = {};

  constructor() {
    constructed += 1;
  }

  resume(): Promise<void> {
    return Promise.resolve();
  }

  close(): void {
    this.state = "closed";
  }

  createOscillator() {
    return {
      type: "sine" as OscillatorType,
      frequency: {
        setValueAtTime() {},
        exponentialRampToValueAtTime() {},
      },
      connect() {},
      start() {
        started += 1;
      },
      stop() {},
    };
  }

  createGain() {
    return {
      gain: {
        setValueAtTime(_value: number) {
          gainCalls.push({ method: "set", value: _value });
        },
        exponentialRampToValueAtTime(value: number) {
          gainCalls.push({ method: "ramp", value });
        },
      },
      connect() {},
    };
  }
}

function motion(reduced: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

beforeEach(() => {
  constructed = 0;
  started = 0;
  gainCalls = [];
  resetSoundForTests();
  vi.stubGlobal("AudioContext", FakeContext);
  motion(false);
});

afterEach(() => {
  resetSoundForTests();
  vi.unstubAllGlobals();
});

describe("sound setting", () => {
  it("stays silent when sound is off", () => {
    playTone("snap", false);
    playTone("slide", false);
    playTone("win", false);
    expect(constructed).toBe(0);
    expect(started).toBe(0);
  });

  it("plays a short quiet snap and win when sound is on", () => {
    playTone("snap", true);
    const snapNotes = started;
    playTone("win", true);
    expect(snapNotes).toBe(2);
    expect(started).toBe(6);
    const loudest = Math.max(...gainCalls.map((call) => call.value));
    expect(loudest).toBeLessThanOrEqual(0.04);
    expect(loudest).toBeGreaterThan(0);
  });

  it("uses fewer notes when motion is reduced", () => {
    motion(true);
    expect(prefersReducedMotion()).toBe(true);
    playTone("snap", true);
    expect(started).toBe(1);
    playTone("win", true);
    expect(started).toBe(2);
  });
});

describe("celebration trigger", () => {
  it("starts the win sound and confetti when sound and motion are allowed", () => {
    expect(triggerCelebration(true)).toBe("confetti");
    expect(started).toBe(4);
  });

  it("skips the win sound when sound is off and still shows confetti", () => {
    expect(triggerCelebration(false)).toBe("confetti");
    expect(constructed).toBe(0);
  });

  it("shows a still celebration when motion is reduced", () => {
    motion(true);
    expect(triggerCelebration(true)).toBe("still");
    expect(started).toBe(1);
    resetSoundForTests();
    constructed = 0;
    started = 0;
    expect(triggerCelebration(false)).toBe("still");
    expect(constructed).toBe(0);
  });
});
