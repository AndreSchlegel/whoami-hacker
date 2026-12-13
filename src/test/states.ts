/** Echte Spielzustände an bestimmten Story-Stellen – für Komponententests. */
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';

const T = 1_000;
const real = createReducer(BEATS);
const go = (s: GameState, ...a: Action[]) => a.reduce(real, s);
const emit = (event: string): Action => ({ type: 'emit', event, now: T });
const close: Action = { type: 'closeOverlay', now: T };

function choose(s: GameState, choiceId: string) {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return real(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

export function phoneStart(settings: Partial<Settings> = {}): GameState {
  return real(initialState(), { type: 'newGame', settings: { ...DEFAULT_SETTINGS, ...settings }, now: T });
}

/** Nyx hat sich gemeldet, die Prüfcode-Frage ist offen. */
export function atNyx(settings: Partial<Settings> = {}): GameState {
  let s = phoneStart(settings);
  s = go(s, emit('browser.visit:neon-home'), emit('puzzle.solved:hidden-word'));
  return go(s, { type: 'setName', name: 'Nova-Fuchs', now: T });
}

/** Noch am Smartphone, Kodex angenommen: Das Schließen des offenen Overlays wechselt zum Notebook. */
export function beforeDesktop(settings: Partial<Settings> = {}): GameState {
  let s = atNyx(settings);
  s = choose(s, 'fake-block');
  s = choose(s, 'verify-match');
  s = go(s, close);
  return choose(s, 'kodex-accept');
}

/** Frisch auf dem Desktop (nach Kodex und Rang Signal). */
export function desktopStart(settings: Partial<Settings> = {}): GameState {
  return go(beforeDesktop(settings), close);
}

/** Auftrag angenommen, Profil offen, noch keine Hinweise. */
export function missionStart(settings: Partial<Settings> = {}): GameState {
  return go(desktopStart(settings), emit('mail.action:auftrag'));
}

/** Nach dem Hack: Werkstatt offen. */
export function afterHack(settings: Partial<Settings> = {}): GameState {
  let s = go(missionStart(settings), { type: 'collectClue', id: 'kruemel', now: T });
  s = go(s, { type: 'attemptPassword', candidate: 'Krümel2014', now: T });
  return go(s, close, close);
}

/** Terminal freigeschaltet, `whoami` steht aus. */
export function atTerminal(settings: Partial<Settings> = {}): GameState {
  let s = go(afterHack(settings), emit('workshop.sorted'), emit('workshop.passphrase'), emit('pwmanager.setup'), emit('report.sent'));
  return go(s, close);
}

/** Abschluss-Overlay offen (Beat `m13-spark`, Overlay `rank-1`): Rang, Freischaltungen, Export-Code und Pause. */
export function atAbschluss(settings: Partial<Settings> = {}): GameState {
  const s = go(atTerminal(settings), emit('terminal:whoami'));
  if (s.overlay !== 'rank-1') throw new Error(`Erwartet Abschluss-Overlay, war ${s.overlay}`);
  return s;
}

/** Lesestand für Tests (Spielstand v10): alle Unterhaltungen gelesen, außer den genannten (dort je die letzte Nachricht ungelesen). */
export function readAllBut(s: GameState, unread: readonly GameState['messages'][number]['conv'][] = []): GameState {
  const readUpTo: GameState['readUpTo'] = {};
  for (const c of ['ayla', 'nyx', 'fake'] as const) {
    const n = s.messages.filter((m) => m.conv === c).length;
    readUpTo[c] = unread.includes(c) ? Math.max(0, n - 1) : n;
  }
  return { ...s, readUpTo };
}
