export type SoundKind = "snap" | "slide" | "win" | "hint";

let audioContext: AudioContext | null = null;

function context(): AudioContext {
  audioContext ??= new AudioContext();
  return audioContext;
}

export function playTone(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = context();
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, now);

  if (kind === "snap") {
    oscillator.frequency.setValueAtTime(520, now);
    oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    oscillator.start(now);
    oscillator.stop(now + 0.18);
    return;
  }
  if (kind === "slide") {
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(280, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    oscillator.start(now);
    oscillator.stop(now + 0.12);
    return;
  }
  if (kind === "hint") {
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(440, now);
    oscillator.frequency.setValueAtTime(554, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    oscillator.start(now);
    oscillator.stop(now + 0.3);
    return;
  }
  if (kind === "win") {
    oscillator.frequency.setValueAtTime(523, now);
    oscillator.frequency.setValueAtTime(659, now + 0.12);
    oscillator.frequency.setValueAtTime(784, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    oscillator.start(now);
    oscillator.stop(now + 0.52);
    return;
  }
  const unexpected: never = kind;
  throw new Error(`Unknown sound ${String(unexpected)}`);
}
