export type SoundKind = "snap" | "slide" | "win" | "hint";

export type CelebrationVisual = "confetti" | "still";

let audioContext: AudioContext | null = null;

const PEAK = 0.04;

function context(): AudioContext {
  audioContext ??= new AudioContext();
  return audioContext;
}

export function prefersReducedMotion(): boolean {
  if (typeof matchMedia !== "function") return false;
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function resetSoundForTests(): void {
  const current = audioContext;
  audioContext = null;
  if (current && "close" in current) void current.close();
}

function blip(
  ctx: AudioContext,
  start: number,
  frequency: number,
  duration: number,
  peak: number,
  type: OscillatorType,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

/**
 * Original tones synthesized in the browser. Nothing is loaded from a file.
 * Peaks stay at or below 0.04 so a phone speaker stays quiet.
 */
export function playTone(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = context();
  if (ctx.state === "suspended") void ctx.resume();
  const now = ctx.currentTime;
  const calm = prefersReducedMotion();

  if (kind === "snap") {
    if (calm) {
      blip(ctx, now, 640, 0.08, PEAK * 0.8, "triangle");
      return;
    }
    blip(ctx, now, 523.25, 0.05, PEAK, "triangle");
    blip(ctx, now + 0.04, 783.99, 0.07, PEAK * 0.8, "sine");
    return;
  }
  if (kind === "slide") {
    blip(ctx, now, calm ? 320 : 294, calm ? 0.06 : 0.08, PEAK * 0.7, "triangle");
    return;
  }
  if (kind === "hint") {
    if (calm) {
      blip(ctx, now, 440, 0.08, PEAK * 0.7, "sine");
      return;
    }
    blip(ctx, now, 440, 0.1, PEAK * 0.8, "sine");
    blip(ctx, now + 0.12, 554, 0.1, PEAK * 0.7, "sine");
    return;
  }
  if (kind === "win") {
    const notes = calm ? [784] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      blip(ctx, now + index * 0.08, frequency, calm ? 0.12 : 0.15, PEAK, "triangle");
    });
    return;
  }
  const unexpected: never = kind;
  throw new Error(`Unknown sound ${String(unexpected)}`);
}

export function triggerCelebration(soundOn: boolean): CelebrationVisual {
  playTone("win", soundOn);
  return prefersReducedMotion() ? "still" : "confetti";
}
