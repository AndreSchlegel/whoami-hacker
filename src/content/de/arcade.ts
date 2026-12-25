import type { DialDef, DialId, MarkTaskDef, TaskId } from '../../engine/types';
import { BOOST, DACH_DEMO, movesOf, RULE_IDS, RULE_LIMITS, STANDARD } from '../../logic/arcade/levels';
import type { RuleId, Slip, ThenId, WhenId } from '../../logic/arcade/types';

/** Ereignisse der Mission 9; sie stehen als Flags im Spielstand. */
export const M9 = {
  gespielt: 'm9.gespielt',
  gefaelscht: 'm9.gefaelscht',
  /** Prüfung ins Spiel eingebaut: Die Fälschung kommt trotzdem durch. */
  imSpiel: 'm9.pruefung.spiel',
  amServer: 'm9.pruefung.server',
  grenze: 'm9.grenze',
  /** Das Spiel schickt die Züge mit. */
  zuege: 'm9.zuege',
  gegenprobe: 'm9.gegenprobe',
} as const;

/** Lampen im Jugendtreff und wie viele davon schon ehrlich brennen, bevor man selbst spielt. */
export const LAMPEN = 40;
export const PIXEL_LAMPEN = 12;
/** Größte Zahl, die in den Zettel passt; kleinste ist ihr Gegenstück. */
export const ZETTEL_MAX = 999_999;

/** Vier Testzettel für Grenze und Nachspielen. Wer fälscht, steht dabei: Raptor testet den eigenen Server. */
export interface TestSlip extends Slip {
  id: 'kiwi' | 'pixel' | 'viel' | 'wenig';
  ehrlich: boolean;
}
export const TESTZETTEL: readonly TestSlip[] = [
  { id: 'kiwi', funken: 4, zuege: movesOf('RRRRSRRRRSRRRRRLSR'), ehrlich: true },
  { id: 'pixel', funken: 6, zuege: DACH_DEMO, ehrlich: true },
  { id: 'viel', funken: ZETTEL_MAX, zuege: null, ehrlich: false },
  // Behauptet 6, gespielt wurde eine Runde mit einem Funken.
  { id: 'wenig', funken: 6, zuege: movesOf('RRRSRRRRRRSRRRR'), ehrlich: false },
];

/** Grenzen zur Wahl im Stil user; sonst tippt man die Zahl selbst. */
export const GRENZEN_USER = [5, 6, LAMPEN] as const;

/** Letzte ehrliche Runde (Funken), damit der Zettel nach dem Neuladen noch stimmt. Kein Bestwert. */
export const RUNDE_DIAL: DialId = 'm9-runde';
export const bauDial = (id: RuleId): DialId => `m9-bau-${id}`;
export const GRENZE_TASK: TaskId = 'm9-grenze';
export const KARTE_TASK: TaskId = 'm9-bau-karte';

export const WHEN_IDS: readonly WhenId[] = ['funke', 'drohne', 'gelandet'];
export const THEN_IDS: readonly ThenId[] = ['sprung', 'drohne-dazu', 'schwerkraft', 'start'];

export const M9_MARK_TASKS: Record<TaskId, MarkTaskDef> = {
  // Welche Fehler einer Grenze man schon gesehen hat: Ehrliche abgewiesen, Gefälschtes durchgelassen.
  [GRENZE_TASK]: { items: ['streng', 'locker'], max: 2 },
  // Wenn-dann-Karte der Spielwerkstatt: [wenn, dann].
  [KARTE_TASK]: { items: [...WHEN_IDS, ...THEN_IDS], max: 2 },
};

export const M9_DIALS: Record<DialId, DialDef> = {
  [RUNDE_DIAL]: { min: 0, max: 6, start: 0 },
  ...Object.fromEntries(RULE_IDS.map((id) => [bauDial(id), { ...RULE_LIMITS[id], start: STANDARD[id] }])),
};

/** Mission 9 ist die letzte; ihre Zahlen stehen offen im Spiel. Marker nur für die Prüfung der Startprofile. */
export const M9_SOLUTION_MARKERS = [`sprungkraft = ${BOOST}`];
