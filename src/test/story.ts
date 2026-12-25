/** Story-Treiber: spielt Prolog bis zur letzten Mission mit dem echten Reducer und sammelt jeden Zwischenstand. */
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { Beat, ChoiceId, GameState, MissionId, Settings } from '../engine/types';
import { MISSIONS } from '../content/de/missions';
import { beatsOfMission, selectableMissions } from '../logic/missions';
import { playM2 } from './m2';
import { playM3 } from './m3';
import { playM4 } from './m4';
import { playM5 } from './m5';
import { playM6 } from './m6';
import { M9_STEPS, playM9 } from './m9';
import { closeSensitive } from '../logic/sensitive';

const T = 1_000;
const real = createReducer(BEATS);
export const beatOf = (s: GameState) => BEATS[s.beat]?.id;

// Tests hängen nicht am Ende einer bestimmten Mission (prepare-social-missionen D11).
/** Beats einer Mission in Story-Reihenfolge. */
export const beatsOf = (mission: MissionId): Beat[] => beatsOfMission(BEATS, MISSIONS, mission);
/** ID des letzten Beats einer Mission, z. B. `m4-neon`. */
export const endOf = (mission: MissionId): string => beatsOf(mission).at(-1)!.id;
/** ID des letzten Beats im Spiel. */
export const lastBeat = (): string => BEATS.at(-1)!.id;
/** Wo man nach dem Schließen des Abschlusses steht: im ersten Beat der nächsten Mission, sonst weiter am Ende. */
export const afterEnd = (mission: MissionId): string => BEATS[BEATS.findIndex((b) => b.id === endOf(mission)) + 1]?.id ?? endOf(mission);
/** Ende der Geschichte, gleich zu welcher Mission es gehört: letzter Beat, alle Bedingungen erfüllt. */
export const atStoryEnd = (from: GameState): GameState => {
  const beat = BEATS.length - 1;
  return { ...from, beat, overlay: null, puzzle: null, flags: [...new Set([...from.flags, ...BEATS[beat].until])] };
};
/** Alle Missionen mit Direktstart (Startprofil), in Story-Reihenfolge, abgeleitet aus `MISSIONS`. */
export const DIRECT_MISSIONS: MissionId[] = selectableMissions(MISSIONS, BEATS).filter((m) => m.start).map((m) => m.id);

function choose(s: GameState, choiceId: string): GameState {
  const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
  if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
  return real(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
}

/**
 * Alle Zwischenstände von `p2-phone` bis zum geschlossenen Abschluss der letzten Mission. Mission 7 und 8 stehen nur mit
 * ihrem Tor darin: Ihr laufender Stand gehört nie zum dauerhaften Spielstand (`playM7`, `playM8` spielen sie einzeln).
 */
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
  states.push(...playM5(last()).slice(1));
  close();
  states.push(...playM6(last()).slice(1));
  close();
  step((s) => closeSensitive(s, 'm7', T));
  step((s) => closeSensitive(s, 'm8', T));
  states.push(...playM9(last()).slice(1));
  step(M9_STEPS.close);
  return states;
}
