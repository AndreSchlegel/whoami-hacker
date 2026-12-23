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
  picture: 'geheim',
  short:
    'Schon vor über 2.000 Jahren wollten Menschen geheime Botschaften schicken. Der römische Feldherr Caesar verschob dafür jeden Buchstaben um drei Stellen im Alphabet. Aus A wurde D, aus B wurde E.\n\nWer die Regel kannte, konnte die Nachricht zurückübersetzen. Genau das ist Verschlüsselung.\n\nEine Nachricht wird mit einem Schlüssel in Zeichensalat verwandelt. Nur mit dem passenden Schlüssel wird sie wieder lesbar.\n\nHeute macht das dein Gerät ständig für dich. Wenn du eine Webseite mit HTTPS öffnest, ist die Verbindung verschlüsselt. Viele Messenger verschlüsseln deine Nachrichten auch.\n\nDie Caesar-Methode ist heute übrigens leicht zu knacken. Moderne Verfahren nutzen Mathematik, die selbst Supercomputer nicht in vernünftiger Zeit lösen.',
  deep:
    'Moderne Verfahren arbeiten mit sehr langen Schlüsseln aus Bits. Man unterscheidet zwei Arten:\n• Symmetrisch: Ver- und Entschlüsseln mit demselben Schlüssel. Sehr schnell, aber beide müssen den Schlüssel sicher austauschen.\n• Asymmetrisch: Es gibt ein Schlüsselpaar. Den öffentlichen Schlüssel darf jede:r kennen und damit verschlüsseln. Entschlüsseln kann nur, wer den privaten Schlüssel hat.\n\nBei Ende-zu-Ende-Verschlüsselung können nur Absender:in und Empfänger:in die Nachricht lesen, nicht einmal der Anbieter des Messengers. Bei reiner Transportverschlüsselung (wie HTTPS) ist nur der Weg geschützt; der Server selbst kann die Daten lesen.\n\nVerschlüsselung ist nicht dasselbe wie ein Hash: Verschlüsseltes lässt sich mit dem Schlüssel zurückholen, einen Hash kann man nicht zurückrechnen.',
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
  terms: [
    {
      id: 'caesar',
      title: 'Caesar-Verschiebung',
      keywords: ['Caesar', 'Verschiebung', 'Caesar-Verschiebung'],
      text: 'Bei der Caesar-Verschiebung rückt jeder Buchstabe um gleich viele Stellen im Alphabet weiter. Bei einer Verschiebung um 3 wird aus A ein D und aus B ein E. Am Ende fängt das Alphabet von vorn an: Aus X wird A. Der Schlüssel ist nur diese eine Zahl. Dabei gibt es nur 25 sinnvolle Verschiebungen. Man probiert sie einfach alle aus. Deshalb ist das Verfahren heute ein Spiel und kein Schutz.',
    },
    {
      id: 'haeufigkeitsanalyse',
      title: 'Häufigkeitsanalyse',
      keywords: ['Häufigkeit', 'Häufigkeitsanalyse', 'Buchstaben zählen'],
      text: 'Ohne Schlüssel hilft Zählen, denn die Häufigkeit der Buchstaben verrät viel: Im Deutschen ist E der häufigste Buchstabe. Danach folgen meist N, I, S und R. Man zählt deshalb im Geheimtext, also im verschlüsselten Text, welches Zeichen am häufigsten vorkommt. Kommt zum Beispiel H am häufigsten vor, steht H vermutlich für E. Von E bis H sind es drei Stellen, also probiert man diese Verschiebung zuerst. Bei langen Texten klappt das gut, bei sehr kurzen weniger.',
    },
    {
      id: 'entschluesseln',
      title: 'Entschlüsseln mit Schlüssel',
      keywords: ['Entschlüsseln', 'Schlüssel', 'Kerckhoffs'],
      text: 'Zum Entschlüsseln braucht man das Verfahren und den passenden Schlüssel. Gute Verfahren sind öffentlich, nur der Schlüssel bleibt geheim. Das heißt Kerckhoffs’ Prinzip: Ein gutes Verfahren bleibt sicher, auch wenn alle es kennen. Deshalb können Fachleute auf der ganzen Welt es prüfen. Ein Programm rechnet die Datei mit dem Schlüssel zurück in lesbaren Text. Mit einem falschen Schlüssel kommt nur Zeichensalat heraus. Weil alles am Schlüssel hängt, schickt man ihn auf einem anderen Weg als die Datei. Zum Beispiel gibt man ihn persönlich weiter.',
    },
  ],
};
