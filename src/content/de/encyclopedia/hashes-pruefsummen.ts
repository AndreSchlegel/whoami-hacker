import type { EncyclopediaArticle } from './types';

/**
 * Lexikon-Artikel „Hashes und Prüfsummen“ (Mission 4, design.md A10). Keine Anleitung zum Knacken, keine Werkzeugnamen.
 * Links am 2026-12-13 per Abruf geprüft (HTTP 200). Einen Kinderartikel speziell zu Hashes gibt es bei Internet-ABC und
 * Klexikon nicht (404); Kinderquelle ist Internet-ABC „Passwort“, passend zu gehashten Passwörtern.
 */
export const hashesPruefsummen: EncyclopediaArticle = {
  id: 'hashes-pruefsummen',
  title: 'Hashes und Prüfsummen',
  block: 'krypto',
  keywords: ['Hash', 'Prüfsumme', 'Fingerabdruck', 'Checksumme', 'SHA-256', 'nicht zurückrechnen', 'Download prüfen'],
  core: 'Ein Hash ist ein kurzer Fingerabdruck von Daten: Gleiche Daten ergeben immer denselben Wert.',
  picture: 'abdruck',
  short:
    'Stell dir vor, ein Programm liest eine Datei Zeichen für Zeichen. Aus allem rechnet es einen kurzen Wert, zum Beispiel aus Ziffern und Buchstaben. Das ist der Hash, auch Prüfsumme genannt.\n\nGleiche Datei, gleicher Wert. Ändert sich nur ein einziger Buchstabe, kommt ein ganz anderer Wert heraus.\n\nSo kannst du prüfen, ob eine Datei echt ist. Viele Downloads nennen dafür ihren Wert.\n\nAuch Passwörter speichern gute Dienste nur als Hash. Sie kennen dein Passwort also selbst nicht. Ein echter Dienst fragt trotzdem nie per Mail danach.\n\nEinen Hash kann man nicht zurückrechnen. Aus einem Fingerabdruck kann man keinen Menschen nachbauen, aus einem Hash nicht die Daten.',
  deep:
    'Ein Hash ist kein Verschlüsseln: Es gibt keinen Schlüssel, mit dem man die Daten zurückholt. Viele verschiedene Eingaben könnten sogar zum selben Wert führen, man findet sie nur nicht.\n\nWer ein Passwort herausfinden will, kann deshalb nur raten und jedes geratene Wort selbst hashen. Bei kurzen Passwörtern geht das schnell. Wie gut eine Passphrase nach einem Diebstahl schützt, hängt von ihrer Länge und vom Verfahren des Dienstes ab. Bei schnellen Verfahren sind Milliarden Versuche pro Sekunde möglich. Gute Dienste nutzen für Passwörter deshalb absichtlich langsame Verfahren. Außerdem mischen sie in jeden Hash einen eigenen Zufallswert, das Salt. So haben gleiche Passwörter verschiedene Hashes.\n\nIm Spiel ist die Prüfsumme vereinfacht. Echte Programme nutzen Verfahren wie SHA-256. Dessen Wert ist 64 Zeichen lang.',
  realLife: [
    'Steht bei einem Download eine Prüfsumme, kann eine erwachsene Person sie mit dir vergleichen.',
    'Fragt dich eine Mail nach deinem Passwort, ist sie gefälscht: Kein echter Dienst braucht es.',
    'Hat ein Dienst Hashes verloren? Ändere dort dein Passwort. Sechs zufällige Wörter aus einer großen Liste schützen besser als vier.',
  ],
  links: [
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/p/passwort/',
      label: 'Passwort',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Pr%C3%BCfsumme',
      label: 'Prüfsumme',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Hashfunktion',
      label: 'Hashfunktion',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Kryptographische_Hashfunktion',
      label: 'Kryptographische Hashfunktion',
      source: 'Wikipedia',
      audience: 'erwachsene',
      checkedAt: '2026-12-13',
    },
  ],
  handbook: ['pruefsummen'],
  terms: [
    {
      id: 'pruefsumme-vergleichen',
      title: 'Prüfsumme vergleichen',
      keywords: ['Prüfsumme vergleichen', 'Datei prüfen', 'Download prüfen'],
      text: 'So prüfst du, ob eine Datei unverändert ist. Wer die Datei verschickt, nennt dir ihre echte Prüfsumme auf einem sicheren Weg, zum Beispiel auf der offiziellen Webseite. Dann rechnest du die Prüfsumme deiner Datei selbst aus. Ein Programm erledigt das in Sekunden. Nun vergleichst du beide Werte Zeichen für Zeichen. Sind sie gleich, ist die Datei unverändert. Weicht auch nur ein Zeichen ab, wurde die Datei verändert oder beschädigt. Dann öffnest du sie besser nicht.',
    },
  ],
};
