/** Story-Treiber: spielt Prolog bis Mission 4 mit dem echten Reducer und sammelt jeden Zwischenstand. */
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { ChoiceId, GameState, Settings } from '../engine/types';
import { playM2 } from './m2';
import { playM3 } from './m3';
import { playM4 } from './m4';

const T = 1_000;
const real = createReducer(BEATS);
export const beatOf = (s: GameState) => BEATS[s.beat]?.id;

function choose(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return real(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/** Alle Zwischenstände von `p2-phone` bis zum geschlossenen Abschluss von Mission 4. */
export function playAll(settings: Partial<Settings> = {}): GameState[] {
  const states: GameState[] = [real(initialState(), { type: 'newGame', settings: { ...DEFAULT_SETTINGS, ...settings }, now: T })];
  const last = () => states[states.length - 1];
  const step = (f: (s: GameState) => GameState) => states.push(f(last()));
  const act = (a: Action) => step((s) => real(s, a));
  const emit = (event: string) => act({ type: 'emit', event, now: T });
  const close = () => act({ type: 'closeOverlay', now: T });
  emit('browser.visit:neon-home');
  emit('puzzle.solved:hidden-word');
  act({ type: 'setName', name: 'Nova-Fuchs', now: T });
  step((s) => choose(s, 'verify-match'));
  step((s) => choose(s, 'fake-block'));
  close(); // reallife
  step((s) => choose(s, 'kodex-accept'));
  close(); // rank-0
  emit('mail.action:auftrag');
  act({ type: 'collectClue', id: 'kruemel', now: T });
  act({ type: 'attemptPassword', candidate: 'Krümel2014', now: T });
  close(); // hack
  close(); // reallife-hack
  emit('workshop.sorted');
  emit('workshop.passphrase');
  emit('pwmanager.setup');
  emit('report.sent');
  close(); // check
  emit('terminal:whoami');
  close(); // rank-1
  states.push(...playM2(last()).slice(1));
  close();
  states.push(...playM3(last()).slice(1));
  close();
  states.push(...playM4(last()).slice(1));
  close();
  return states;
}
