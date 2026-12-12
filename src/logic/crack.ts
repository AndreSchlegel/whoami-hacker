/**
 * Ratezeiten als Größenordnungen. Annahme (im Handbuch genannt): Ein Angreifer probiert
 * 1.000 Passwörter pro Sekunde auf einer Login-Seite.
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
  { id: 'pin', label: '1234', guesses: 1e4, explanation: '4 Ziffern: 10.000 Möglichkeiten.' },
  {
    id: 'kruemel',
    label: 'Krümel2014',
    guesses: 1e6,
    explanation: 'Name + Jahr: etwa 10.000 häufige Namen × 100 Jahre = 1 Million.',
  },
  {
    id: 'random6',
    label: 'K!r5#m',
    guesses: 70 ** 6,
    explanation: '6 zufällige Zeichen aus etwa 70 möglichen: rund 118 Milliarden.',
  },
  {
    id: 'passphrase',
    label: 'Tiger-Wolke-Gabel-Mond',
    guesses: WORDLIST_SIZE ** 4,
    explanation: '4 zufällige Wörter aus 2.000: rund 16 Billionen.',
  },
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
