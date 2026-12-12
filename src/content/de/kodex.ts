/**
 * Der NEON-Kodex: eine Quelle für Handbuch-Eintrag „Kodex“, Nyx' Nachricht im Prolog, die Seite für Erwachsene
 * und den Einstieg bei direkt gewählten Missionen.
 */
export const KODEX = [
  'Wir hacken nur mit Erlaubnis.',
  'Wir schützen die Daten anderer und schaden niemandem.',
  'Wir melden, was wir finden – an die, die es beheben können.',
  'Wir teilen Wissen, keine Beute.',
  'Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen.',
] as const;

/** Nummerierte Fassung als Fließtext („1. …\n2. …“). */
export const KODEX_NUMBERED: string = KODEX.map((k, i) => `${i + 1}. ${k}`).join('\n');
