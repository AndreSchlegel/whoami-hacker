/** Kleiner deterministischer Zufall (mulberry32): gleicher Seed, gleiche Folge. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Längster Zeitschritt einer Simulation: Nach Pausen springt nichts. */
export const MAX_STEP_MS = 100;

export const clampDt = (dtMs: number) => Math.max(0, Math.min(MAX_STEP_MS, dtMs));
