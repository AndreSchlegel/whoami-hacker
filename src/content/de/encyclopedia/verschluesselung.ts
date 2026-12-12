import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Verschlüsselung“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/verschluesselung.md). */
export const verschluesselung: EncyclopediaArticle = {
  id: 'verschluesselung',
  title: 'Verschlüsselung',
  block: 'krypto',
  keywords: [
    'Verschlüsselung',
    'Kryptografie',
    'Geheimschrift',
    'Caesar',
    'Schlüssel',
    'Ende-zu-Ende',
    'HTTPS',
  ],
  core: 'Verschlüsselung macht eine Nachricht für alle unlesbar, außer für die, die den passenden Schlüssel haben.',
  short:
    'Schon vor über 2.000 Jahren wollten Menschen geheime Botschaften schicken. Der römische Feldherr Caesar verschob dafür jeden Buchstaben um drei Stellen im Alphabet. Aus A wurde D, aus B wurde E. Wer die Regel kannte, konnte die Nachricht zurückübersetzen. Genau das ist Verschlüsselung. Eine Nachricht wird mit einem Schlüssel in Zeichensalat verwandelt. Nur mit dem passenden Schlüssel wird sie wieder lesbar. Heute macht das dein Gerät ständig für dich. Wenn du eine Webseite mit HTTPS öffnest, ist die Verbindung verschlüsselt. Viele Messenger verschlüsseln deine Nachrichten auch. Die Caesar-Methode ist heute übrigens leicht zu knacken. Moderne Verfahren nutzen Mathematik, die selbst Supercomputer nicht in vernünftiger Zeit lösen.',
  deep:
    'Bei der Caesar-Verschlüsselung gibt es nur 25 mögliche Verschiebungen – man probiert sie einfach alle aus. Außerdem verrät die Häufigkeit der Buchstaben viel: Im Deutschen ist E der häufigste Buchstabe.\n\nModerne Verfahren arbeiten mit sehr langen Schlüsseln aus Bits. Man unterscheidet zwei Arten:\n• Symmetrisch: Ver- und Entschlüsseln mit demselben Schlüssel. Sehr schnell, aber beide müssen den Schlüssel sicher austauschen.\n• Asymmetrisch: Es gibt ein Schlüsselpaar. Den öffentlichen Schlüssel darf jede:r kennen und damit verschlüsseln. Entschlüsseln kann nur, wer den privaten Schlüssel hat.\n\nBei Ende-zu-Ende-Verschlüsselung können nur Absender:in und Empfänger:in die Nachricht lesen, nicht einmal der Anbieter des Messengers. Bei reiner Transportverschlüsselung (wie HTTPS) ist nur der Weg geschützt; der Server selbst kann die Daten lesen.\n\nVerschlüsselung ist nicht dasselbe wie ein Hash: Verschlüsseltes lässt sich mit dem Schlüssel zurückholen, ein Hash ist eine Einbahnstraße.\n\nGute Verfahren sind öffentlich, nur der Schlüssel bleibt geheim. Das heißt Kerckhoffs’ Prinzip: Fachleute auf der ganzen Welt dürfen das Verfahren prüfen, und es bleibt trotzdem sicher. Den Schlüssel schickt man deshalb nie zusammen mit der verschlüsselten Datei, sondern auf einem anderen Weg, zum Beispiel am Telefon.',
  realLife: [
    'Achte bei Webseiten, auf denen du dich anmeldest, auf https:// in der Adresse.',
    'Verschlüsselung schützt den Weg, aber nicht vor Betrug: Auch Betrüger:innen können HTTPS benutzen.',
    'Probier die Caesar-Verschiebung mit Freund:innen auf Papier aus – Geheimschrift macht Spaß.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Geheimschrift',
      label: 'Geheimschrift',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Caesar-Verschl%C3%BCsselung',
      label: 'Caesar-Verschlüsselung',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Ende-zu-Ende-Verschl%C3%BCsselung',
      label: 'Ende-zu-Ende-Verschlüsselung',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Onlinekommunikation/Verschluesselt-kommunizieren/verschluesselt-kommunizieren_node.html',
      label: 'Verschlüsselt kommunizieren',
      source: 'BSI',
      audience: 'erwachsene',
      checkedAt: '2026-12-12',
    },
  ],
};
