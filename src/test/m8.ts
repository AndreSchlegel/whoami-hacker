/** Durchspiel-Helfer für Mission 8 „Nur unter uns“ mit dem echten Reducer. Der Stand ist die Kopie im Tab (R). */
import type { Action } from '../engine/reducer';
import type { GameState, Settings } from '../engine/types';
import { NOTE_ORDER } from '../content/de/uebungsraum';
import { directSensitive, M7_WAY, playSensitive } from './m7';

const emit = (event: string): Action => ({ type: 'emit', event, now: 1_000 });
const marks = (task: string, ...items: string[]) => ({ type: 'setMarks', task, items }) as Action;

export const directM8 = (settings: Partial<Settings> = {}) => directSensitive('m8', settings);

/** Lösungsweg: je Beat die Aktionen in der Reihenfolge der Klicks. */
export const M8_WAY: typeof M7_WAY = [
  ['m8-anfang', [emit('mail.action:m8-anfrage'), emit('m8.raum.offen')]],
  ['m8-langsam', [marks('m8-vergleich', 'gesehen'), emit('m8.langsam.done')]],
  ['m8-zeichen', [...NOTE_ORDER.map((_, i) => marks('m8-zettel', ...NOTE_ORDER.slice(0, i + 1).map((x) => `${x}-${x}`))), emit('m8.zeichen.done')]],
  ['m8-geheimnis', [marks('m8-geheimnis', 'party'), marks('m8-geheimnis', 'party', 'schreiben'), marks('m8-geheimnis', 'party', 'schreiben', 'freund'), emit('m8.geheimnis.done')]],
  ['m8-hilfe', [marks('m8-weg', 'zeigen'), marks('m8-weg', 'zeigen', 'oma'), marks('m8-weg', 'zeigen', 'oma', 'sichern'), marks('m8-weg', 'zeigen', 'oma', 'sichern', 'schuld'), emit('m8.hilfe.done')]],
  ['m8-karte', [marks('m8-karte', 'schuld'), marks('m8-karte', 'schuld', 'gefuehl'), marks('m8-karte', 'schuld', 'gefuehl', 'naechste'), emit('m8.karte.done')]],
];
export const playM8 = (gate: GameState) => playSensitive(gate, 'm8', M8_WAY);
