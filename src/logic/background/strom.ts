/**
 * Datenstrom (Hintergrund „Datenstrom“): feine horizontale Lichtlinien ziehen mit konstanter, langsamer Geschwindigkeit
 * nach rechts und laufen links wieder ein. Rein und deterministisch (Seed); keine Mausreaktion.
 */
import { clampDt, seeded } from './random';

export interface StromLine {
  y: number;
  /** Kopf der Linie; der Schweif reicht bis `x - len`. Läuft von 0 bis `w + len`. */
  x: number;
  len: number;
  /** px/ms, konstant. */
  speed: number;
  /** Helligkeit des Kopfes (Schweif läuft auf 0 aus). */
  alpha: number;
  tone: 'cyan' | 'magenta';
}

export interface StromState {
  w: number;
  h: number;
  lines: readonly StromLine[];
}

export const STROM = {
  minSpeed: 0.02,
  maxSpeed: 0.05,
  minLen: 90,
  maxLen: 260,
  minAlpha: 0.5,
  maxAlpha: 0.9,
} as const;

export function init(w: number, h: number, seed: number, density: number): StromState {
  const rnd = seeded(seed);
  const count = Math.max(2, Math.round(density / 2));
  const lines: StromLine[] = Array.from({ length: count }, (_, i) => {
    const len = STROM.minLen + rnd() * (STROM.maxLen - STROM.minLen);
    return {
      y: Math.round(((i + 0.2 + rnd() * 0.6) * h) / count),
      x: rnd() * (w + len),
      len,
      speed: STROM.minSpeed + rnd() * (STROM.maxSpeed - STROM.minSpeed),
      alpha: STROM.minAlpha + rnd() * (STROM.maxAlpha - STROM.minAlpha),
      tone: rnd() < 0.7 ? 'cyan' : 'magenta',
    };
  });
  return { w, h, lines };
}

/** Sparstufe: jede zweite Linie bleibt (kein Neuanlegen, kein Sprung). */
export function thin(s: StromState): StromState {
  return { ...s, lines: s.lines.filter((_, i) => i % 2 === 0) };
}

export function step(s: StromState, dtMs: number): StromState {
  const dt = clampDt(dtMs);
  const lines = s.lines.map((l) => {
    const period = s.w + l.len;
    let x = l.x + l.speed * dt;
    if (x > period) x -= period;
    return { ...l, x };
  });
  return { ...s, lines };
}
