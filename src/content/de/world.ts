import type { ConvId, PageId, Speaker } from '../../engine/types';

/**
 * Weltdaten (Deutsch): Rätselrelevante Fakten stehen genau hier und nur hier.
 * Texte, Seiten und Logik leiten sich daraus ab – ein Prüfcode oder Passwort wird nur an dieser Stelle geändert.
 */

/** Friedrichs Testkonto-Passwort (Mission 1): Hundename + Einzugsjahr. */
export const FRIEDRICH_PASSWORD = 'Krümel2014';

/** Teamseite von NEON. Der Prüfcode von Nyx im Chatprofil stammt aus diesem Eintrag. */
export const TEAM = [
  { name: 'Nyx', code: 'NX-7-LUX', role: 'Mentor:in für Neue' },
  { name: 'Pixel', code: 'NX-3-ORB', role: 'Netzwerke' },
  { name: 'Kiwi', code: 'NX-9-ZAP', role: 'Verschlüsselung' },
  { name: 'Raptor', code: 'NX-4-MIO', role: 'Webseiten' },
] as const;

/** Der gefälschte Prüfcode von „Nyx_offiziell“: gleicht dem echten bis auf ein Zeichen. */
export const FAKE_NYX_CODE = 'NX-7-LUK';

const NYX_CODE: string = TEAM[0].code;

/** Platzhalter für Texte (`{nyxCode}` usw.), damit Fakten nicht in Sätzen kopiert werden. */
export const WORLD_PARAMS: Record<string, string> = {
  nyxCode: NYX_CODE,
  fakeCode: FAKE_NYX_CODE,
  friedrichPassword: FRIEDRICH_PASSWORD,
};

/** Öffentliche Profilangaben der Chat-Kontakte (für die Verifikation im Prolog). */
export const PROFILES: Record<ConvId, { name: string; info: string; code?: string }> = {
  ayla: { name: 'Ayla', info: 'Aus deiner Klasse' },
  nyx: { name: 'Nyx', info: 'NEON-Mitglied', code: NYX_CODE },
  fake: { name: 'Nyx_offiziell', info: 'Neuer Kontakt', code: FAKE_NYX_CODE },
};

/**
 * Absender:innen im gemeinsamen NEON-Chat (Name als Text über jeder Nachricht). Raptor steht wie Nyx mit Prüfcode
 * auf der Teamseite und ist so überprüfbar; keine Altersangaben (E8).
 */
export const SPEAKERS: Record<Speaker, { name: string; code?: string }> = {
  nyx: { name: 'Nyx', code: NYX_CODE },
  raptor: { name: 'Raptor', code: TEAM[3].code },
  demir: { name: 'Frau Demir' },
  pixel: { name: 'Pixel', code: TEAM[1].code },
  kiwi: { name: 'Kiwi', code: TEAM[2].code },
};

/** Fiktive Adressen (reservierte Domain nach RFC 2606, nie erreichbar). */
export const PAGE_URLS: Record<PageId, string> = {
  'neon-home': 'neon-kollektiv.example',
  'neon-team': 'neon-kollektiv.example/team',
  'fotobox-mika': 'uebung.neon-kollektiv.example/fotobox/friedrich.sonnberg',
  'fotobox-login': 'uebung.neon-kollektiv.example/fotobox/login',
  'kiste-home': 'kiste.example',
};

/** Lesezeichen im Browser, in Anzeigereihenfolge. */
export const BOOKMARKS: Array<[PageId, string]> = [
  ['neon-home', 'NEON'],
  ['neon-team', 'NEON-Team'],
  ['fotobox-mika', 'Fotobox: Friedrich'],
  ['fotobox-login', 'Fotobox: Login'],
  ['kiste-home', 'Die Kiste'],
];

/** Das versteckte Wort auf der NEON-Seite (Prolog-Rätsel). */
export const HIDDEN_WORD = 'whoami';

/** Beschriftung und Erklärung der Passwort-Beispiele aus der Werkstatt (Zahlen stehen in `logic/crack.ts`). */
export const EXAMPLE_TEXTS: Record<'pin' | 'kruemel' | 'random6' | 'passphrase', { label: string; explanation: string }> = {
  pin: { label: '1234', explanation: '4 Ziffern: 10.000 Möglichkeiten.' },
  kruemel: {
    label: FRIEDRICH_PASSWORD,
    explanation: 'Name + Jahr: etwa 10.000 häufige Namen × 100 Jahre = 1 Million.',
  },
  random6: { label: 'K!r5#m', explanation: '6 zufällige Zeichen aus etwa 70 möglichen: rund 118 Milliarden.' },
  passphrase: { label: 'Tiger-Wolke-Gabel-Mond', explanation: '4 zufällige Wörter aus 2.000: rund 16 Billionen.' },
};
