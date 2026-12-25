export type Style = 'user' | 'admin' | 'root';
export type FontSize = 'normal' | 'gross' | 'sehrgross';

/** Hintergründe des Notebook-Desktops (Registry: `content/de/backgrounds.ts`). */
export type BackgroundId = 'raster' | 'horizont' | 'netz' | 'strom';
/** Eigener Avatar (game-settings, design.md D19): acht Symbole oder die Initiale des Hackernamens. */
export type PlayerAvatarId = 'initial' | 'blitz' | 'welle' | 'stern' | 'mond' | 'blatt' | 'flamme' | 'berg' | 'wuerfel'
  | 'katze' | 'fuchs' | 'eule' | 'hase' | 'fisch' | 'pfote' | 'geist' | 'roboter' | 'rakete' | 'planet' | 'controller' | 'kopfhoerer' | 'herz' | 'pilz' | 'kaktus';
/** Eigene Farbe (sechs feste Farben, disjunkt zu den Figurenfarben). */
export type PlayerColorId = 'minze' | 'pink' | 'orchidee' | 'limette' | 'oliv' | 'stein';

export interface Settings {
  style: Style;
  fontSize: FontSize;
  effects: boolean;
  /** Notebook-Rahmen um den Desktop (Standard an; aus = Vollfläche). */
  frame: boolean;
  /** Hintergrund des Notebook-Desktops. */
  background: BackgroundId;
  /** Eigener Avatar im Chat (Standard `initial`). */
  avatar: PlayerAvatarId;
  /** Eigene Farbe im Chat (Standard `minze`). */
  color: PlayerColorId;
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

/** Hinweise eines Rätsels: Richtung, konkreter Tipp, Lösung mit Erklärung. */
export type HintSteps = [TextDef, TextDef, TextDef];
/** Eingaben als Chips je Hinweisstufe (Stil user). */
export type HintChips = Partial<Record<1 | 2 | 3, string[]>>;

export type Scene = 'phone' | 'desktop';

/** Smartphone-Apps: messages, phoneBrowser, neon. Laptop-Apps: alle übrigen. */
export type AppId =
  | 'uebungsraum'
  | 'messages'
  | 'phoneBrowser'
  | 'neon'
  | 'browser'
  | 'mail'
  | 'handbook'
  | 'chat'
  | 'pinnwand'
  | 'werkstatt'
  | 'terminal'
  | 'dateien'
  | 'netzkarte'
  | 'kryptolabor'
  /** Feed-Labor (Mission 5): läuft auf dem eigenen Laptop, ohne Anmeldung. */
  | 'feedlabor'
  /** Passwort-Manager (Mission 1, Capability `password-manager`): geteilte Zugänge, nie ein Passwort. */
  | 'pwmanager'
  /** Prüfstand (Mission 6): Profil, Geldweg, Schalter und Prüfbogen; läuft auf dem eigenen Laptop. */
  | 'pruefstand'
  /** „Dachkatze“ (Mission 9): Auftrag und Spielwerkstatt; läuft auf dem eigenen Laptop. */
  | 'dachkatze'
  /**
   * Lexikon-Fenster (add-lexikon-verweise, design.md D3): Symbol ab dem ersten Desktop, abgeleitet aus `handbook`.
   * Wird nie in `apps`/`newApps` gespeichert und steht deshalb nicht in der Liste von `persistence.ts`.
   */
  | 'lexikon'
  // Fenster „Fernwartung“ (device-context): abgeleitet wie das Lexikon, nie gespeichert.
  | 'fernwartung'
  // Postfach der Kiste auf dem kiste-pc (Mission 4): abgeleitet aus dem Story-Flag, nie gespeichert.
  | 'postfach';

import type { TextKey } from '../content/de/texts';
import type { UiKey } from '../content/de/ui';
import type { PasswordCode } from '../logic/password';

/** ID einer Antwortmöglichkeit; Beschriftung unter `choice.<id>`. */
export type ChoiceId = TextKey extends infer K ? (K extends `choice.${infer C}` ? C : never) : never;

export type ConvId = 'ayla' | 'nyx' | 'fake';

export type PageId = 'neon-home' | 'neon-team' | 'fotobox-mika' | 'fotobox-login' | 'kiste-home';

/** Wer im gemeinsamen NEON-Chat schreibt (Name als Text über der Nachricht). Frau Demir schreibt nur per Mail. */
export type Speaker = 'nyx' | 'raptor' | 'demir' | 'pixel' | 'kiwi';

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

/**
 * Bedingung eines Effekts: Flag gesetzt (bzw. mit `not` nicht gesetzt) oder Sitzung (remote-login, design.md D6):
 * `{ session: host }` gilt, wenn die Spieler:in an diesem Gerät angemeldet ist, `{ session: 'own' }` ohne Sitzung.
 * `{ style }` gilt im Spielstil beim Auslösen (freiwillige root-Aufgabe, Mission 5 D18); nur für Effekte, nicht für `task`/`focus`.
 */
export type EffectCondition = { flag: string; not?: boolean } | { session: HostId | 'own'; not?: boolean } | { style: Style; not?: boolean };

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
    /**
     * Teilt einen Zugang aus `content/de/zugaenge.ts` in den Passwort-Manager (remote-login, design.md D4): idempotent,
     * höchstens ein aktiver Zugang je Gerät. Verbunden wird damit nicht, anmelden muss sich die Spieler:in selbst.
     */
    | { type: 'shareAccess'; id: string }
    /** Beendet die Freigabe eines Zugangs; eine Sitzung auf seinem Gerät wird vorher abgemeldet (Sicherheitsnetz). */
    | { type: 'revokeAccess'; id: string }
    /** Zustimmung für einen gesperrten Pfad (z. B. Lenas Kopie-Ordner). */
    | { type: 'grant'; path: string }
    /** Aktiviert eine Bericht-Definition (`content/de/reports.ts`), gespeichert als Flag `report.def:<id>`. */
    | { type: 'report'; id: string }
    /** Legt eine Pinnwand-Karte aus den Inhaltsdaten an (`CLUES`), idempotent; unbekannte IDs werden ignoriert (Mission 4). */
    | { type: 'clue'; id: string }
    /**
     * Ende einer Mission ohne Rangaufstieg (ab Mission 5, prepare-social-missionen D1): öffnet `mission-<id>-end` mit
     * dem Inhalt aus `MISSION_ENDS`. Beim Schließen entsteht `mission.closed:<id>`; darauf wartet der letzte Beat. In
     * einer heiklen Mission öffnet er kein Overlay, der Abschluss läuft dort über `logic/sensitive.ts`.
     */
    | { type: 'missionEnd'; mission: MissionId }
  );

