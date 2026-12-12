import type { EncyclopediaArticle } from './types';

/**
 * Lexikon-Artikel „Hashes und Prüfsummen“ (Mission 4, design.md A10). Keine Anleitung zum Knacken, keine Werkzeugnamen.
 * Links am 2026-12-12 per Abruf geprüft (HTTP 200, design.md A10). Offen: eine Kinderquelle speziell zu Hashes; bis dahin
 * steht Internet-ABC „E-Mail“ als Kinderquelle zum Kontext (gehashte Passwörter, Mails mit Fragen nach dem Passwort).
 */
export const hashesPruefsummen: EncyclopediaArticle = {
  id: 'hashes-pruefsummen',
  title: 'Hashes und Prüfsummen',
  block: 'krypto',
  keywords: ['Hash', 'Prüfsumme', 'Fingerabdruck', 'Checksumme', 'SHA-256', 'Einbahnstraße', 'Download prüfen'],
  core: 'Ein Hash ist ein kurzer Fingerabdruck von Daten: Gleiche Daten ergeben immer denselben Wert.',
  short:
    'Stell dir vor, ein Programm liest eine Datei Zeichen für Zeichen. Aus allem rechnet es einen kurzen Wert, zum Beispiel aus Ziffern und Buchstaben. Das ist der Hash, auch Prüfsumme genannt. Gleiche Datei, gleicher Wert. Ändert sich nur ein einziger Buchstabe, kommt ein ganz anderer Wert heraus. So kannst du prüfen, ob eine Datei echt ist. Viele Downloads nennen dafür ihren Wert. Auch Passwörter speichern gute Dienste nur als Hash. Sie kennen dein Passwort also selbst nicht. Deshalb fragt dich kein echter Dienst per Mail danach. Einen Hash kann man nicht zurückrechnen. Er funktioniert wie eine Einbahnstraße.',
  deep:
    'Ein Hash ist kein Verschlüsseln: Es gibt keinen Schlüssel, mit dem man die Daten zurückholt. Viele verschiedene Eingaben könnten sogar zum selben Wert führen, man findet sie nur nicht.\n\nWer ein Passwort herausfinden will, kann deshalb nur raten und jedes geratene Wort selbst hashen. Bei kurzen Passwörtern geht das schnell. Bei einer langen Passphrase aus mehreren Wörtern dauert es länger, als irgendwer Zeit hat.\n\nIm Spiel ist die Prüfsumme vereinfacht. Echte Programme nutzen Verfahren wie SHA-256. Dessen Wert ist 64 Zeichen lang.',
  realLife: [
    'Steht bei einem Download eine Prüfsumme, kann eine erwachsene Person sie mit dir vergleichen.',
    'Fragt dich eine Mail nach deinem Passwort, ist sie gefälscht: Kein echter Dienst braucht es.',
    'Lange Passphrasen schützen auch dann, wenn ein Dienst einmal Hashes verliert.',
  ],
  links: [
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/e/e-mail/',
      label: 'E-Mail',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Pr%C3%BCfsumme',
      label: 'Prüfsumme',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Hashfunktion',
      label: 'Hashfunktion',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Kryptographische_Hashfunktion',
      label: 'Kryptographische Hashfunktion',
      source: 'Wikipedia',
      audience: 'erwachsene',
      checkedAt: '2026-12-12',
    },
  ],
  handbook: ['pruefsummen'],
};
