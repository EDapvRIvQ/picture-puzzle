export type FinishCelebration = {
  sound: "win" | null;
  confetti: boolean;
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function planFinishCelebration(input: { soundOn: boolean; reducedMotion: boolean }): FinishCelebration {
  return {
    sound: input.soundOn ? "win" : null,
    confetti: !input.reducedMotion,
  };
}
