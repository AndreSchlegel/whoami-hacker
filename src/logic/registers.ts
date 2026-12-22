/** Prüfung und Zugriff für `marks` und `dials` (Spielstand v12). Nur `Object.hasOwn`, damit `__proto__` und Co. nie gelten. */
import { DIALS, MARK_TASKS } from '../content/de/registers';
import { LIMITS } from '../engine/limits';
import type { DialId, GameState, TaskId } from '../engine/types';

/** Bekannte Aufgabe, nur bekannte Kennungen, keine doppelt, höchstens `max`. */
export function validMarks(task: TaskId, items: unknown): items is string[] {
  if (!Object.hasOwn(MARK_TASKS, task) || !Array.isArray(items)) return false;
  const def = MARK_TASKS[task];
  if (items.length > Math.min(def.max, LIMITS.marks) || new Set(items).size !== items.length) return false;
  return items.every((i) => typeof i === 'string' && def.items.includes(i));
}

/** Bekannter Regler, ganze Zahl innerhalb der Grenzen. */
export function validDial(dial: DialId, value: unknown): value is number {
  if (!Object.hasOwn(DIALS, dial) || !Number.isInteger(value)) return false;
  const def = DIALS[dial];
  return (value as number) >= def.min && (value as number) <= def.max;
}

/** Markierungen einer Aufgabe; ohne Eintrag leer. */
export const marksOf = (state: Pick<GameState, 'marks'>, task: TaskId): string[] => (Object.hasOwn(state.marks, task) ? state.marks[task] : []);

/** Wert eines Reglers; ohne Eintrag der Startwert aus dem Register. */
export function dialOf(state: Pick<GameState, 'dials'>, dial: DialId): number {
  if (Object.hasOwn(state.dials, dial)) return state.dials[dial];
  return Object.hasOwn(DIALS, dial) ? DIALS[dial].start : 0;
}
