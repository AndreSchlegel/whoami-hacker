import type { HintChips, HintSteps } from '../../../engine/types';
import { COMMON_HINTS, COMMON_HINT_CHIPS, COMMON_TEXTS } from './common';
import { PROLOG_HINTS, PROLOG_TEXTS } from './prolog';
import { M1_HINTS, M1_TEXTS } from './m1';
import { M2_HINTS, M2_HINT_CHIPS, M2_TEXTS } from './m2';
import { M3_HINTS, M3_HINT_CHIPS, M3_TEXTS } from './m3';
import { M4_HINTS, M4_HINT_CHIPS, M4_TEXTS } from './m4';
import { M5_HINTS, M5_TEXTS } from './m5';
import { M6_HINTS, M6_HINT_CHIPS, M6_TEXTS } from './m6';
import { M7_HINTS, M7_TEXTS } from './m7';
import { M8_TEXTS } from './m8';
import { M9_HINTS, M9_TEXTS } from './m9';

/**
 * Alle Spieltexte (Deutsch), je Mission eine Datei. Schlüssel werden aus Story, Logik und UI referenziert.
 * Fassungen: user = kurz, admin = Standard, root = ausführlicher. Fehlt eine, gilt admin.
 * Beim Zusammensetzen würde ein doppelter Schlüssel still überschrieben; das meldet `parts.content.test.ts`.
 */
export const TEXTS = {
  ...COMMON_TEXTS,
  ...PROLOG_TEXTS,
  ...M1_TEXTS,
  ...M2_TEXTS,
  ...M3_TEXTS,
  ...M4_TEXTS,
  ...M5_TEXTS,
  ...M6_TEXTS,
  ...M7_TEXTS,
  ...M8_TEXTS,
  ...M9_TEXTS,
} as const;

/** Gültige Textschlüssel: ein Tippfehler oder ein fehlender Schlüssel ist ein Typfehler. */
export type TextKey = keyof typeof TEXTS;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const HINTS: Record<string, HintSteps> = { ...COMMON_HINTS, ...PROLOG_HINTS, ...M1_HINTS, ...M2_HINTS, ...M3_HINTS, ...M4_HINTS, ...M5_HINTS, ...M6_HINTS, ...M7_HINTS, ...M9_HINTS };

/**
 * Eingaben, die im Stil user als anklickbare Chips neben einer Hinweisstufe stehen (Hinweisstufen für Terminal-Rätsel).
 * Ein Chip schreibt nur in die Eingabezeile des Terminals; ausgeführt wird erst mit Enter.
 */
export const HINT_CHIPS: Record<string, HintChips> = { ...COMMON_HINT_CHIPS, ...M2_HINT_CHIPS, ...M3_HINT_CHIPS, ...M4_HINT_CHIPS, ...M6_HINT_CHIPS };

/** Teile je Mission, nur für die Prüfung auf doppelte Schlüssel. */
export const TEXT_PARTS: readonly object[] = [COMMON_TEXTS, PROLOG_TEXTS, M1_TEXTS, M2_TEXTS, M3_TEXTS, M4_TEXTS, M5_TEXTS, M6_TEXTS, M7_TEXTS, M8_TEXTS, M9_TEXTS];
export const HINT_PARTS: readonly object[] = [COMMON_HINTS, PROLOG_HINTS, M1_HINTS, M2_HINTS, M3_HINTS, M4_HINTS, M5_HINTS, M6_HINTS, M7_HINTS, M9_HINTS];
export const HINT_CHIP_PARTS: readonly object[] = [COMMON_HINT_CHIPS, M2_HINT_CHIPS, M3_HINT_CHIPS, M4_HINT_CHIPS, M6_HINT_CHIPS];

/** Kartenrätsel: In der dritten Hinweisstufe zeigt im Stil user ein Knopf das Gerät in der Netzwerkkarte (hint-system). */
export const HINT_MAP_DEVICE: Record<string, string> = { ports: 'cam' };

/** Rätsel ohne Hinweisstufen (Ethik-Wahl, hint-system): Der Hilfe-Knopf zeigt stattdessen diesen Text. */
export const NO_HINT_PUZZLES: Record<string, TextKey> = { grenze: 'hint.grenze', 'grenze-m3': 'hint.grenze.m3', 'grenze-m4': 'hint.grenze.m4', 'm6-wahl': 'hint.wahl.m6', 'm7-gruppen': 'hint.m7.gruppen', 'm7-sam': 'hint.m7.sam', 'm7-frei': 'hint.m7.frei', 'm8-frei': 'hint.m8.frei' };

/** Rätsel, deren letzte Hinweisstufe im Stil user einen Knopf „Passwort-Manager öffnen“ hat (hint-system). */
export const HINT_OPEN_MANAGER: readonly string[] = ['pwsetup', 'login-ag', 'login-kiste', 'login-test-handy'];

/** Rätsel, deren dritte Hinweisstufe im Stil user einen Knopf „Mail zeigen“ hat (Postfach der Kiste, Mission 4). */
export const HINT_SHOW_MAIL: readonly string[] = ['phishing'];

/** Zufallsvorschläge für Hackernamen. */
export const NAME_PARTS = {
  first: ['Neon', 'Byte', 'Pixel', 'Glitch', 'Echo', 'Nova', 'Zero', 'Cyber', 'Lumen', 'Flux', 'Spark', 'Shadow'],
  second: ['Fuchs', 'Eule', 'Wolf', 'Katze', 'Falke', 'Otter', 'Luchs', 'Drache', 'Panda', 'Rabe', 'Igel', 'Hai'],
};

/** Wortkarten für die Passphrase (Auszug aus einer gedachten Liste mit 2.000 Wörtern). */
export const PASSPHRASE_WORDS = [
  'Tiger', 'Wolke', 'Gabel', 'Mond', 'Kaktus', 'Rakete', 'Banane', 'Socke', 'Pinsel', 'Igel', 'Laterne', 'Kompass',
  'Brezel', 'Gitarre', 'Nebel', 'Robbe', 'Trommel', 'Kiwi', 'Schal', 'Anker', 'Vulkan', 'Feder', 'Turm', 'Zebra',
  'Mantel', 'Kerze', 'Ozean', 'Dackel', 'Würfel', 'Leiter', 'Bohne', 'Planet', 'Kekse', 'Fenster', 'Ballon', 'Pirat',
];
