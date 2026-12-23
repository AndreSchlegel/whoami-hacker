import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „WLAN und Heimnetz“ (Mission 3, design.md D10). Spielunabhängig. */
export const wlanHeimnetz: EncyclopediaArticle = {
  id: 'wlan-heimnetz',
  title: 'WLAN und Heimnetz',
  block: 'netz',
  keywords: ['WLAN', 'Heimnetz', 'Gastnetz', 'Gäste-WLAN', 'Gerätename', 'SSID', 'WPA'],
  core: 'Im WLAN können sich die Geräte meist gegenseitig sehen, deshalb trennt ein Gastnetz Besuch und eigene Geräte.',
  short:
    'Ein WLAN verbindet Geräte per Funk mit dem Router. Alle Geräte im selben WLAN bilden ein gemeinsames Netz. Sie können sich gegenseitig sehen und miteinander sprechen.\n\nDas ist praktisch, zum Beispiel für Drucker oder Lautsprecher. Es bedeutet aber auch: Jedes Gerät im Netz sieht die Namen der anderen. Heißt ein Handy wie seine Besitzerin, wissen alle im WLAN, wer gerade da ist.\n\nViele Router bieten deshalb ein Gastnetz an. Gäste kommen damit ins Internet, sehen aber die eigenen Geräte nicht.\n\nAuch der Name eines WLANs ist für alle in der Nähe sichtbar. Er sollte deshalb nichts Persönliches verraten.',
  deep:
    'Ein WLAN wird mit einem Passwort geschützt und verschlüsselt, heute meist mit WPA2 oder WPA3. Ohne Verschlüsselung könnte jede Person in Funkreichweite mitlesen.\n\nIn Cafés, Zügen oder Hotels teilt man das Netz mit vielen Fremden. Dort ist es klug, nur verschlüsselte Webseiten zu nutzen und die Freigaben des eigenen Geräts abzuschalten.\n\nFremde Netze und Geräte anderer Leute untersucht man nicht, auch nicht aus Neugier. Das ist ohne Erlaubnis tabu.',
  realLife: [
    'Schau in den Einstellungen nach, wie dein Gerät heißt. Steht dort dein voller Name, ändere ihn mit einer erwachsenen Person.',
    'Verbinde dich nicht mit fremden offenen WLANs, nur weil sie kein Passwort haben.',
    'Gibt es zu Hause ein Gastnetz? Frag die Person, die sich um euren Router kümmert.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Internet',
      label: 'Internet',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Wireless_Local_Area_Network',
      label: 'Wireless Local Area Network',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  terms: [
    {
      id: 'router-verwaltung',
      title: 'Router-Verwaltung',
      keywords: ['Router', 'Router-Einstellungen', 'Geräteliste', 'Verwaltungsseite'],
      text: 'Jeder Router hat eine Verwaltungsseite, die man im Browser öffnet. Dort stehen die Einstellungen: der Name des WLANs, das WLAN-Passwort, ein Gastnetz für Besuch und der DNS-Server. Außerdem zeigt die Seite eine Liste aller Geräte, die gerade verbunden sind. Geschützt ist sie mit einem eigenen Passwort. Ändern darf dort nur, wer sich um das Netz kümmert, zu Hause meist eine erwachsene Person. Fachleute öffnen nur eigene Router oder solche, für die sie einen Auftrag haben. Sich in einen fremden Router einzuloggen ist verboten, auch mit einem erratenen Passwort (§ 202a StGB).',
    },
  ],
};
