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
    const notes = [523, 659, 784, 1046];
    for (let index = 0; index < notes.length; index += 1) {
      const frequency = notes[index];
      if (frequency === undefined) continue;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      const start = now + index * 0.14;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      begin(oscillator, gain, start, start + 0.3);
    }
    return;
  }
  const unexpected: never = kind;
  throw new Error(`Unknown sound ${String(unexpected)}`);
}
