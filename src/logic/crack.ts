import { EXAMPLE_TEXTS } from '../content/de/world';

/**
 * Ratezeiten als Größenordnungen. Annahme (in Werkstatt und Handbuch genannt): Jemand probiert 1.000 Passwörter pro
 * Sekunde auf einer Login-Seite. Für gestohlene Hashes gilt das nicht: Bei schnellen Verfahren sind es Milliarden pro
 * Sekunde, dann fallen vier Wörter aus 2.000 in unter einer Stunde (2.000⁴ / 10¹⁰ ≈ 27 Minuten).
 */
export const GUESSES_PER_SECOND = 1000;

export interface PasswordExample {
  id: string;
  label: string;
  /** Anzahl der Möglichkeiten, die ein Angreifer schlau durchprobieren müsste. */
  guesses: number;
  explanation: string;
}

export const WORDLIST_SIZE = 2000;

export const EXAMPLES: PasswordExample[] = [
  { id: 'pin', ...EXAMPLE_TEXTS.pin, guesses: 1e4 },
  { id: 'kruemel', ...EXAMPLE_TEXTS.kruemel, guesses: 1e6 },
  { id: 'random6', ...EXAMPLE_TEXTS.random6, guesses: 70 ** 6 },
  { id: 'passphrase', ...EXAMPLE_TEXTS.passphrase, guesses: WORDLIST_SIZE ** 4 },
];

/** Richtige Reihenfolge von schwach nach stark. */
export const STRENGTH_ORDER = EXAMPLES.map((e) => e.id);

export function passphraseGuesses(words: number, listSize = WORDLIST_SIZE): number {
  return listSize ** words;
}

export function crackSeconds(guesses: number, perSecond = GUESSES_PER_SECOND): number {
  return guesses / perSecond;
}

/** Menschlich lesbare Dauer, z. B. „10 Sekunden“, „17 Minuten“, „507 Jahre“. */
export function formatDuration(seconds: number): string {
  const units: Array<[number, string, string]> = [
    [365 * 24 * 3600, 'Jahr', 'Jahre'],
    [24 * 3600, 'Tag', 'Tage'],
    [3600, 'Stunde', 'Stunden'],
    [60, 'Minute', 'Minuten'],
    [1, 'Sekunde', 'Sekunden'],
  ];
  if (seconds < 1) return 'weniger als 1 Sekunde';
  for (const [size, one, many] of units) {
    if (seconds >= size) {
      const v = Math.round(seconds / size);
      return `${v.toLocaleString('de-DE')} ${v === 1 ? one : many}`;
    }
  }
  return 'weniger als 1 Sekunde';
}

export function isCorrectOrder(ids: string[]): boolean {
  return ids.length === STRENGTH_ORDER.length && ids.every((id, i) => id === STRENGTH_ORDER[i]);
}

/** root-Challenge: Größenordnung (Zehnerpotenz) der Möglichkeiten. */
export function magnitude(guesses: number): number {
  return Math.floor(Math.log10(guesses));
}