/** Wert, der innerhalb eines Beats nach Flags wechseln kann: einfach oder Liste, es gilt der erste passende Eintrag. */
export type Stepped<K extends string, V> = V | Array<Conditional & { [P in K]: V }>;

export interface Beat {
  id: string;
  /**
   * Aufgabentext (design.md D1): Schlüssel `task.<beatId>[.<schritt>]` oder Liste mit `if`. Fehlt er, gilt `task.overlay`
   * (Beats, die nur aus einem Overlay bestehen).
   */
  task?: Stepped<'text', TextKey>;
  /** App, in der die Aufgabe spielt (Vorrang-Regel, design.md D4); einfach oder als Liste mit `if`. */
  focus?: Stepped<'app', AppId>;
  /** Spielzeit der Nachrichten dieses Beats (design.md D19), z. B. `{ day: 3, at: '16:20' }`. */
  time?: { day: number; at: string };
  /** Wirkungen beim Betreten des Beats. */
  enter: Effect[];
  /** Reaktionen auf Ereignisse, solange der Beat aktiv ist. */
  on?: Record<string, Effect[]>;
  /** Ereignisse, die alle eingetreten sein müssen, damit es weitergeht. Leer = Ende der Story. */
  until: string[];
}

/** Aktuelles Speicherformat (Migrationen: `persistence.ts`). */
export const SAVE_VERSION = 12;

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
  /**
   * Lesestand je Unterhaltung (Spielstand v10, design.md D6): Zahl der gelesenen Nachrichten. Ungelesen und Zahl werden
   * daraus abgeleitet (`engine/selectors.ts`); Nachrichten werden nur hinten angehängt, deshalb reicht der Index.
   */
  readUpTo: Partial<Record<ConvId, number>>;
  /** Angezeigte Mails im eigenen Postfach (IDs aus `MAILS`, Spielstand v10). */
  readMails: string[];
  /**
   * Gesehene Pinnwand-Karten (clue-board, design.md D18, Spielstand v10): Zahl der Karten von vorn. `clues` wächst nur
   * hinten; Karten ab diesem Index tragen „Neu“.
   */
  cluesSeen: number;
  /**
   * Gesendete Berichte (report-mail, design.md D17): nur Bericht- und Options-IDs aus `REPORTS`, nie Freitext.
   * Neueste zuletzt; die Mail-App zeigt sie im Reiter „Gesendet“.
   */
  sentReports: Array<{ id: string; options: string[] }>;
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
  /**
   * Aktive Sitzung auf einem fremden Gerät (remote-login, design.md D3); null = eigener NEON-Laptop. Nur eine
   * Anmeldung mit einem aktiven Zugang setzt sie, `trennen` beendet sie.
   */
  remote: RemoteState | null;
  /** Stand je Gerät ohne laufende Sitzung (Spielstand v11): Pfad, gestoppte Prozesse, Zustimmungen; höchstens ein Eintrag je Gerät. */
  devices: RemoteState[];
  /** Geteilte Zugänge im Passwort-Manager (Spielstand v11): nur Kennungen aus `zugaenge.ts` und ihr Status, nie ein Passwort. */
  access: AccessState[];
  /** Wartet das Terminal auf einen Zugang für dieses Gerät? Nur zur Laufzeit: wird nie gespeichert (design.md D2). */
  login: HostId | null;
  /** Ordner auf dem eigenen Laptop (Übungskiste). Nur zur Laufzeit: Nach dem Neuladen steht man wieder im Home-Ordner. */
  ownCwd?: string;
  /** Zustand im Netz des verbundenen Rechners (Mission 3); null = kein Rechner mit Netz verbunden. */
  net: NetState | null;
  /** Krypto-Zustand (Mission 4): geprüfte, entschlüsselte Dateien und markierte Mails; null = noch nicht begonnen. */
  crypto: CryptoState | null;
  /**
   * Markierte oder geordnete Kennungen je Aufgabe (Spielstand v12, Register `MARK_TASKS`). Die Reihenfolge ist Teil des
   * Werts. Nur Kennungen aus den Inhaltsdaten, nie Eingaben.
   */
  marks: Record<TaskId, string[]>;
  /** Ganzzahlige Einstellungen je Regler oder Schalter (Spielstand v12, Register `DIALS`; Schalter: 0 oder 1). Fehlt ein Eintrag, gilt der Startwert. */
  dials: Record<DialId, number>;
}

