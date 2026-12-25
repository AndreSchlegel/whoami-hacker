/**
 * Lösungs-Token, die in keinem Lexikon-Artikel stehen dürfen (design.md, D7).
 * Automatisch aus den Weltdaten plus eine handgepflegte Liste für Missionen, deren Inhalte (noch) nicht exportiert sind.
 * Neue Missions-Changes ergänzen hier ihre Lösungen (Passwörter, Codes, Pfade, Prozessnamen, PIDs, Befehlsfolgen).
 */
import { FAKE_NYX_CODE, FRIEDRICH_PASSWORD, PAGE_URLS, TEAM } from '../world';
import { normalize } from './index';
import { AGPC_PATHS, AGPC_PROCESSES } from '../agpc';
import { KISTE_SOLUTION_MARKERS } from '../kiste';
import { UEBERGABE_SOLUTION_MARKERS } from '../uebergabe';
import { M5_SOLUTION_MARKERS } from '../feed';
import { PLANINO_SOLUTION_MARKERS } from '../planino';
import { M9_SOLUTION_MARKERS } from '../arcade';

/** Token aus den Inhaltsdateien: Passwort-Antwort, Prüfcodes, fiktive Adressen. */
const FROM_CONTENT: string[] = [FRIEDRICH_PASSWORD, FAKE_NYX_CODE, ...TEAM.map((t) => t.code), ...Object.values(PAGE_URLS)];

/** Mission 2 aus dem Dateibaum: Lösungspfade und ihre Dateinamen, Ziel-Prozess (PID, Name, Ordner). */
const TARGET = AGPC_PROCESSES.find((p) => p.kind === 'target')!;
const FROM_AGPC: string[] = [
  ...Object.values(AGPC_PATHS).flatMap((p) => [p, p.split('/').pop()!]),
  String(TARGET.pid),
  TARGET.name,
  TARGET.path.split('/').pop()!,
  'grep skingen',
  'kill 3170',
];

/** Handgepflegt: Mission 1 (Teile der Lösung) und Mission 2 (Pfade, Prozessname, PIDs, Befehle). */
const MANUAL: string[] = [
  'Krümel',
  'Kruemel2014',
  'skingen',
  '.einstellungen',
  'autostart.txt',
  'logins.txt',
  'systemhelper',
  'ls -a',
  'kill',
  '3170',
  '9999',
  'Probleme.txt',
  'AG-Orga',
  'config.txt',
  'log.txt',
  '/home/lena/privat',
  'skingen-kopie',
  'ps | grep',
];

/** Mission 3 aus `kiste.ts`: DNS-Adressen, Kamera, Befehl der Lösung (design.md D10). */
const FROM_KISTE: string[] = [...KISTE_SOLUTION_MARKERS, 'telnet 10.0.0.66'];

/** Mission 4 aus `uebergabe.ts`: Prüfsumme des echten Backups, Schlüssel, gefälschte Datei, Verschiebung der Notiz. */
const FROM_UEBERGABE: string[] = [...UEBERGABE_SOLUTION_MARKERS, 'notiz-technik-ag.txt'];

/** Mission 6 aus `planino.ts`: Orte, Empfänger, falsche Vermutung, Schalterstellung; dazu die Namen der Dateien. */
const FROM_PLANINO: string[] = [...PLANINO_SOLUTION_MARKERS, 'Planino', 'Glanzwerbung', 'mitschnitt.log', 'umfrage-anonym.txt'];

export const SPOILER_TOKENS: readonly string[] = [...new Set([...FROM_CONTENT, ...FROM_AGPC, ...FROM_KISTE, ...FROM_UEBERGABE, ...M5_SOLUTION_MARKERS, ...FROM_PLANINO, ...M9_SOLUTION_MARKERS, ...MANUAL])];

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Regulärer Ausdruck für ein Token auf normalisiertem Text (D3) mit Wortgrenzen (D7):
 * kein Buchstabe oder Ziffer direkt davor oder dahinter. So trifft `kill` nicht „Kilogramm“
 * und `.einstellungen` nicht „Einstellungen“ (der Punkt muss vorangehen).
 */
export function spoilerPattern(token: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(normalize(token))}(?![\\p{L}\\p{N}])`, 'u');
}

/** Liefert alle Token, die im Text vorkommen. */
export function findSpoilers(text: string, tokens: readonly string[] = SPOILER_TOKENS): string[] {
  const t = normalize(text);
  return tokens.filter((tok) => spoilerPattern(tok).test(t));
}
