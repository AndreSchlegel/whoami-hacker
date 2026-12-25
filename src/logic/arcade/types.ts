/**
 * „Dachkatze“: Typen des kleinen Spiels (Schnellstart, Mission 9, Spielwerkstatt). Ein einziger rechnender Kern ohne Uhr,
 * Zufall, DOM und Speicher: Gleiche Regeln und gleiche Züge ergeben immer dasselbe. Darauf beruht das Nachspielen auf dem Server.
 */
export type Move = 'links' | 'rechts' | 'springen' | 'warten';

export type RuleId = 'sprungkraft' | 'schwerkraft' | 'drohnen' | 'drohnentempo';
/** Die vier Zahlen, die man ändern kann. Die Namen stehen genauso in den Codezeilen auf dem Bildschirm. */
export type Rules = Readonly<Record<RuleId, number>>;

export type WhenId = 'funke' | 'drohne' | 'gelandet';
export type ThenId = 'sprung' | 'drohne-dazu' | 'schwerkraft' | 'start';
/** Eine Wenn-dann-Karte der Spielwerkstatt. */
export interface RuleCard {
  when: WhenId;
  then: ThenId;
}

export interface DroneDef {
  y: number;
  from: number;
  to: number;
  x: number;
  dir: 1 | -1;
}

/**
 * Ein Feld als Zeilen von oben nach unten: `.` frei, `#` fest, `*` Funke, `K` Start, `T` Ausgang, `S` Schild. Außerhalb ist alles fest.
 * Koordinaten zählen x ab 0 von links und y ab 0 von unten.
 */
export interface Level {
  id: 'dach' | 'mauer';
  rows: readonly string[];
  drones: readonly DroneDef[];
}

export interface Drone {
  x: number;
  y: number;
  dir: 1 | -1;
}

/** Was in einem Zug passiert ist, in dieser Reihenfolge; Grundlage für Ansagen und Karten. */
export type StepEvent = 'sprung' | 'wand' | 'funke' | 'drohne' | 'gelandet' | 'schild' | 'tuer';

export interface GameRun {
  x: number;
  y: number;
  /** So viele Felder geht es noch nach oben. */
  steig: number;
  facing: 1 | -1;
  /** Eingesammelte Funken als `x,y`. Sie bleiben, auch wenn eine Drohne die Katze zum Start zurückschickt. */
  taken: readonly string[];
  /** Immer alle Drohnen des Felds; mitspielen nur die ersten `rules.drohnen`. */
  drones: readonly Drone[];
  /** Geltende Regeln: Karten und Regler ändern sie mitten in der Runde. */
  rules: Rules;
  moves: readonly Move[];
  events: readonly StepEvent[];
  sign: boolean;
  done: boolean;
}

/** Zettel an den Server: Punkte und, wenn das Spiel sie mitschickt, die Züge. */
export interface Slip {
  funken: number;
  zuege: readonly Move[] | null;
}
