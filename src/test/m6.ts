/** Durchspiel-Helfer für Mission 6 mit dem echten Reducer (Story-, Integrations- und Komponententests). */
import { BEATS } from '../content/de/story';
import { BOGEN, clueOf, dialId, HERKUNFT_KARTEN, LEISTUNGEN, SCHALTER_IDS, type Empfehlung, type M6Task, type Stellung } from '../content/de/planino';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import { moneyPath, moneySlots } from '../logic/pruefstand';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { loginWith, logout } from './login';

const T = 1_000;
export const m6Reducer = createReducer(BEATS);
type Payload<A> = A extends { now: number } ? Omit<A, 'now'> : A;
export const act6 = (s: GameState, a: Payload<Action>) => m6Reducer(s, { ...a, now: T } as Action);
export const emit6 = (s: GameState, event: string) => act6(s, { type: 'emit', event });
export const beat6 = (s: GameState) => BEATS[s.beat]?.id;
export const fails6 = (s: GameState) => s.puzzle?.totalFails ?? 0;

export function choose6(s: GameState, choiceId: ChoiceId): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return act6(s, { type: 'choose', messageId: msg.id, choiceId });
}

export function directM6(settings: Partial<Settings> = {}): GameState {
  return m6Reducer(initialState(), { type: 'startMission', mission: 'm6', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
}

/** Karten legen und prüfen. */
export const solve6 = (s: GameState, task: M6Task, cards: Record<string, string>): GameState =>
  act6(Object.entries(cards).reduce((acc, [slot, card]) => act6(acc, { type: 'pruefPlace', task, slot, card }), s), { type: 'pruefCheck', task });

export const PROFIL_LOESUNG = { wohnort1: 'z07', wohnort2: 'z16', hobby1: 'z04', hobby2: 'z14', schlaf1: 'z09', schlaf2: 'z18' };
export const SCHALTER_LOESUNG: Stellung = { mitteilungen: 1, standort: 0, kontakte: 0, hintergrund: 1, teilen: 0, mikrofon: 0 };
/** Eingaben im Terminal auf dem kurzen Weg (Lesebudget D17: Adressen, Regeln, Unterlagen und die drei Filter). */
export const M6_INPUT = {
  mitschnitt: ['cat adressen.txt', 'grep Ort mitschnitt.log'],
  profil: ['cat regeln.txt', 'grep Bildschirm mitschnitt.log'],
  irrtum: ['grep 03:12 mitschnitt.log'],
  geldweg: ['cat Geldweg/rechnung.txt', 'cat Geldweg/preisliste.txt', 'cat Geldweg/antwort-planino.txt'],
} as const;
const run = (s: GameState, inputs: readonly string[]) => inputs.reduce((acc, raw) => act6(acc, { type: 'terminalRun', raw }), s);
const collect = (s: GameState, lines: readonly string[]) => lines.reduce((acc, id) => act6(acc, { type: 'collectClue', id: clueOf(id) }), s);
export const setSwitches = (s: GameState, st: Stellung) => SCHALTER_IDS.reduce((acc, k) => act6(acc, { type: 'setDial', dial: dialId(k), value: st[k] }), s);

export const M6_STEPS = {
  accept: (s: GameState) => emit6(s, 'mail.action:planino-anfrage'),
  login: (s: GameState) => loginWith(m6Reducer, s, 'm6-test-handy'),
  ort: (s: GameState) => choose6(run(s, M6_INPUT.mitschnitt), 'm6-ort-glanzwerbung'),
  profil: (s: GameState) => solve6(collect(run(s, M6_INPUT.profil), Object.values(PROFIL_LOESUNG)), 'm6-profil', PROFIL_LOESUNG),
  irrtum: (s: GameState) => solve6(collect(run(s, M6_INPUT.irrtum), ['z08']), 'm6-irrtum', { schlaf: 'z08' }),
  herkunft: (s: GameState) => solve6(s, 'm6-herkunft', HERKUNFT_KARTEN),
  geldweg: (s: GameState) => {
    const all: Record<string, string> = { ...Object.fromEntries(Object.entries(moneyPath()).map(([k, v]) => [k, String(v)])), ...LEISTUNGEN };
    return solve6(run(s, M6_INPUT.geldweg), 'm6-geldweg', Object.fromEntries(moneySlots(s.settings.style).map((p) => [p, all[p]])));
  },
  schalter: (s: GameState) => act6(setSwitches(s, SCHALTER_LOESUNG), { type: 'probelauf' }),
  umfrage: (s: GameState) => choose6(s, 'm6-umfrage-3'),
  bogen: (s: GameState) => solve6(s, 'm6-bogen', BOGEN),
  wahl: (s: GameState, app: Empfehlung) => act6(s, { type: 'pruefWahl', app }),
  antwort: (s: GameState) => emit6(s, `mail.action:${s.mails.find((m) => m.startsWith('planino-folge-'))}`),
  logout: (s: GameState) => logout(m6Reducer, s),
  close: (s: GameState) => act6(s, { type: 'closeOverlay' }),
};

/** Spielt Mission 6 von der ungelesenen Mail bis zum offenen Abschluss-Overlay und sammelt alle Zwischenstände. */
export function playM6(start: GameState, opts: { app?: Empfehlung; challenge?: boolean; early?: boolean } = {}): GameState[] {
  const states: GameState[] = [start];
  const step = (f: (s: GameState) => GameState) => states.push(f(states[states.length - 1]));
  for (const k of ['accept', 'login', 'ort', 'profil', 'irrtum', 'herkunft', 'geldweg', 'schalter'] as const) step(M6_STEPS[k]);
  if (opts.challenge) step(M6_STEPS.umfrage);
  step(M6_STEPS.bogen);
  if (opts.early) step(M6_STEPS.logout);
  step((s) => M6_STEPS.wahl(s, opts.app ?? 'planino'));
  step(M6_STEPS.antwort);
  if (!opts.early) step(M6_STEPS.logout);
  return states;
}
