/**
 * Ressourcen-Grenzen der animierten Hintergründe (design.md D3): Bildrate, Dichte, Sparstufe.
 * Rein und deterministisch; die Zeichenschleife in `ui/DesktopBackground.tsx` ruft diese Funktionen auf.
 */

/** Mindestabstand zweier Bilder: höchstens 30 Bilder pro Sekunde. */
export const FRAME_MS = 33;
export const MAX_POINTS = 80;
/** Richtwert: ein Punkt je 18 000 px² Fläche. */
export const AREA_PER_POINT = 18_000;
/** Ist die mittlere Bildzeit über das Fenster länger (unter 15 fps), wird heruntergestuft. */
export const SLOW_MS = 66;
export const WINDOW_MS = 3_000;
/** Längere Lücken (verborgener Tab, Ruckler beim Laden) zählen nicht als Bildzeit. */
export const GAP_MS = 1_000;

export type Level = 'full' | 'reduced' | 'still';

export function shouldDraw(now: number, last: number | null): boolean {
  return last === null || now - last >= FRAME_MS;
}

/** Zahl der Elemente für eine Fläche; die Sparstufe halbiert sie. */
export function density(w: number, h: number, level: Level = 'full'): number {
  const full = Math.max(4, Math.min(MAX_POINTS, Math.round((Math.max(0, w) * Math.max(0, h)) / AREA_PER_POINT)));
  return level === 'full' ? full : Math.max(4, Math.round(full / 2));
}

export interface Governor {
  level: Level;
  /** Zeitpunkt des letzten gezeichneten Bildes. */
  last: number | null;
  /** Beginn des laufenden Messfensters. */
  start: number | null;
  sum: number;
  count: number;
}

export function governor(): Governor {
  return { level: 'full', last: null, start: null, sum: 0, count: 0 };
}

const DOWN: Record<Level, Level> = { full: 'reduced', reduced: 'still', still: 'still' };

/**
 * Sparstufen-Automat `full → reduced → still`: nach jedem gezeichneten Bild aufrufen. Ist der Mittelwert der Bildzeit
 * über 3 s größer als 66 ms, geht es eine Stufe herunter. Hochgestuft wird in einer Sitzung nie (kein Hin und Her).
 */
export function track(g: Governor, now: number): Governor {
  if (g.last === null || now - g.last > GAP_MS || now < g.last) return { ...g, last: now, start: null, sum: 0, count: 0 };
  const start = g.start ?? g.last;
  const sum = g.sum + (now - g.last);
  const count = g.count + 1;
  if (now - start < WINDOW_MS) return { ...g, last: now, start, sum, count };
  const level = sum / count > SLOW_MS ? DOWN[g.level] : g.level;
  return { level, last: now, start: null, sum: 0, count: 0 };
}