/** Kennung einer Aufgabe mit Markierungen, `<mission>-<aufgabe>`, z. B. `m5-kasten`. */
export type TaskId = string;
/** Kennung eines Reglers oder Schalters, `<mission>-<aufgabe>-<teil>`, z. B. `m5-nachbau-like`. */
export type DialId = string;

/** Erlaubte Kennungen einer Aufgabe und wie viele davon zugleich markiert sein dürfen. */
export interface MarkTaskDef {
  items: readonly string[];
  max: number;
}

/** Grenzen und Startwert eines Reglers (ganze Zahlen). */
export interface DialDef {
  min: number;
  max: number;
  start: number;
}

/**
 * Krypto-Zustand (design.md A1, Mission 4): nur IDs aus den Inhaltsdaten (`uebergabe.ts`, `postfach.ts`), keine Eingaben
 * und kein Schlüssel. `decrypted` ⊆ `verified`.
 */
export interface CryptoState {
  /** Dateien, deren Prüfsumme mit dem Wert aus der Notiz übereinstimmte. */
  verified: string[];
  /** Entschlüsselte Dateien. */
  decrypted: string[];
  /** Als Phishing markierte Mails im Postfach der Kiste. */
  marked: string[];
}

/**
 * Zustand im Netz des verbundenen Rechners (design.md A2): nur IDs aus dem `NetDef` des Hosts, keine Eingaben.
 * `discovered` ⊇ `scanned` ⊇ `flagged`; `dns` ist die ID des eingetragenen DNS-Servers.
 */
