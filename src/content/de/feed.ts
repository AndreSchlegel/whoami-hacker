import type { DialDef, DialId, MarkTaskDef, Style, TaskId } from '../../engine/types';

/**
 * Inhaltsdaten von Mission 5 „Die Endlosschleife“ (design.md D3 bis D9, D18). Gerechnet wird nur in `logic/feed.ts`.
 * Wer einen Beitrag, ein Gewicht oder ein Protokoll ändert, muss `logic/feed.test.ts` grün halten: Dort steht der
 * Beweis, dass jeder Stil genau eine Nachbau-Lösung und mehrere Umbau-Lösungen hat.
 */

export type WeightId = 'look' | 'like' | 'follow' | 'hype';
export type Weights = Record<WeightId, number>;
export const WEIGHT_IDS: readonly WeightId[] = ['look', 'like', 'follow', 'hype'];
export const MAX_WEIGHT = 3;

export type TopicId = 'zoff' | 'skaten' | 'tiere' | 'musik' | 'weltall' | 'basteln';
export type WatchLevel = 0 | 1 | 2 | 3;

export interface FeedTopic {
  id: TopicId;
  name: string;
  /** Wie lange Mo bei diesem Thema hängen blieb (kaum, kurz, lang, sehr lang). */
  look: WatchLevel;
  likes: number;
  /** Nur für die Runden (D6): Folgt Mo einem Konto mit diesem Thema? Wie reißerisch ist das Thema? */
  followed: boolean;
  hype: number;
}

/** Mos Woche. Die Reihenfolge ist zugleich die feste Reihenfolge bei Gleichstand in den Runden (D6). */
export const TOPICS: readonly FeedTopic[] = [
  { id: 'zoff', name: 'Zoff', look: 3, likes: 0, followed: false, hype: 1 },
  { id: 'skaten', name: 'Skaten', look: 2, likes: 2, followed: false, hype: 1 },
  { id: 'tiere', name: 'Tiere', look: 1, likes: 1, followed: true, hype: 1 },
  { id: 'musik', name: 'Musik', look: 1, likes: 0, followed: false, hype: 1 },
  { id: 'weltall', name: 'Weltall', look: 0, likes: 0, followed: true, hype: 0 },
  { id: 'basteln', name: 'Basteln', look: 0, likes: 1, followed: false, hype: 0 },
];

/** Antwort auf die Protokoll-Frage. */
export const SIGNAL_TOPIC: TopicId = 'zoff';

export interface FeedPost {
  id: string;
  title: string;
  topic: TopicId;
  followed: boolean;
  /** 0 sachlich, 1 etwas reißerisch, 2 sehr reißerisch. */
  hype: 0 | 1 | 2;
  /** Alter in Minuten; paarweise verschieden, damit „neuer zuerst“ jeden Gleichstand löst. */
  age: number;
  length: string;
}

/** Ab hier gilt ein Titel als „sehr reißerisch“ (Wunsch 3). */
export const HYPE_STRONG = 2;
/** Folgen zählt als Signal mit diesem Wert. */
export const FOLLOW_VALUE = 2;

/** Nur die drei Titel mit Aufreger 2 sind absichtlich reißerisch, sie sind der Lerngegenstand. */
export const POSTS: readonly FeedPost[] = [
  { id: 'zoff-knall', title: 'UNFASSBAR!! Der Streit eskaliert total!!', topic: 'zoff', followed: false, hype: 2, age: 6, length: '0:58' },
  { id: 'skate-rekord', title: 'KRASSESTER Trick aller Zeiten!!', topic: 'skaten', followed: false, hype: 2, age: 5, length: '0:41' },
  { id: 'zoff-antwort', title: 'Zoff um den Skatepark: Jetzt antwortet die Stadt!', topic: 'zoff', followed: false, hype: 1, age: 1, length: '1:20' },
  { id: 'zoff-erklaert', title: 'Streit um den Skatepark, beide Seiten erklärt', topic: 'zoff', followed: false, hype: 0, age: 10, length: '3:05' },
  { id: 'skate-rampe', title: 'Rampe selbst bauen, Teil 1', topic: 'skaten', followed: false, hype: 0, age: 9, length: '2:40' },
  { id: 'musik-hit', title: 'Dieses Lied ist VERBOTEN gut!!', topic: 'musik', followed: false, hype: 2, age: 3, length: '0:35' },
  { id: 'tier-kater', title: 'Kater trägt schon wieder Socken weg!', topic: 'tiere', followed: true, hype: 1, age: 4, length: '0:30' },
  { id: 'musik-probe', title: 'Erste Bandprobe, und alle sind zu laut!', topic: 'musik', followed: false, hype: 1, age: 7, length: '1:15' },
  { id: 'bastel-lampe', title: 'Lampe aus alten Dosen', topic: 'basteln', followed: false, hype: 0, age: 2, length: '2:10' },
  { id: 'all-mond', title: 'Mond neben Jupiter, heute Abend', topic: 'weltall', followed: true, hype: 0, age: 8, length: '1:00' },
];

/** So sortiert Swyp. */
export const SWYP: Weights = { look: 3, like: 1, follow: 0, hype: 2 };

export type LabId = 'nachbau' | 'umbau';

