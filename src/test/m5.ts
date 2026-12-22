/** Durchspiel-Helfer für Mission 5 mit dem echten Reducer (Story-, Integrations- und Komponententests). */
import { BEATS } from '../content/de/story';
import { BOX_SOLUTION, SWYP, type Brakes, type TopicId, type Weights } from '../content/de/feed';
import { createReducer, DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';

const T = 1_000;
export const m5Reducer = createReducer(BEATS);
export const emit5 = (s: GameState, event: string) => m5Reducer(s, { type: 'emit', event, now: T });
export const term5 = (s: GameState, raw: string) => m5Reducer(s, { type: 'terminalRun', raw, now: T });
export const answer5 = (s: GameState, topic: TopicId) => m5Reducer(s, { type: 'feedAnswer', topic, now: T });
export const nachbau5 = (s: GameState, weights: Weights) => m5Reducer(s, { type: 'feedApply', lab: 'nachbau', weights, now: T });
export const umbau5 = (s: GameState, weights: Weights, brakes: Brakes) => m5Reducer(s, { type: 'feedApply', lab: 'umbau', weights, brakes, now: T });
export const round5 = (s: GameState) => m5Reducer(s, { type: 'feedRound', now: T });
export const box5 = (s: GameState, cards: string[]) => m5Reducer(s, { type: 'boxCheck', cards, now: T });
export const beat5 = (s: GameState) => BEATS[s.beat]?.id;
export const fails5 = (s: GameState) => [s.puzzle?.fails ?? 0, s.puzzle?.totalFails ?? 0];

/** Wählt die jüngste offene Antwort `choiceId` im Chat. */
export function choose5(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return m5Reducer(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/** Direkteinstieg in Mission 5 (Missionsauswahl). */
export function directM5(settings: Partial<Settings> = {}): GameState {
  return m5Reducer(initialState(), { type: 'startMission', mission: 'm5', settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
}

export type Serie5 = 'an' | 'aus' | 'wahl';

/** Werte der dritten Hinweisstufe für den Umbau; sie lösen ihn in jedem Stil. */
export const UMBAU_SOLUTION: Weights = { look: 1, like: 1, follow: 3, hype: 0 };
export const GOOD_BRAKES: Brakes = { ende: 1, autoplay: 0, push: 1 };

export const M5_STEPS = {
  accept: (s: GameState) => emit5(s, 'mail.action:feed-anfrage'),
  protokoll: (s: GameState) => answer5(s, 'zoff'),
  nachbau: (s: GameState) => nachbau5(s, SWYP),
  round: round5,
  log: (s: GameState) => choose5(term5(s, 'grep getippt mo-freitag.log'), 'm5-log-1703'),
  umbau: (s: GameState) => umbau5(s, UMBAU_SOLUTION, GOOD_BRAKES),
  serie: (s: GameState, way: Serie5) => choose5(s, `m5-serie-${way}`),
  kasten: (s: GameState) => box5(s, [...BOX_SOLUTION]),
  close: (s: GameState) => m5Reducer(s, { type: 'closeOverlay', now: T }),
};

/** Spielt Mission 5 von der ungelesenen Mail bis zum offenen Abschluss und sammelt alle Zwischenstände. */
export function playM5(start: GameState, opts: { way?: Serie5; challenge?: boolean } = {}): GameState[] {
  const states: GameState[] = [start];
  const step = (f: (s: GameState) => GameState) => states.push(f(states[states.length - 1]));
  step(M5_STEPS.accept);
  step(M5_STEPS.protokoll);
  step(M5_STEPS.nachbau);
  step(M5_STEPS.round);
  if (opts.challenge && start.settings.style === 'root') step(M5_STEPS.log);
  step(M5_STEPS.round);
  step(M5_STEPS.round);
  step(M5_STEPS.umbau);
  step((s) => M5_STEPS.serie(s, opts.way ?? 'aus'));
  step(M5_STEPS.kasten);
  return states;
}
