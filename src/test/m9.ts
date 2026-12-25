/** Durchspiel-Helfer für Mission 9 mit dem echten Reducer. */
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { BOOST, BOOST_DEMO, DACH_DEMO, STANDARD } from '../logic/arcade/levels';

const T = 1_000;
export const m9Reducer = createReducer(BEATS);
type Payload<A> = A extends { now: number } ? Omit<A, 'now'> : A;
export const act9 = (s: GameState, a: Payload<Action>) => m9Reducer(s, { ...a, now: T } as Action);
export const beat9 = (s: GameState) => BEATS[s.beat]?.id;

export type Lampen = 'm9-loeschen' | 'm9-neu' | 'm9-abstimmen';
export function choose9(s: GameState, choiceId: Lampen): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return act9(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId });
}

export const directM9 = (settings: Partial<Settings> = {}): GameState =>
  m9Reducer(initialState(), { type: 'startMission', mission: 'm9', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });

export const M9_STEPS = {
  accept: (s: GameState) => act9(s, { type: 'emit', event: 'mail.action:lampen-anfrage' }),
  spielen: (s: GameState) => act9(s, { type: 'arcadePlayed', moves: DACH_DEMO }),
  zettel: (s: GameState) => act9(s, { type: 'arcadeClaim', funken: 40 }),
  imSpiel: (s: GameState) => act9(s, { type: 'arcadePlace', where: 'spiel' }),
  amServer: (s: GameState) => act9(s, { type: 'arcadePlace', where: 'server' }),
  streng: (s: GameState) => act9(s, { type: 'arcadeLimit', limit: 5 }),
  locker: (s: GameState) => act9(s, { type: 'arcadeLimit', limit: 6 }),
  zuege: (s: GameState) => act9(s, { type: 'arcadeMoves' }),
  gegenprobe: (s: GameState) => act9(s, { type: 'arcadeSend', rules: { ...STANDARD, sprungkraft: BOOST }, moves: BOOST_DEMO }),
  wahl: (s: GameState, c: Lampen = 'm9-abstimmen') => choose9(s, c),
  close: (s: GameState) => act9(s, { type: 'closeOverlay' }),
};

/** Von der ungelesenen Mail bis zum offenen Abschluss, mit allen Zwischenständen. */
export function playM9(start: GameState): GameState[] {
  const states = [start];
  for (const k of ['accept', 'spielen', 'zettel', 'imSpiel', 'amServer', 'streng', 'locker', 'zuege', 'gegenprobe', 'wahl'] as const) states.push(M9_STEPS[k](states[states.length - 1]));
  return states;
}
