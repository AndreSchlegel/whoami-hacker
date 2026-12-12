export type Style = 'user' | 'admin' | 'root';
export type FontSize = 'normal' | 'gross' | 'sehrgross';

/** Hintergründe des Notebook-Desktops (Registry: `content/de/backgrounds.ts`). */
export type BackgroundId = 'raster' | 'horizont' | 'netz' | 'strom';

export interface Settings {
  style: Style;
  fontSize: FontSize;
  effects: boolean;
  /** Notebook-Rahmen um den Desktop (Standard an; aus = Vollfläche). */
  frame: boolean;
  /** Hintergrund des Notebook-Desktops. */
  background: BackgroundId;
}

/** Beschreibung eines Desktop-Hintergrunds. */
export interface BackgroundDef {
  id: BackgroundId;
  name: string;
  /** Ein Satz für die Auswahl in den Einstellungen. */
  description: string;
  /** Bewegt sich (Canvas); sonst reines CSS. */
  animated: boolean;
  /** Reagiert sanft auf die Maus. */
  mouse: boolean;
  /**
   * Deckkraft der Zeichenebene: bei animierten die CSS-Deckkraft des Canvas (`.bg-<id> .bg-canvas`),
   * bei statischen der größte Mischanteil einer CSS-Schicht.
   */
  layerOpacity: number;
  /** Hellste Farbe, die der Hintergrund zeichnen kann (Kontrastprüfung in `theme.test.ts`). */
  maxColor: string;
}

/** Text in Kurz- (user), Standard- (admin) und Langfassung (root). Fehlende Fassungen fallen auf admin zurück. */
export type TextDef = string | { user?: string; admin: string; root?: string };

export type Scene = 'phone' | 'desktop';

/** Smartphone-Apps: messages, phoneBrowser, neon. Laptop-Apps: alle übrigen. */
export type AppId =
  | 'messages'
  | 'phoneBrowser'
  | 'neon'
  | 'browser'
  | 'mail'
  | 'handbook'
  | 'chat'
  | 'pinnwand'
  | 'werkstatt'
  | 'bericht'
  | 'terminal'
  | 'dateien';

import type { TextKey } from '../content/de/texts';
import type { UiKey } from '../content/de/ui';
import type { PasswordCode } from '../logic/password';

/** ID einer Antwortmöglichkeit; Beschriftung unter `choice.<id>`. */
export type ChoiceId = TextKey extends infer K ? (K extends `choice.${infer C}` ? C : never) : never;

export type ConvId = 'ayla' | 'nyx' | 'fake';

export type PageId = 'neon-home' | 'neon-team' | 'fotobox-mika' | 'fotobox-login';

/** Wer im gemeinsamen NEON-Chat schreibt (Name als Text über der Nachricht). Frau Demir schreibt nur per Mail. */
export type Speaker = 'nyx' | 'raptor' | 'demir';

export interface ChatMessage {
  id: string;
  conv: ConvId;
  /** Absender:in im gemeinsamen Chat; fehlt sie, schreibt die Person der Unterhaltung (Nyx). */
  from?: Speaker;
  /** Schlüssel in den Texten. */
  textId: TextKey;
  /** IDs der Antwortmöglichkeiten; Beschriftung unter `choice.<id>`. */
  choices?: ChoiceId[];
  /** Link, der im Browser geöffnet wird. */
  link?: PageId;
}

/**
 * Ein Login-Versuch. Gespeichert wird nur die Kategorie (`code`), nie der Klartext: Wer ein echtes Passwort
 * tippt, soll es nicht im Browserspeicher oder im Export-Code wiederfinden (siehe ENTSCHEIDUNGEN, Zusatz R6).
 */
/** Kategorie eines Login-Versuchs: Bewertung des Passworts oder „schon probiert“. */
export type AttemptCode = PasswordCode | 'repeat';

export interface Attempt {
  result: 'success' | 'near' | 'fail' | 'repeat';
  code: AttemptCode;
  /**
   * Eingabe, nur zur Laufzeit: erkennt Wiederholungen und zeigt den Versuch an.
   * Wird nie serialisiert; nach dem Laden gibt es sie nicht mehr. Bewusste Folge: Wiederholungen
   * früherer Sitzungen werden nicht mehr als „schon probiert“ erkannt.
   */
  key?: string;
}

export interface PuzzleState {
  id: string;
  /** Anzahl bereits gezeigter Hinweisstufen (0–3). */
  level: number;
  /** Fehlversuche seit dem letzten Hinweis. */
  fails: number;
  /** Fehlversuche insgesamt an diesem Rätsel. */
  totalFails: number;
  lastProgressAt: number;
  /** Hinweisstufe, zu der zuletzt proaktiv Hilfe angeboten wurde (-1 = noch nie). */
  offeredAtLevel: number;
  styleSuggested: boolean;
}

/** Bedingung eines Effekts: Flag gesetzt (bzw. mit `not` nicht gesetzt). */
export interface EffectCondition {
  flag: string;
  not?: boolean;
}

