/** Durchspiel-Helfer für Mission 7 „Der Gruppenchat“ mit dem echten Reducer. Der Stand ist die Kopie im Tab (R). */
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import type { GameState, MissionId, Settings } from '../engine/types';
import { openSensitive } from '../logic/sensitive';

const T = 1_000;
const reducer = createReducer(BEATS);
const emit = (event: string): Action => ({ type: 'emit', event, now: T });
const marks = (task: string, ...items: string[]) => ({ type: 'setMarks', task, items }) as Action;
const dial = (id: string, value: number) => ({ type: 'setDial', dial: id, value }) as Action;

/** Direkteinstieg in eine heikle Mission: Stand am Tor (T). */
export const directSensitive = (mission: MissionId, settings: Partial<Settings> = {}): GameState =>
  reducer(initialState(), { type: 'startMission', mission, settings: { ...DEFAULT_SETTINGS, ...settings }, name: 'Nova-Fuchs', now: T });
export const directM7 = (settings: Partial<Settings> = {}) => directSensitive('m7', settings);

/** Lösungsweg: je Beat die Aktionen in der Reihenfolge der Klicks. */
export const M7_WAY: ReadonlyArray<readonly [beat: string, actions: readonly Action[]]> = [
  ['m7-auftrag', [emit('mail.action:m7-anfrage'), emit('m7.raum.offen')]],
  ['m7-wortfilter', [marks('m7-filter', 'gelaufen'), emit('m7.filter.done')]],
  ['m7-hinschauen', [marks('m7-gruppen', 'kicken-spass'), marks('m7-gruppen', 'kicken-spass', 'referat-streit'), marks('m7-gruppen', 'kicken-spass', 'referat-streit', 'klasse-mobbing'), emit('m7.gruppen.done')]],
  ['m7-regel', [marks('m7-merkmale', 'richtung'), marks('m7-regel', 'lauf', 'gefunden', 'richtung'), emit('m7.regel.done')]],
  ['m7-beistehen', [marks('m7-sam', 'robin'), marks('m7-sam', 'robin', 'zeigen'), emit('m7.beistehen.done')]],
  [
    'm7-leck',
    [
      marks('m7-meldung', 'eins', 'petrovic', 'eingang', 'gruppe', 'vertretung'),
      marks('m7-zeilen', 'gruppe'),
      dial('m7-leck-gruppe', 0),
      marks('m7-meldung', 'zwei', 'petrovic', 'eingang', 'vertretung'),
      emit('m7.leck.done'),
    ],
  ],
  ['m7-begruessung', [dial('m7-text-a', 1), dial('m7-text-b', 1), emit('m7.text.done')]],
  ['m7-antwort', [emit('mail.action:m7-antwort')]],
];

/** Spielt `way` ab dem Tor, mit allen Zwischenständen. Jede Gruppe von Aktionen muss in ihrem Beat beginnen. */
export function playSensitive(gate: GameState, id: MissionId, way: typeof M7_WAY): GameState[] {
  const states = [gate, openSensitive(gate, id, T)];
  for (const [beat, actions] of way) {
    const at = BEATS[states.at(-1)!.beat].id;
    if (at !== beat) throw new Error(`Erwartet ${beat}, steht in ${at}`);
    for (const a of actions) states.push(reducer(states.at(-1)!, a));
  }
  return states;
}
export const playM7 = (gate: GameState) => playSensitive(gate, 'm7', M7_WAY);
