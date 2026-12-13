/** Durchspiel-Helfer für Mission 3 mit dem echten Reducer (Story-, Integrations- und Komponententests). */
import { BEATS } from '../content/de/story';
import { KISTE } from '../content/de/kiste';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { loginWith, logout } from './login';

const T = 1_000;
export const m3Reducer = createReducer(BEATS);
export const emit3 = (s: GameState, event: string) => m3Reducer(s, { type: 'emit', event, now: T });
export const term3 = (s: GameState, raw: string) => m3Reducer(s, { type: 'terminalRun', raw, now: T });
export const flag3 = (s: GameState, id: string) => m3Reducer(s, { type: 'mapFlag', id, now: T });
export const beat3 = (s: GameState) => BEATS[s.beat]?.id;

/** Wählt die jüngste offene Antwort `choiceId` im Chat. */
export function choose3(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return m3Reducer(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/** Direkteinstieg in Mission 3 (Missionsauswahl). */
export function directM3(settings: Partial<Settings> = {}): GameState {
  return m3Reducer(initialState(), { type: 'startMission', mission: 'm3', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
}

export type Grenze3 = 'a+b' | 'a+c' | 'b' | 'c';

/** Schritte von Mission 3 ab der ungelesenen Mail (Lösung per Terminal, Markieren per Karte). */
export const M3_STEPS = {
  /** Auftrag annehmen und am kiste-pc anmelden (remote-login). */
  accept: (s: GameState) => loginWith(m3Reducer, emit3(s, 'mail.action:kiste-anfrage'), 'm3-kiste-netz'),
  acceptOnly: (s: GameState) => emit3(s, 'mail.action:kiste-anfrage'),
  login: (s: GameState) => loginWith(m3Reducer, s, 'm3-kiste-netz'),
  where: (s: GameState) => term3(term3(s, 'ipconfig'), `ping ${KISTE.routerIp}`),
  ports: (s: GameState) => flag3(term3(term3(s, 'router geraete'), `scan ${KISTE.targetIp}`), KISTE.target),
  grenze: (s: GameState, way: Grenze3) => {
    let x = s;
    if (way.startsWith('a')) x = choose3(x, 'm3-grenze-scan');
    if (way.endsWith('b')) x = choose3(x, 'm3-grenze-aushang');
    if (way.endsWith('c')) x = choose3(x, 'm3-grenze-melden');
    return x;
  },
  dns: (s: GameState) =>
    term3(term3(term3(s, 'nslookup kiste.example'), `nslookup kiste.example ${KISTE.providerDnsIp}`), `router dns ${KISTE.providerDnsIp}`),
  challenge: (s: GameState) => term3(s, 'traceroute kiste.example'),
  report: (s: GameState) => emit3(s, 'report.sent:kiste'),
  check: (s: GameState) => emit3(s, 'check.closed:kiste'),
  logout: (s: GameState) => logout(m3Reducer, s),
  close: (s: GameState) => m3Reducer(s, { type: 'closeOverlay', now: T } as Action),
};

/** Spielt Mission 3 von der ungelesenen Mail bis zum offenen Abschluss-Overlay und sammelt alle Zwischenstände. */
export function playM3(start: GameState, opts: { way?: Grenze3; challenge?: boolean } = {}): GameState[] {
  const states: GameState[] = [start];
  const step = (f: (s: GameState) => GameState) => states.push(f(states[states.length - 1]));
  step(M3_STEPS.acceptOnly);
  step(M3_STEPS.login);
  step(M3_STEPS.where);
  step(M3_STEPS.ports);
  step((s) => M3_STEPS.grenze(s, opts.way ?? 'c'));
  step(M3_STEPS.dns);
  if (opts.challenge) step(M3_STEPS.challenge);
  step(M3_STEPS.report);
  step(M3_STEPS.check);
  step(M3_STEPS.logout);
  return states;
}