export interface NetState {
  discovered: string[];
  scanned: string[];
  flagged: string[];
  dns: string;
}

/** Rechner, mit denen sich das Terminal verbinden kann. */
export type HostId = 'ag-pc' | 'kiste-pc' | 'test-handy';

/** Ein geteilter Zugang im Passwort-Manager: Kennung aus `content/de/zugaenge.ts` und ob die Freigabe noch gilt. */
export interface AccessState {
  id: string;
  active: boolean;
}

/**
 * Inhaltsdaten eines geteilten Zugangs (design.md D4). Es gibt bewusst kein Feld für ein Passwort: Der Passwort-Manager
 * zeigt nur die feste Maske, eingefügt wird die Kennung.
 */
export interface AccessDef {
  host: HostId;
  /** Konto auf dem Gerät (Besitzer:in des Home-Ordners), z. B. `ag`. */
  account: string;
  /** Wer den Zugang geteilt hat, z. B. „Frau Demir über Nyx“. */
  sharedBy: string;
  /** Zweck in einem Satz. */
  purpose: string;
  /** Wer die Freigabe beendet (Dativ/Akkusativ passend zu „Freigabe beendet von …“), z. B. „Herrn Okafor“. */
  endedBy: string;
}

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
  /** Nur sichtbar, wenn dieses Flag gesetzt ist (Mission 4): sonst gibt es den Knoten für Terminal und Apps nicht. */
  flag?: string;
  /** Erfundene Datei ohne echten Inhalt: feste Übungs-Prüfsumme, ggf. verschlüsselter Inhalt (nur als Liste). */
  blob?: { checksum: string; encrypted?: { contents: string[] } };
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
  /** Konto auf dem Gerät, das der Prompt nach der Anmeldung zeigt (`ag@ag-pc`). */
  account: string;
  /** Gruß des Geräts nach der Anmeldung: höchstens zwei Zeilen (Schlüssel in `ui.ts`). */
  greeting: readonly UiKey[];
  root: FsNode;
  processes: ProcessDef[];
  /** Netz, das man von diesem Rechner aus sieht (Mission 3). Die erste Anmeldung setzt dann `GameState.net`. */
  net?: NetDef;
}

// ---- Inhaltsschemata für Netze (design.md A1, Mission 3) ---------------------

/** Art eines Geräts: bestimmt Scope (anpingbar, scanbar) und Darstellung in der Netzwerkkarte. */
export type DeviceKind = 'self' | 'router' | 'treff' | 'guest' | 'ghost' | 'internet';

/** Ein offener Port mit Dienst und kurzer Bedeutung je Stil. */
export interface PortDef {
  port: number;
  service: string;
  /** Bedeutung als Text (Fassungen user/admin/root). */
  meaning: TextKey;
  /** Unnötig und unsicher (z. B. Port 23): Grund, das Gerät als auffällig zu markieren. */
  risky?: boolean;
}

