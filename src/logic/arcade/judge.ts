import { replay } from './core';
import { DACH, STANDARD } from './levels';
import type { Rules, Move, Slip } from './types';

/** Obergrenze: Mehr schaut diese Prüfung nicht an. Unter null lehnt sie immer ab. */
export const withinLimit = (slip: Slip, limit: number): boolean => slip.funken >= 0 && slip.funken <= limit;

export interface Recount {
  /** Was der Server mit seinen eigenen Regeln zählt; ohne Züge gibt es nichts zu zählen. */
  funken: number | null;
  ok: boolean;
}

/** Der Server spielt die Züge selbst nach. Er braucht die Behauptung nicht mehr, er vergleicht sie nur. */
export function recount(slip: Slip): Recount {
  if (!slip.zuege) return { funken: null, ok: false };
  const run = replay(DACH, STANDARD, slip.zuege);
  return { funken: run.taken.length, ok: run.done && run.taken.length === slip.funken };
}

/** Eine Runde mit eigenen Werten gegen dieselben Züge auf dem Server. `gebremst`: Dort kam etwas anderes heraus (wie `recount`). */
export function compare(rules: Rules, moves: readonly Move[]) {
  const own = replay(DACH, rules, moves);
  const server = replay(DACH, STANDARD, moves);
  return { own, server, gebremst: own.done && (!server.done || server.taken.length !== own.taken.length) };
}
