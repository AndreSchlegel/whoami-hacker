/**
 * Gemeinsame Schutztexte der heiklen Missionen (add-mission-7-gruppenchat D10). Die Bilderregel gibt es im ganzen Spiel
 * in genau zwei Fassungen: lang und kurz. Nie abschreiben, immer diese Konstanten einsetzen; `schutz.content.test.ts`
 * vergleicht den Wortlaut an allen Stellen. Quelle: `fachstelle.md` der Missionen 7 und 8, Zeiten geprüft am 22.12.2026.
 */
export const BILDER_REGEL_ABSAETZE = [
  'Ausnahme: Bilder, auf denen jemand nackt oder fast nackt ist. Mach davon keinen Screenshot. Speichere nichts, zeig es nicht herum und schick es niemandem, auch nicht als Beweis an Eltern, Schule oder Beratung. Das kann verboten sein, auch wenn du nur helfen willst. Lass das Gerät, wie es ist. Hol sofort eine erwachsene Person dazu, der du vertraust, und erzähl ihr, was passiert ist. Fragt dann zusammen die Polizei.',
  'Hast du so ein Bild bekommen oder eins von dir geschickt? Du bekommst Hilfe. Du bist nicht schuld und musst nichts allein aufräumen.',
  'Hast du so ein Bild von jemand anderem weitergeschickt? Hör damit auf und hol dir auch Hilfe.',
] as const;

/** Lange Fassung in einem Absatz: Handbuch und Lexikon. */
export const BILDER_REGEL = BILDER_REGEL_ABSAETZE.join(' ');

/** Kurze Fassung: „Nur das Wichtigste lesen“. */
export const BILDER_REGEL_KURZ =
  'Ausnahme: Bilder, auf denen jemand nackt oder fast nackt ist. Mach keinen Screenshot, speichere nichts, zeig sie nicht herum und schick sie niemandem, auch nicht als Beweis. Hol sofort eine erwachsene Person dazu und fragt zusammen die Polizei.';

/** 116 111 nie ohne Zeiten und ein Angebot rund um die Uhr. */
export const HILFE_KURZ = '116 111: Montag bis Samstag 14 bis 20 Uhr. krisenchat.de: rund um die Uhr. Bei Gefahr: 110.';
/** Für Stellen ohne Platz zum Aufklappen: sagt dazu, wer sich hinter den Nummern verbirgt. */
export const HILFE_ERKLAERT =
  'Kostenlos reden: Nummer gegen Kummer, Telefon 116 111, Montag bis Samstag 14 bis 20 Uhr. Kostenlos schreiben: krisenchat.de, rund um die Uhr. Bei Gefahr: Polizei, Telefon 110.';
export const HILFE_ZEILE = 'Hilfe: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Sonst: krisenchat.de, rund um die Uhr.';