/** Ein Effekt läuft nur, wenn alle Bedingungen gelten (design.md A1; mehrere Bedingungen nach D7.3 der Missionsauswahl). */
export interface Conditional {
  if?: EffectCondition | EffectCondition[];
}

export type Effect = Conditional &
  (
    | { type: 'scene'; scene: Scene }
    | { type: 'unlockApp'; app: AppId }
    | { type: 'unlockCommand'; cmd: string }
    | { type: 'unlockHandbook'; id: string }
    | { type: 'unlockPage'; page: PageId }
    | { type: 'addMail'; id: string }
    | { type: 'message'; conv: ConvId; textId: TextKey; choices?: ChoiceId[]; link?: PageId; from?: Speaker }
    /** `final`: kombiniertes Abschluss-Overlay `mission-<rang>-end` (Rang, Freischaltungen, Export-Code, Pause). */
    | { type: 'rank'; rank: number; final?: boolean }
    | { type: 'overlay'; id: string }
    | { type: 'tip'; textId: TextKey }
    | { type: 'puzzle'; id: string }
    | { type: 'fail' }
    | { type: 'block'; conv: ConvId }
    /** Setzt ein Ereignis als Flag (z. B. `grenze.done`), damit verschiedene Wege ein gemeinsames `until` erfüllen. */
    | { type: 'flag'; flag: string }
    /** Verbindung zu einem fremden Rechner (Fernwartung); der Pfad beginnt im Home-Ordner. */
    | { type: 'connect'; host: HostId }
    /** Zustimmung für einen gesperrten Pfad (z. B. Lenas Kopie-Ordner). */
    | { type: 'grant'; path: string }
    /** Aktiviert eine Bericht-Definition (`content/de/reports.ts`), gespeichert als Flag `report.def:<id>`. */
    | { type: 'report'; id: string }
  );

export interface Beat {
  id: string;
  /** Wirkungen beim Betreten des Beats. */
  enter: Effect[];
  /** Reaktionen auf Ereignisse, solange der Beat aktiv ist. */
  on?: Record<string, Effect[]>;
  /** Ereignisse, die alle eingetreten sein müssen, damit es weitergeht. Leer = Ende der Story. */
  until: string[];
}

/** Aktuelles Speicherformat (Migrationen: `persistence.ts`). */
export const SAVE_VERSION = 7;

/** Eine Terminal-Zeile als Textschlüssel plus Parameter (Anzeige: `renderTermLine` in `logic/terminal.ts`). */
export interface TermLine {
  kind: 'in' | 'out' | 'err';
  key: string;
  params?: Record<string, string>;
}

export interface TerminalState {
  lines: TermLine[];
  /** Eingegebene Befehle (für Pfeil hoch/runter); `clear` leert sie nicht. */
  history: string[];
}

export interface GameState {
  version: number;
  /**
   * Index des aktiven Beats; -1 = noch kein Spiel gestartet. Nur zur Laufzeit: gespeichert wird die Beat-ID
   * (`serialize` in `persistence.ts`), damit neue oder umsortierte Beats alte Stände nicht verschieben.
   */
  beat: number;
  scene: Scene;
  settings: Settings;
  name: string | null;
  /** Index in RANKS; -1 = noch kein Rang. */
  rank: number;
  apps: AppId[];
  newApps: AppId[];
  commands: string[];
  handbook: string[];
  newHandbook: string[];
  mails: string[];
  pages: PageId[];
  messages: ChatMessage[];
  chosen: Record<string, ChoiceId>;
  unread: ConvId[];
  blocked: ConvId[];
  clues: string[];
  attempts: Attempt[];
  flags: string[];
  overlay: string | null;
  tip: TextKey | null;
  puzzle: PuzzleState | null;
  /** Terminal-Verlauf. Wird lokal gespeichert, aber nicht in den Export-Code übernommen. */
  terminal: TerminalState;
  /** Kurze Rückmeldung (z. B. „Hinweis gesammelt“). */
  toast: TextKey | null;
  counter: number;
  /** Verbundener fremder Rechner (Mission 2); null = nur der eigene NEON-Laptop. */
  remote: RemoteState | null;
}

/** Rechner, mit denen sich das Terminal verbinden kann. */
export type HostId = 'ag-pc';

/** Zustand auf dem verbundenen Rechner: nur Pfade und IDs, keine Eingaben (design.md A2). */
export interface RemoteState {
  host: HostId;
  /** Aktueller Ordner als absoluter Pfad. */
  cwd: string;
  /** IDs gestoppter Prozesse (`ProcessDef.id`). */
  killed: string[];
  /** Pfade, für die eine Zustimmung vorliegt. */
  granted: string[];
}

// ---- Inhaltsschemata für fremde Rechner (design.md A3/A4/A7) ----------------

/** Sammelbare Markierung in einer Dateizeile: `mark` ist der hervorgehobene Text, `clue` die Hinweis-ID. */
export interface FileMark {
  clue: string;
  mark: string;
}

export interface FileLine {
  text: string;
  marks?: FileMark[];
}

