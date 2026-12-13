import type { AppId, Beat, ConvId, GameState, Stepped } from '../engine/types';
import { conditionsMet } from '../engine/reducer';
import { unreadConvs, unreadCount, unreadMailCount } from '../engine/selectors';
import { BEATS } from '../content/de/story';
import { tipTarget } from '../content/de/tips';

/** Erster passender Eintrag eines `Stepped`-Werts (design.md D1), sonst `undefined`. */
export function stepValue<K extends string, V>(value: Stepped<K, V> | undefined, key: K, flags: readonly string[]): V | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) return value as V;
  const hit = value.find((e) => conditionsMet(flags, e.if));
  return hit ? (hit as Record<K, V>)[key] : undefined;
}

/** App, in der die Aufgabe des Beats gerade spielt, oder `null`. */
export function beatFocus(beat: Beat | undefined, flags: readonly string[]): AppId | null {
  return stepValue(beat?.focus, 'app', flags) ?? null;
}

/**
 * Das eine leuchtende App-Symbol auf dem Desktop (Vorrang-Regel, design.md D4): (1) Ziel des aktiven Tipps,
 * (2) NEON-Chat mit Ungelesenem, danach Mail mit Ungelesenem, (3) die Fokus-App des Beats, wenn sie neu ist, (4) keines.
 * Nur freigeschaltete Apps kommen in Frage.
 */
export function glowTarget(state: GameState, beats: readonly Beat[] = BEATS): AppId | null {
  const unlocked = (app: AppId | null | undefined): app is AppId => !!app && state.apps.includes(app);
  const tip = tipTarget(state.tip);
  if (unlocked(tip)) return tip;
  if (unlocked('chat') && unreadCount(state, 'nyx') > 0) return 'chat';
  if (unlocked('mail') && unreadMailCount(state) > 0) return 'mail';
  const focus = beatFocus(beats[state.beat], state.flags);
  return unlocked(focus) && state.newApps.includes(focus) ? focus : null;
}

/**
 * Variante für das Smartphone (design.md D4): Die Benachrichtigung geht allem vor; sonst das Ziel eines Tipps auf eine
 * App, sonst die neue Fokus-App. `openConv` ist die gerade offene Unterhaltung (sie erzeugt keine Benachrichtigung).
 */
export function phoneGlowTarget(state: GameState, openConv: ConvId | null, beats: readonly Beat[] = BEATS): AppId | 'notification' | null {
  if (unreadConvs(state).some((c) => c !== openConv)) return 'notification';
  const unlocked = (app: AppId | null | undefined): app is AppId => !!app && state.apps.includes(app);
  const tip = tipTarget(state.tip);
  if (unlocked(tip)) return tip;
  const focus = beatFocus(beats[state.beat], state.flags);
  return unlocked(focus) && state.newApps.includes(focus) ? focus : null;
}
