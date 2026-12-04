export type SoundKind = "snap" | "slide" | "win";

const PEAK = 0.05;

let audioContext: AudioContext | null = null;

function context(): AudioContext {
  audioContext ??= new AudioContext();
  return audioContext;
}

function tone(
  ctx: AudioContext,
  start: number,
  frequency: number,
  duration: number,
  peak: number,
  type: OscillatorType,
  glideTo?: number,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (glideTo !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + duration);
  }
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.03, duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playTone(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = context();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    if (kind === "snap") {
      tone(ctx, now, 520, 0.12, PEAK, "sine", 780);
      tone(ctx, now, 1040, 0.08, 0.02, "triangle");
      return;
    }
    if (kind === "slide") {
      tone(ctx, now, 320, 0.08, 0.035, "triangle", 240);
      return;
    }
    if (kind === "win") {
      const notes = [523, 659, 784, 1046];
      notes.forEach((frequency, index) => {
        tone(ctx, now + index * 0.11, frequency, 0.18, 0.045, "triangle");
      });
      return;
    }
    const unexpected: never = kind;
    throw new Error(`Unknown sound ${String(unexpected)}`);
  } catch {
    // The puzzle keeps going when this browser will not play sound.
  }
}