/** Gerätebild in Netzwerkkarte und Liste (Zeichnungen in `ui/icons.ts`, `DEVICE_ICONS`). */
export type DeviceIconId = 'router' | 'laptop' | 'printer' | 'speaker' | 'camera' | 'projector' | 'tablet' | 'drive' | 'socket' | 'phone' | 'console' | 'server';

export interface DeviceDef {
  /** Feste ID (Spielstand, Ereignisse), in allen Stilen gleich. */
  id: string;
  /** Gerätename; ohne Punkt ein lokaler Name im Netz, mit Punkt ein Name im Übungs-Internet (`.example`). */
  name: string;
  ip: string;
  kind: DeviceKind;
  /** Gerätebild vor dem Namen, rein schmückend. */
  icon?: DeviceIconId;
  /** Ab welchem Stil das Gerät in Listen und Karte erscheint (user ⊂ admin ⊂ root). */
  minStyle: Style;
  ports: PortDef[];
  /** Das Gerät mit dem unnötig offenen Port (Ziel des Port-Rätsels). */
  target?: boolean;
  /** Ein Satz, warum ein anderes gescanntes Gerät nicht auffällig ist (Rückmeldung beim Markieren). */
  flagReason?: TextKey;
  /** Antwortet nicht (abgebauter oder abgeschalteter Rechner). */
  down?: boolean;
  /** Feste Antwortzeit in Millisekunden (kein Zufall). */
  ms: number;
  /** Verbunden mit (Linie in der Karte, Pfeiltasten): ID des Geräts darüber; fehlt nur beim Router. */
  parent?: string;
  /** Weg vom Router zu diesem Gerät für `traceroute` (Geräte-IDs, letzte = Ziel); nur im Internet. */
  route?: string[];
  /** Feste Position in der Karte (Prozent der Breite und Höhe). */
  pos: { x: number; y: number };
}

