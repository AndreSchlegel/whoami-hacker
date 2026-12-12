/**
 * Lösungs-Token, die in keinem Lexikon-Artikel stehen dürfen (design.md, D7).
 * Automatisch aus den Weltdaten plus eine handgepflegte Liste für Missionen, deren Inhalte (noch) nicht exportiert sind.
 * Neue Missions-Changes ergänzen hier ihre Lösungen (Passwörter, Codes, Pfade, Prozessnamen, PIDs, Befehlsfolgen).
 */
import { FAKE_NYX_CODE, MIKA_PASSWORD, PAGE_URLS, TEAM } from '../world';
import { normalize } from './index';

/** Token aus den Inhaltsdateien: Passwort-Antwort, Prüfcodes, fiktive Adressen. */
const FROM_CONTENT: string[] = [MIKA_PASSWORD, FAKE_NYX_CODE, ...TEAM.map((t) => t.code), ...Object.values(PAGE_URLS)];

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

export const SPOILER_TOKENS: readonly string[] = [...new Set([...FROM_CONTENT, ...MANUAL])];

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
