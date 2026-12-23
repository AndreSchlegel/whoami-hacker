import type { AppId, Beat, ConvId, GameState, MissionDef, Stepped } from '../engine/types';
import { TEXTS, type TextKey } from '../content/de/texts';
import { MISSIONS } from '../content/de/missions';
import { resolveText, ui } from './text';
import { waitingGate } from './sensitive';
import { conditionsMet } from '../engine/reducer';
import { unreadConvs, unreadCount, unreadMailCount } from '../engine/selectors';
import { BEATS } from '../content/de/story';
import { hasApp } from './device';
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
  const unlocked = (app: AppId | null | undefined): app is AppId => !!app && hasApp(state, app);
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

/** Aufgabe des aktuellen Zustands (task-display): Schlüssel in `TEXTS`, sonst ein gemeinsamer Text aus `ui.ts`. */
export type TaskRef = { kind: 'text'; key: TextKey } | { kind: 'ui'; key: 'task.overlay' | 'task.end' };

/** Letzter Beat von Mission 4: Danach vergibt keine Mission mehr einen Rang, die Auftragsmappe beginnt. */
const LAST_RANK_BEAT = 'm4-neon';

/** Gibt es nach Mission 4 noch etwas zu spielen? */
export const hasMissionsAfterNeon = (beats: readonly Beat[] = BEATS): boolean => beats.at(-1)?.id !== LAST_RANK_BEAT;

/** Steht der Spielstand hinter Mission 4? Ab hier gibt es „Hilfe für dich“ in der Taskleiste. */
export const isAfterNeon = (state: Pick<GameState, 'beat'>, beats: readonly Beat[] = BEATS): boolean =>
  state.beat > beats.findIndex((b) => b.id === LAST_RANK_BEAT);

/** Ist die Geschichte bis hierhin zu Ende (letzter Beat, alle Bedingungen erfüllt)? */
export function storyFinished(state: GameState, beats: readonly Beat[] = BEATS): boolean {
  const beat = beats[state.beat];
  return !!beat && state.beat === beats.length - 1 && beat.until.length > 0 && beat.until.every((f) => state.flags.includes(f));
}

/**
 * Aufgabentext des Beats (design.md D1): erster passender Eintrag von `task`; Beats ohne eigenen Text (nur ein
 * Overlay) zeigen `task.overlay`; nach dem letzten Beat gilt `task.end`.
 */
export function currentTask(state: GameState, beats: readonly Beat[] = BEATS): TaskRef {
  if (storyFinished(state, beats)) return { kind: 'ui', key: 'task.end' };
  if (waitingGate(state)) return { kind: 'text', key: 'task.tor' };
  const key = stepValue(beats[state.beat]?.task, 'text', state.flags);
  return key ? { kind: 'text', key } : { kind: 'ui', key: 'task.overlay' };
}

/** Aktive Mission: die letzte, deren erster Beat vor oder auf dem aktuellen Beat liegt (design.md D1). */
export function currentMission(state: GameState, beats: readonly Beat[] = BEATS): MissionDef {
  let found = MISSIONS[0];
  for (const m of MISSIONS) {
    const i = beats.findIndex((b) => b.id === m.firstBeat);
    if (i >= 0 && i <= state.beat) found = m;
  }
  return found;
}

/**
 * Mission, unter der Pinnwand und Chat gerade einordnen: Am Tor eines Auftrags mit Vorwarnung ist es noch die davor,
 * damit weder Nummer noch Titel vor der Vorwarnung erscheinen.
 */
export function shownMission(state: GameState, beats: readonly Beat[] = BEATS): MissionDef {
  const m = currentMission(state, beats);
  return waitingGate(state) ? (MISSIONS[MISSIONS.indexOf(m) - 1] ?? m) : m;
}

/** Kurzform der Mission für die Taskleiste: „Prolog“ oder „M2“. */
export function missionShort(m: MissionDef): string {
  return m.id === 'prolog' ? ui('task.short.prolog') : ui('task.short.mission', { n: m.id.replace(/^m/, '') });
}

/** Vollständiger Aufgabentext im Spielstil. */
export function taskText(state: GameState, beats: readonly Beat[] = BEATS): string {
  const t = currentTask(state, beats);
  return t.kind === 'ui' ? ui(t.key) : resolveText(TEXTS[t.key], state.settings.style);
}