export interface NetDef {
  /** Netz in CIDR-Schreibweise, z. B. `10.0.0.0/24`. */
  cidr: string;
  devices: DeviceDef[];
  /** ID des Routers (Gateway). */
  routerId: string;
  /** ID des eigenen Geräts. */
  selfId: string;
  /** DNS-Server: ID → antwortet? */
  dnsServers: Record<string, { works: boolean }>;
  /** Eingetragener DNS-Server zu Beginn. */
  initialDns: string;
  /** DNS-Server des Anbieters, den `router` je Stil nennt (design.md D5/R4). */
  providerDns: string;
  /** Stile, in denen `router` den Anbieter-DNS nennt. */
  providerDnsStyles: Style[];
  /** WLAN-Namen in der Nähe (erfunden). */
  wlans: string[];
  /** Ziel der root-Challenge (`traceroute`). */
  webId: string;
  /** Flag, ab dem `router dns` erlaubt ist (fehlt: immer). */
  dnsChangeFlag?: string;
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
  /** Wer die Rückmeldung einer Haltungswahl gibt (Standard: Nyx). Mission 4: Raptor bei „fluten“. */
  feedbackFrom?: Speaker;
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
  /** Mission, in der der Bericht geschrieben wird (Reiter „Bericht verfassen“ nur in dieser Mission). */
  mission: MissionId;
  /** Antwort-Mail nach dem Senden (`MAILS`), ab Mission 2. */
  replyMail?: string;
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
  /** Wer antwortet (Name als Text); fehlt es, Frau Demir (Mission 2). */
  replyFrom?: TextKey;
  /** Absätze des Checks (Standard: Check von Mission 2). */
  checkTexts?: TextKey[];
  /** Beschriftung des Knopfs „Fertig“ im Check. */
  checkDone?: TextKey;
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

/**
 * Ereignisse beim An- und Abmelden (remote-login, design.md D6). Sie gelten wie alle Ereignisse als Flags rückwirkend
 * und stehen deshalb nie direkt in einem `until`: Jeder Anmelde- und Abmelde-Beat setzt in `on` ein eigenes Flag.
 */
export const LOGIN_EVENTS = {
  ok: (host: HostId) => `login.ok:${host}`,
  logout: (host: HostId) => `logout:${host}`,
} as const;

/** Heikle Mission begonnen („Spielen“ in der Vorwarnung). Steht nur im laufenden Stand des Tabs, nie im dauerhaften. */
export const GATE_PLAY_EVENT = (id: MissionId) => `gate.play:${id}`;
/** Mission ab Mission 5 abgeschlossen; einzige Quelle für die Auftragsmappe. */
export const MISSION_CLOSED_EVENT = (id: MissionId) => `mission.closed:${id}`;

/** Flag nach der ersten gelungenen Anmeldung: Nyx erklärt die Anmeldung danach nur noch in einem Satz. */
export const LOGIN_LEARNED_FLAG = 'login.learned';

/** Flag nach der Einrichtung des Passwort-Managers (Mission 1); die Startprofile ab Mission 2 enthalten es. */
export const PWMANAGER_SETUP_EVENT = 'pwmanager.setup';

/**
 * Ereignisse aus Netz-Befehlen und Netzwerkkarte (design.md A4). Fehlversuch nur bei `net.unknown`, `dns.kept` und
 * `map.kept`; gesperrte Aktionen (`net.denied`, `net.outside`, `cmd.blocked`) zählen nicht.
 */
export const NET_EVENTS = {
  pingOk: (id: string) => `ping.ok:${id}`,
  pingLost: (id: string) => `ping.lost:${id}`,
  scanDone: (id: string) => `scan.done:${id}`,
  denied: (id: string) => `net.denied:${id}`,
  outside: 'net.outside',
  unknown: 'net.unknown',
  dnsTimeout: (id: string) => `dns.timeout:${id}`,
  dnsOk: (id: string) => `dns.ok:${id}`,
  dnsFixed: 'dns.fixed',
  dnsKept: 'dns.kept',
  traceDone: (id: string) => `trace.done:${id}`,
  mapFlagged: (id: string) => `map.flagged:${id}`,
  mapKept: (id: string) => `map.kept:${id}`,
} as const;

/** Ereignisse, die als Fehlversuch für das Hilfe-Angebot zählen (Netz, Mission 3). */
/** `map.kept:<id>` zählt ebenfalls (Präfix), siehe Reducer `mapFlag`. */
export const NET_FAIL_EVENTS: readonly string[] = [NET_EVENTS.unknown, NET_EVENTS.dnsKept, 'map.kept:'];

/** Neue Zeilenschlüssel des Terminals für Netz-Befehle (Parameter: `logic/terminal.ts`, `LINE_PARAMS`). */
export const NET_LINE_KEYS = [
  'net.none',
  'net.usage',
  'net.invalid',
  'net.outside',
  'net.unknownIp',
  'net.unknownName',
  'net.denied.guest',
  'net.denied.internet',
  'net.noDns',
  'net.hack',
  'ipconfig.head',
  'ipconfig.row',
  'ping.head',
  'ping.reply',
  'ping.ok',
  'ping.lost',
  'router.net',
  'router.dns',
  'router.providerDns',
  'router.wlanHead',
  'router.wlan',
  'router.devHead',
  'router.dev',
  'router.blocked',
  'router.dnsUsage',
  'router.dnsSet',
  'router.dnsSame',
  'router.dnsKept',
  'scan.head',
  'scan.port',
  'scan.none',
  'scan.noAnswer',
  'dns.ask',
  'dns.timeout',
  'dns.answer',
  'dns.nx',
  'dns.notServer',
  'dns.usage',
  'dns.local',
  'trace.head',
  'trace.hop',
  'trace.lost',
  'trace.usage',
] as const;

/**
 * Ereignisse aus Krypto-Befehlen, Kryptolabor und Postfach (design.md A5/D14, Mission 4). Fehlversuch nur bei den
 * Ereignissen in `CRYPTO_FAIL_EVENTS`; Probieren, Vergleichen und gesperrte Links zählen nicht.
 */
export const CRYPTO_EVENTS = {
  caesarTry: (id: string) => `caesar.try:${id}`,
  caesarRead: (id: string) => `caesar.read:${id}`,
  freqShown: (id: string) => `freq.shown:${id}`,
  hashShown: (id: string) => `hash.shown:${id}`,
  hashMatch: (id: string) => `hash.match:${id}`,
  hashDiff: (id: string) => `hash.diff:${id}`,
  hashOther: 'hash.other',
  decryptOk: (id: string) => `decrypt.ok:${id}`,
  decryptWrong: 'decrypt.wrong',
  decryptUnverified: (id: string) => `decrypt.unverified:${id}`,
  invalid: 'crypto.invalid',
  mailMarked: (id: string) => `mail.marked:${id}`,
  mailKept: (id: string) => `mail.kept:${id}`,
  mailBlocked: 'mail.blocked',
  phishDone: 'phish.done',
} as const;

/**
 * Ereignisse, die in Mission 4 als Fehlversuch für das Hilfe-Angebot zählen (Präfixe mit `:` am Ende). Der Reducer
 * benutzt genau diese Liste (`isCryptoFailEvent`). Die Wissensfragen zum Schlüsselweg (`choice:m4-schluessel-mail`,
 * `choice:m4-schluessel-alle`) zählen über den Effekt `fail` der Story; `path.unknown` wie bisher über das Terminal.
 */
export const CRYPTO_FAIL_EVENTS: readonly string[] = [CRYPTO_EVENTS.decryptWrong, 'mail.kept:'];

/** Zählt ein Ereignis als Fehlversuch (Mission 4)? */
export const isCryptoFailEvent = (event: string): boolean =>
  CRYPTO_FAIL_EVENTS.some((f) => (f.endsWith(':') ? event.startsWith(f) : event === f));

/**
 * Ereignisse aus dem Feed-Labor (Mission 5, D17). Fehlversuch: `signalWrong` und `kastenWrong` immer, `miss` und `open`
 * nur bei jeder vierten Berechnung (Zähler in `dials`).
 */
export const FEED_EVENTS = {
  signal: 'feed.signal',
  signalWrong: 'feed.signal.wrong',
  match: 'feed.match',
  miss: 'feed.miss',
  loop: 'feed.loop',
  better: 'feed.better',
  open: 'feed.open',
  kasten: 'feed.kasten',
  kastenWrong: 'feed.kasten.wrong',
} as const;

/** Neue Zeilenschlüssel des Terminals für Krypto-Befehle (Parameter: `logic/terminal.ts`, `LINE_PARAMS`). */
export const CRYPTO_LINE_KEYS = [
  'crypto.usage',
  'crypto.shiftRange',
  'crypto.notText',
  'crypto.hack',
  'caesar.head',
  'caesar.line',
  'caesar.all',
  'caesar.allHead',
  'freq.head',
  'freq.row',
  'hash.value',
  'hash.match',
  'hash.diff',
  'hash.format',
  'decrypt.ok',
  'decrypt.item',
  'decrypt.wrong',
  'decrypt.unverified',
  'decrypt.notEncrypted',
  'decrypt.noCard',
  'decrypt.mismatch',
  'decrypt.already',
] as const;

/** Warnzeichen einer Mail: Absender, Linkziel, Druck oder Geschenk, Frage nach Passwort, Code oder Geld. */
export type MailSign = 'absender' | 'link' | 'druck' | 'daten';

/** Mail im fremden Postfach (Capability `mailbox-review`). Adressen und Linkziele nur auf `.example` oder `.test`. */
export interface InboxMailDef {
  /** Feste ID (Spielstand, Ereignisse), in allen Stilen gleich. */
  id: string;
  fromName: string;
  fromAddress: string;
  subject: string;
  body: string;
  /** Link als Text mit echtem Ziel; geöffnet wird nie etwas. */
  link?: { text: string; target: string };
  /** Name eines Anhangs; geöffnet wird nie etwas. */
  attachment?: string;
  phishing: boolean;
  /** Ab welchem Stil die Mail im Postfach steht (user ⊂ admin ⊂ root). */
  minStyle: Style;
  /** Echte Mail: ein Satz, warum sie echt ist (Rückmeldung beim Markieren). */
  reason?: string;
  /** Warnzeichen, die auf die Mail wirklich zutreffen. */
  signs: MailSign[];
  /**
   * Phishing-Mail: Fundstelle je Warnzeichen, wörtlich aus der Mail (Absender: Adresse, Link: Text und Ziel, sonst
   * Betreff oder Text). Die Reihenfolge ist die Nummer nach dem Markieren, `note` erklärt, was man nicht sieht.
   */
  spots?: Array<{ sign: MailSign; find: string[]; note?: string }>;
}

/** Ein fremdes Postfach, das im Auftrag geprüft wird. */
export interface MailboxDef {
  id: string;
  /** Adresse des Postfachs, z. B. info@kiste.example. */
  address: string;
  /** Flag, ab dem das Postfach in der Mail-App erscheint. */
  flag: string;
  mails: InboxMailDef[];
}

/** Missionen in Story-Reihenfolge (Missionsauswahl, Capability `mission-select`). */
export type MissionId = 'prolog' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'm9';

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
  /** Immer inklusive `start.direct` und `start.direct:<id>`; heikle Missionen nur `start.direct` (sensitive-missions). */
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
  /** Nur heikle Missionen (Vorwarnung, eingefrorener Spielstand, Überspringen): siehe `logic/sensitive.ts`. */
  sensitive?: SensitiveDef;
}

