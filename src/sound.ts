export type SoundKind = "snap" | "slide" | "win" | "hint";

type LiveTone = {
  osc: OscillatorNode;
  gain: GainNode;
};

let audioContext: AudioContext | null = null;
const live: LiveTone[] = [];

function context(): AudioContext {
  audioContext ??= new AudioContext();
  return audioContext;
}

export function soundButtonLabel(soundOn: boolean): string {
  return soundOn ? "Quiet" : "Hear sound";
}

export type CelebrationVisual = "confetti" | "still";

const WIN_PEAK = 0.04;

export function prefersReducedMotion(): boolean {
  if (typeof matchMedia !== "function") return false;
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function blip(ctx: AudioContext, start: number, frequency: number, duration: number, peak: number): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  begin(oscillator, gain, start, start + duration + 0.02);
}

export function stopSounds(): void {
  const ctx = audioContext;
  const now = ctx?.currentTime ?? 0;
  for (const item of live.splice(0)) {
    try {
      if (ctx) {
        item.gain.gain.cancelScheduledValues(now);
        item.gain.gain.setValueAtTime(0.0001, now);
      }
      item.osc.stop();
    } catch {
      // The tone already ended.
    }
  }
}

function begin(osc: OscillatorNode, gain: GainNode, start: number, stop: number): void {
  live.push({ osc, gain });
  osc.onended = () => {
    const index = live.findIndex((item) => item.osc === osc);
    if (index >= 0) live.splice(index, 1);
  };
  osc.start(start);
  osc.stop(stop);
}

export function playTone(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = context();
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  const now = ctx.currentTime;

  if (kind === "snap") {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);
    oscillator.frequency.setValueAtTime(520, now);
    oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    begin(oscillator, gain, now, now + 0.18);
    return;
  }
  if (kind === "slide") {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(280, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    begin(oscillator, gain, now, now + 0.12);
    return;
  }
  if (kind === "hint") {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(440, now);
    oscillator.frequency.setValueAtTime(554, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    begin(oscillator, gain, now, now + 0.3);
    return;
  }
  if (kind === "win") {
    const calm = prefersReducedMotion();
    const notes = calm ? [784] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      blip(ctx, now + index * 0.08, frequency, calm ? 0.12 : 0.15, WIN_PEAK);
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