/** Freie Regler je Stil und feste Werte der übrigen (D4). Feste Werte kommen immer von hier, nie aus dem Spielstand. */
export interface LabDef {
  fixed: Partial<Weights>;
  /** Nachbau: so viele Plätze werden geprüft. */
  places: number;
}
export const LABS: Record<LabId, Record<Style, LabDef>> = {
  nachbau: {
    user: { fixed: { like: 1, follow: 0 }, places: 4 },
    admin: { fixed: { follow: 0 }, places: 4 },
    root: { fixed: {}, places: 5 },
  },
  umbau: {
    user: { fixed: { like: 1, hype: 0 }, places: 0 },
    admin: { fixed: { like: 1 }, places: 0 },
    root: { fixed: {}, places: 0 },
  },
};

/** Bremsen des Umbaus. `autoplay` 1 heißt: Das nächste Video startet von selbst. `push`: 0 alle, 1 nur Gefolgte, 2 keine. */
export interface Brakes {
  ende: number;
  autoplay: number;
  push: number;
}

/** Karten des Erklärkastens in der Reihenfolge des Stapels (D8, R4). */
export const BOX_CARDS = ['geld', 'laenger', 'schwach', 'mehr', 'haengen', 'merkt'] as const;
export type BoxCard = (typeof BOX_CARDS)[number];
export const BOX_SOLUTION: readonly BoxCard[] = ['haengen', 'merkt', 'mehr', 'laenger', 'geld'];
/** Diese Karte gibt Mo die Schuld und bleibt draußen. */
export const BLAME_CARD: BoxCard = 'schwach';
export const BOX_TASK: TaskId = 'm5-kasten';

export const ROUNDS = 3;
export const ROUND_SLOTS = 6;
export const ROUND_DIAL: DialId = 'm5-runde';

export const weightDial = (lab: LabId, w: WeightId): DialId => `m5-${lab}-${w}`;
export const triesDial = (lab: LabId): DialId => `m5-${lab}-versuche`;
export const brakeDial = (b: keyof Brakes): DialId => `m5-bremse-${b}`;
/** Jede vierte Berechnung ohne Lösung zählt als ein Fehlversuch. */
export const TRIES_PER_FAIL = 4;

const weightDials = (lab: LabId, start: Weights): Record<DialId, DialDef> =>
  Object.fromEntries(WEIGHT_IDS.map((w) => [weightDial(lab, w), { min: 0, max: MAX_WEIGHT, start: start[w] }]));

/** Nachbau startet auf 0, der Umbau mit Swyps Regel. Keiner der Startwerte löst ein Rätsel (`logic/feed.test.ts`). */
export const M5_DIALS: Record<DialId, DialDef> = {
  ...weightDials('nachbau', { look: 0, like: 0, follow: 0, hype: 0 }),
  ...weightDials('umbau', SWYP),
  [brakeDial('ende')]: { min: 0, max: 1, start: 0 },
  [brakeDial('autoplay')]: { min: 0, max: 1, start: 1 },
  [brakeDial('push')]: { min: 0, max: 2, start: 0 },
  [ROUND_DIAL]: { min: 0, max: ROUNDS, start: 0 },
  [triesDial('nachbau')]: { min: 0, max: TRIES_PER_FAIL - 1, start: 0 },
  [triesDial('umbau')]: { min: 0, max: TRIES_PER_FAIL - 1, start: 0 },
};

export const M5_MARK_TASKS: Record<TaskId, MarkTaskDef> = { [BOX_TASK]: { items: BOX_CARDS, max: BOX_SOLUTION.length } };

/** Freiwillige root-Aufgabe (D18): Mos Freitag, 24 Videos, zusammen genau 47 Minuten. */
export const MO_LOG_FILE = 'mo-freitag.log';
export const MO_LOG_FLAG = 'm5.log.offen';
export const MO_LOG_LAST_TAP = '17:03';
export const MO_LOG: readonly string[] = [
  '17:00 Skaten getippt 70s',
  '17:01 Tiere getippt 45s',
  '17:01 Skaten getippt 95s',
  '17:03 Zoff getippt 60s',
  '17:04 Zoff von-selbst 140s',
  '17:06 Skaten von-selbst 110s',
  '17:08 Zoff von-selbst 160s',
  '17:11 Musik von-selbst 40s',
  '17:12 Zoff von-selbst 150s',
  '17:14 Skaten von-selbst 130s',
  '17:16 Zoff von-selbst 170s',
  '17:19 Tiere von-selbst 50s',
  '17:20 Zoff von-selbst 165s',
  '17:23 Skaten von-selbst 120s',
  '17:25 Zoff von-selbst 180s',
  '17:28 Basteln von-selbst 15s',
  '17:28 Zoff von-selbst 175s',
  '17:31 Skaten von-selbst 125s',
  '17:33 Zoff von-selbst 190s',
  '17:36 Musik von-selbst 35s',
  '17:37 Zoff von-selbst 185s',
  '17:40 Skaten von-selbst 140s',
  '17:42 Zoff von-selbst 195s',
  '17:45 Zoff von-selbst 75s',
];

/** Werte aus der dritten Hinweisstufe; ein Startprofil darf sie nie enthalten. */
export const M5_SOLUTION_MARKERS = ['Hinschauen auf stark', 'Aufreger auf mittel', 'Folgen auf stark', MO_LOG_LAST_TAP];