/**
 * Was eine heikle Mission für den Schutzrahmen liefert (prepare-social-missionen, „Schnittstelle für heikle
 * Missionen“). Ihr erster Beat heißt `<id>-tor` (`enter: []`, `until: ['gate.play:<id>']`), ihr letzter `<id>-ende`
 * (nur `missionEnd`, `until: ['mission.closed:<id>']`).
 */
export interface SensitiveDef {
  /** Thema für die Vorwarnung: „In diesem Auftrag geht es um …“. */
  topic: TextKey;
  /** Ein Zusatzsatz in der Vorwarnung. */
  note?: TextKey;
  /** „Nur das Wichtigste lesen“: eigener Text, höchstens 150 Wörter. */
  essentials: TextKey;
  /** Schutzkarte beim Überspringen, höchstens 60 Wörter. */
  card: TextKey;
  /** Ein allgemeiner Satz auf dem Mappenblatt. */
  folder: TextKey;
  /** Handbuch-Einträge, die nach jedem Weg freigeschaltet sind. */
  handbook: string[];
}

/** Abschluss einer Mission ab Mission 5 (`content/de/missionEnds.ts`): ohne Rang, Belohnung, Zähler oder Vorschau. */
export interface MissionEndDef {
  title: TextKey;
  /** Rückblick, ein Absatz je Schlüssel; mit `if` nur, wenn die Bedingung gilt (Folge einer Wahl). */
  recap: readonly (TextKey | (Conditional & { text: TextKey }))[];
  /** Etwas zum Mitnehmen, wahlweise mit eigener Überschrift. */
  /** `collapsed`: freiwilliger Abschnitt, anfangs zugeklappt (braucht einen Titel). */
  takeaway?: { title?: TextKey; texts: readonly TextKey[]; collapsed?: boolean };
  /** Ein Satz auf dem Blatt in der Auftragsmappe. Heikle Missionen nehmen dafür `sensitive.folder`. */
  folder?: TextKey;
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
