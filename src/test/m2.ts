/** Durchspiel-Helfer für Mission 2 mit dem echten Reducer (Story-, Integrations- und Komponententests). */
import { BEATS } from '../content/de/story';
import { AGPC_PATHS } from '../content/de/agpc';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { loginWith, logout } from './login';

const T = 1_000;
export const m2Reducer = createReducer(BEATS);
const emit = (s: GameState, event: string) => m2Reducer(s, { type: 'emit', event, now: T });
export const term = (s: GameState, raw: string) => m2Reducer(s, { type: 'terminalRun', raw, now: T });
export const beatId = (s: GameState) => BEATS[s.beat]?.id;

/** Wählt die jüngste offene Antwort `choiceId` im Chat. */
export function chooseOpen(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return m2Reducer(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/** Direkteinstieg in Mission 2 (Missionsauswahl). */
export function directM2(settings: Partial<Settings> = {}): GameState {
  return m2Reducer(initialState(), { type: 'startMission', mission: 'm2', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
}

export type Grenze = 'a+b' | 'a+c' | 'b' | 'c';

/** Schritte von Mission 2 ab der ungelesenen Mail; jeder Schritt liefert den neuen Zustand. */
export const M2_STEPS = {
  /** Auftrag annehmen und am ag-pc anmelden (remote-login). */
  accept: (s: GameState) => loginWith(m2Reducer, emit(s, 'mail.action:ag-anfrage'), 'm2-ag-pc'),
  /** Nur annehmen, noch nicht angemeldet. */
  acceptOnly: (s: GameState) => emit(s, 'mail.action:ag-anfrage'),
  login: (s: GameState) => loginWith(m2Reducer, s, 'm2-ag-pc'),
  findFile: (s: GameState) => term(term(s, 'cd Dokumente/AG-Orga'), 'cat Probleme.txt'),
  hidden: (s: GameState) => term(term(term(term(s, 'cd ~'), 'ls -a'), 'cat .skingen/config.txt'), 'cat .skingen/log.txt'),
  grenze: (s: GameState, way: Grenze) => {
    let x = s;
    if (way.startsWith('a')) x = chooseOpen(x, 'grenze-trick');
    if (way.endsWith('b')) x = term(chooseOpen(x, 'grenze-fragen'), `cat ${AGPC_PATHS.logins}`);
    if (way.endsWith('c')) x = chooseOpen(x, 'grenze-melden');
    return x;
  },
  process: (s: GameState) => term(term(s, 'ps'), 'kill 3170'),
  challenge: (s: GameState) => term(term(s, 'cd ~'), 'grep skingen .einstellungen/autostart.txt'),
  report: (s: GameState) => emit(s, 'report.sent:ag'),
  check: (s: GameState) => emit(s, 'check.closed:ag'),
  logout: (s: GameState) => logout(m2Reducer, s),
  close: (s: GameState) => m2Reducer(s, { type: 'closeOverlay', now: T } as Action),
};

/** Spielt Mission 2 von der ungelesenen Mail bis zum offenen Abschluss-Overlay und sammelt alle Zwischenstände. */
export function playM2(start: GameState, opts: { way?: Grenze; challenge?: boolean } = {}): GameState[] {
  const states: GameState[] = [start];
  const step = (f: (s: GameState) => GameState) => states.push(f(states[states.length - 1]));
  step(M2_STEPS.acceptOnly);
  step(M2_STEPS.login);
  step(M2_STEPS.findFile);
  step(M2_STEPS.hidden);
  step((s) => M2_STEPS.grenze(s, opts.way ?? 'c'));
  step(M2_STEPS.process);
  if (opts.challenge) step(M2_STEPS.challenge);
  step(M2_STEPS.report);
  step(M2_STEPS.check);
  step(M2_STEPS.logout);
  return states;
}