/** Knoten im Dateibaum: Ordner (`children`) oder Datei (`lines`). Namen nur ASCII. */
export interface FsNode {
  name: string;
  children?: FsNode[];
  lines?: FileLine[];
  /** Privat: nur mit Zustimmung (`RemoteState.granted`) zugänglich. */
  locked?: boolean;
}

export interface ProcessDef {
  /** Stabile ID für Ereignisse (`process.killed:<id>`) und den Spielstand. */
  id: string;
  pid: number;
  name: string;
  /** CPU-Last in Prozent. */
  cpu: number;
  path: string;
  /** Ab welchem Stil die Zeile in `ps` erscheint (user ⊂ admin ⊂ root). */
  minStyle: Style;
  kind: 'target' | 'protected' | 'harmless';
  /** Ein Satz, warum der Prozess weiterläuft (für `kill` auf Nicht-Ziele). */
  reason?: UiKey;
}

export interface HostDef {
  id: HostId;
  home: string;
  root: FsNode;
  processes: ProcessDef[];
  /** Grundlast ohne Ziel-Prozesse (Systemanzeige). */
  idleLoad: number;
}

/** Eine Auswahl im Bericht. */
export interface ReportOption {
  id: string;
  label: TextKey;
  /**
   * required: muss gewählt sein · distractor: Wissensfrage (Fehlversuch und Rückmeldung) ·
   * stance: Haltungsfrage (Nyx erklärt in Chat-Optik, kein Fehlversuch) · ok: zulässig, aber nicht nötig.
   */
  kind: 'required' | 'distractor' | 'stance' | 'ok';
  feedback?: TextKey;
  /** Ereignis, das eine Haltungswahl beim ersten Mal auslöst (z. B. `report.group`). */
  event?: string;
  /** Nur sichtbar, wenn das Flag gesetzt ist; dann vorbelegt und nicht abwählbar. */
  flag?: string;
}

export interface ReportSection {
  id: string;
  legend: TextKey;
  /** true: Ankreuzen (mehrere), false: genau eine Wahl. */
  multiple: boolean;
  options: ReportOption[];
}

export interface ReportDef {
  id: string;
  /** Empfänger:in, wie sie im Bericht steht (leer = Wahl im Bericht selbst). */
  recipient: TextKey | null;
  sections: ReportSection[];
  /** Ereignis beim erfolgreichen Abschicken. */
  sentEvent: string;
  missing: TextKey;
  done: TextKey;
  /** Antwort der Empfänger:in nach dem Abschicken. */
  reply?: TextKey;
  /** „Check für dich“ im selben Fenster; Ereignis beim Schließen. */
  checkEvent?: string;
}

/** Ereignisnamen aus Terminal und Dateien-App (design.md A5). Fehlversuch nur bei `process.kept` und `path.unknown`. */
export const TERMINAL_EVENTS = {
  command: (cmd: string) => `terminal:${cmd}`,
  lsAll: 'terminal:ls-a',
  fileRead: (path: string) => `file.read:${path}`,
  denied: (path: string) => `fs.denied:${path}`,
  blocked: (cmd: string) => `cmd.blocked:${cmd}`,
  killed: (id: string) => `process.killed:${id}`,
  kept: (id: string) => `process.kept:${id}`,
  grepMatch: (file: string, line: number) => `grep.match:${file}:${line}`,
  pathUnknown: 'path.unknown',
} as const;

/** Missionen in Story-Reihenfolge (Missionsauswahl, Capability `mission-select`). */
export type MissionId = 'prolog' | 'm1' | 'm2';

/**
 * Festgelegter Startzustand einer direkt gewählten Mission (design.md D6). Enthält nur, was die Mission voraussetzt,
 * nie Funde, Versuche, Nachrichten, Mails oder Antworten früherer Missionen.
 */
export interface StartProfile {
  rank: number;
  scene: Scene;
  apps: AppId[];
  commands: string[];
  handbook: string[];
  pages: PageId[];
  /** Immer inklusive `start.direct` und `start.direct:<id>`. */
  flags: string[];
}

export interface MissionDef {
  id: MissionId;
  title: UiKey;
  /** Ein spoilerfreier Satz für die Auswahl. */
  teaser: UiKey;
  /** Beat-ID in `BEATS`; nur Missionen, deren erster Beat existiert, sind auswählbar. */
  firstBeat: string;
  /** null = Prolog: Start wie „Neues Spiel“. */
  start: StartProfile | null;
  /** Lösungsdaten dieser Mission; sie dürfen in Startzuständen späterer Missionen nicht vorkommen. */
  solutionMarkers: string[];
}

/** Rangdaten aus einer Quelle für Aufstiegs-Anzeige und Rangübersicht (design.md D5). */
export interface RankInfo {
  /** Statischer Story-Meilenstein als Satz. */
  milestone: UiKey;
  /** Was der Rang freischaltet (nur für erreichte Ränge sichtbar). */
  unlocks: string[];
  /** Ausblick, den nur das Abschluss-Overlay zeigt (z. B. „Mission 2 kommt bald“). */
  next?: string;
}
