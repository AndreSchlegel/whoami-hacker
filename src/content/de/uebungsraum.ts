import type { TextKey } from './texts';

/**
 * Daten der App „Übungsraum“ (Missionen 7 und 8, add-mission-7-gruppenchat D4, D6, D7, D9). Nur feste Kennungen und
 * Textschlüssel: kein Chat, keine Nachrichten in `state.messages`, keine Figuren aus `PEOPLE`. Stehen mehrere
 * Beschriftungen in einem Text, gehört jede Zeile der Reihe nach zu einer Kennung (`uebungsraum.content.test.ts`).
 */

// ── Mission 7 ──
export const GROUP_IDS = ['kicken', 'referat', 'klasse', 'party'] as const;
export type GroupId = (typeof GROUP_IDS)[number];
/** Merkmale in der Reihenfolge der ersten vier Zeilen von `room.m7.merkmale`. */
export const FEATURES = ['schimpfwort', 'viele', 'richtung', 'immer'] as const;
export type FeatureId = (typeof FEATURES)[number];

export interface GroupDef {
  id: GroupId;
  title: string;
  text: TextKey;
  features: readonly FeatureId[];
}
/** Muster-Tabelle (D4). „viele“ beschreibt nur diese Gruppen und ist keine Definition von Mobbing. */
export const GROUPS: readonly GroupDef[] = [
  { id: 'kicken', title: 'Kicken am Samstag', text: 'gruppe.kicken', features: ['schimpfwort', 'viele', 'immer'] },
  { id: 'referat', title: 'Referat Bio', text: 'gruppe.referat', features: ['schimpfwort'] },
  { id: 'klasse', title: 'Klasse 7b', text: 'gruppe.klasse', features: ['viele', 'richtung', 'immer'] },
  { id: 'party', title: 'Psst, Ela!', text: 'gruppe.party', features: ['viele', 'richtung', 'immer'] },
];

export const ANSWERS = ['spass', 'streit', 'mobbing'] as const;
export type AnswerId = (typeof ANSWERS)[number];
/** Welche Erklärung zu welcher Gruppe passt. Gezeigt wird nie „richtig“ oder „falsch“. */
export const FITTING = { kicken: 'spass', referat: 'streit', klasse: 'mobbing' } as const satisfies Partial<Record<GroupId, AnswerId>>;
export type SortGroupId = keyof typeof FITTING;
export const SORT_GROUPS = ['kicken', 'referat', 'klasse'] as const satisfies readonly SortGroupId[];

/** Möglichkeiten für Sam in der Reihenfolge der Zeilen von `room.m7.optionen`. */
export const SAM_OPTIONS = ['robin', 'zeigen', 'nicht', 'stopp', 'warten', 'jule', 'raus'] as const;
export type SamOption = (typeof SAM_OPTIONS)[number];
export const SAM_NEEDED: readonly SamOption[] = ['robin', 'zeigen'];

/** Schalter der Meldestelle in der Reihenfolge der Zeilen von `room.m7.schalter`. */
export const SWITCHES = ['petrovic', 'eingang', 'gruppe', 'vertretung'] as const;
export type SwitchId = (typeof SWITCHES)[number];
/** Zeilen von `room.m7.log1` der Reihe nach. */
export const LOG_LINES = ['kopf', 'petrovic', 'vertretung', 'sam', 'gruppe'] as const;
export type LogLineId = (typeof LOG_LINES)[number];

export const GREETING_A = 2;
export const GREETING_B = 3;
/** „Niemand erfährt je davon.“: lässt sich wählen, aber nicht versprechen. */
export const GREETING_B_NEVER = 3;
