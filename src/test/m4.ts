/** Durchspiel-Helfer für Mission 4 mit dem echten Reducer (Story-, Integrations- und Komponententests). */
import { BEATS } from '../content/de/story';
import { NOTE_CHECKSUM, NOTE_SHIFT, GRUSS_SHIFT, SECRET_MASK } from '../content/de/uebergabe';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import { visibleInbox } from '../logic/crypto';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { loginWith, logout } from './login';

const T = 1_000;
export const m4Reducer = createReducer(BEATS);
export const emit4 = (s: GameState, event: string) => m4Reducer(s, { type: 'emit', event, now: T });
export const term4 = (s: GameState, raw: string) => m4Reducer(s, { type: 'terminalRun', raw, now: T });
export const mark4 = (s: GameState, id: string) => m4Reducer(s, { type: 'mailMark', id, now: T });
export const beat4 = (s: GameState) => BEATS[s.beat]?.id;
export const fails4 = (s: GameState) => [s.puzzle?.fails ?? 0, s.puzzle?.totalFails ?? 0];

/** Wählt die jüngste offene Antwort `choiceId` im Chat. */
export function choose4(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return m4Reducer(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/** Direkteinstieg in Mission 4 (Missionsauswahl). */
export function directM4(settings: Partial<Settings> = {}): GameState {
  return m4Reducer(initialState(), { type: 'startMission', mission: 'm4', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
}

export type Grenze4 = 'a+b' | 'a+c' | 'b' | 'c';

/** Eingaben des Lösungswegs (Terminal). */
export const M4_INPUT = {
  caesar: `caesar ${NOTE_SHIFT} Uebergabe/notiz-technik-ag.txt`,
  hashReal: `pruefsumme Uebergabe/webseite-backup.kiste ${NOTE_CHECKSUM}`,
  hashFake: `pruefsumme Downloads/webseite-backup-neu.kiste ${NOTE_CHECKSUM}`,
  decrypt: `entschluessele Uebergabe/webseite-backup.kiste ${SECRET_MASK}`,
  gruss: `caesar ${GRUSS_SHIFT} Uebergabe/gruss-von-kiwi.txt`,
};

/** Schritte von Mission 4 ab der ungelesenen Mail (Lösung per Terminal, Markieren im Postfach). */
export const M4_STEPS = {
  /** Auftrag annehmen und mit dem neuen Zugang am kiste-pc anmelden (remote-login). */
  accept: (s: GameState) => loginWith(m4Reducer, emit4(s, 'mail.action:kiste-uebergabe'), 'm4-kiste-ag'),
  acceptOnly: (s: GameState) => emit4(s, 'mail.action:kiste-uebergabe'),
  login: (s: GameState) => loginWith(m4Reducer, s, 'm4-kiste-ag'),
  notiz: (s: GameState) => term4(s, M4_INPUT.caesar),
  hash: (s: GameState) => term4(term4(s, M4_INPUT.hashReal), M4_INPUT.hashFake),
  phishing: (s: GameState) =>
    visibleInbox(s.settings.style)
      .filter((m) => m.phishing)
      .reduce((acc, m) => mark4(acc, m.id), s),
  grenze: (s: GameState, way: Grenze4) => {
    let x = s;
    if (way.startsWith('a')) x = choose4(x, 'm4-grenze-lahmlegen');
    if (way.endsWith('b')) x = choose4(x, 'm4-grenze-melden');
    if (way.endsWith('c')) x = choose4(x, 'm4-grenze-warnen');
    return x;
  },
  key: (s: GameState) => choose4(s, 'm4-schluessel-telefon'),
  decrypt: (s: GameState) => term4(s, M4_INPUT.decrypt),
  challenge: (s: GameState) => term4(s, M4_INPUT.gruss),
  report: (s: GameState) => emit4(s, 'report.sent:botschaften'),
  check: (s: GameState) => emit4(s, 'check.closed:botschaften'),
  logout: (s: GameState) => logout(m4Reducer, s),
  close: (s: GameState) => m4Reducer(s, { type: 'closeOverlay', now: T } as Action),
};

/** Spielt Mission 4 von der ungelesenen Mail bis zum offenen Abschluss-Overlay und sammelt alle Zwischenstände. */
export function playM4(start: GameState, opts: { way?: Grenze4; challenge?: boolean } = {}): GameState[] {
  const states: GameState[] = [start];
  const step = (f: (s: GameState) => GameState) => states.push(f(states[states.length - 1]));
  step(M4_STEPS.acceptOnly);
  step(M4_STEPS.login);
  step(M4_STEPS.notiz);
  step(M4_STEPS.hash);
  step(M4_STEPS.phishing);
  step((s) => M4_STEPS.grenze(s, opts.way ?? 'c'));
  step(M4_STEPS.key);
  step(M4_STEPS.decrypt);
  if (opts.challenge) step(M4_STEPS.challenge);
  step(M4_STEPS.report);
  step(M4_STEPS.check);
  step(M4_STEPS.logout);
  return states;
}
