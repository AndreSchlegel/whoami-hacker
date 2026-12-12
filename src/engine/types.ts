export type Style = 'user' | 'admin' | 'root';
export type FontSize = 'normal' | 'gross' | 'sehrgross';

export interface Settings {
  style: Style;
  fontSize: FontSize;
  effects: boolean;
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
  | 'terminal';

export type ConvId = 'ayla' | 'nyx' | 'fake';

export type PageId = 'neon-home' | 'neon-team' | 'fotobox-mika' | 'fotobox-login';

export interface ChatMessage {
  id: string;
  conv: ConvId;
  /** Schlüssel in den Texten. */
  textId: string;
  /** IDs der Antwortmöglichkeiten; Beschriftung unter `choice.<id>`. */
  choices?: string[];
  /** Link, der im Browser geöffnet wird. */
  link?: PageId;
}

/**
 * Ein Login-Versuch. Gespeichert wird nur die Kategorie (`code`), nie der Klartext: Wer ein echtes Passwort
 * tippt, soll es nicht im Browserspeicher oder im Export-Code wiederfinden (siehe ENTSCHEIDUNGEN, Zusatz R6).
 */
export interface Attempt {
  result: 'success' | 'near' | 'fail' | 'repeat';
  code: string;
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

export type Effect =
  | { type: 'scene'; scene: Scene }
  | { type: 'unlockApp'; app: AppId }
  | { type: 'unlockCommand'; cmd: string }
  | { type: 'unlockHandbook'; id: string }
  | { type: 'unlockPage'; page: PageId }
  | { type: 'addMail'; id: string }
  | { type: 'message'; conv: ConvId; textId: string; choices?: string[]; link?: PageId }
  | { type: 'rank'; rank: number }
  | { type: 'overlay'; id: string }
  | { type: 'tip'; textId: string }
  | { type: 'puzzle'; id: string }
  | { type: 'fail' }
  | { type: 'block'; conv: ConvId };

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
export const SAVE_VERSION = 4;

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
  chosen: Record<string, string>;
  unread: ConvId[];
  blocked: ConvId[];
  clues: string[];
  attempts: Attempt[];
  flags: string[];
  overlay: string | null;
  tip: string | null;
  puzzle: PuzzleState | null;
  /** Terminal-Verlauf. Wird lokal gespeichert, aber nicht in den Export-Code übernommen. */
  terminal: TerminalState;
  /** Kurze Rückmeldung (z. B. „Hinweis gesammelt“). */
  toast: string | null;
  counter: number;
}
