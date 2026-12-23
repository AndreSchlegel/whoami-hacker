import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Netzwerk und Internet“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/netzwerk-internet.md). */
export const netzwerkInternet: EncyclopediaArticle = {
  id: 'netzwerk-internet',
  title: 'Netzwerk und Internet',
  block: 'netz',
  keywords: ['Netzwerk', 'Internet', 'WLAN', 'Router', 'Browser', 'Server', 'Datenpaket', 'World Wide Web'],
  core: 'Das Internet ist ein riesiges Netz aus Netzen, in dem Daten in kleinen Paketen von Rechner zu Rechner reisen.',
  picture: 'netz',
  short:
    'Wenn zwei oder mehr Geräte miteinander verbunden sind, bilden sie ein Netzwerk. Bei dir zu Hause ist das oft das WLAN. Laptop, Handy und Spielkonsole hängen alle am selben Router.\n\nDer Router ist wie ein Postamt. Er weiß, welche Daten zu welchem Gerät gehören.\n\nAußerdem verbindet er dein Heimnetz mit dem Internet. Das Internet ist ein Netz aus Millionen solcher Netze auf der ganzen Welt.\n\nDaten reisen darin nicht am Stück. Sie werden in kleine Pakete zerlegt. Jedes Paket findet seinen eigenen Weg und wird am Ziel wieder zusammengesetzt.\n\nWenn du eine Webseite aufrufst, fragt dein Browser einen Server. Der Server schickt die Seite in Paketen zurück.',
  deep:
    'Internet und World Wide Web sind nicht dasselbe. Das Internet ist die Leitung, das Web ist nur ein Dienst darauf – so wie E-Mail, Videotelefonie oder Online-Spiele. Damit alle Geräte sich verstehen, gibt es gemeinsame Regeln, sogenannte Protokolle. Das wichtigste heißt TCP/IP: IP sorgt dafür, dass jedes Paket eine Absender- und eine Zieladresse hat. TCP prüft, ob alle Pakete angekommen sind, und fordert fehlende neu an.\n\nWebseiten werden über HTTP übertragen. Das „S“ in HTTPS steht für „sicher“: Die Verbindung ist verschlüsselt, sodass niemand unterwegs mitlesen oder etwas verändern kann. Ein Schloss-Symbol bedeutet aber nur, dass die Verbindung verschlüsselt ist – nicht, dass die Seite selbst ehrlich ist.\n\nAuf dem Weg vom Server zu dir springen Pakete über viele Router. Die Strecken bestehen aus Glasfaser, Kupferkabeln, Funk und sogar Seekabeln am Meeresgrund.',
  realLife: [
    'Nutze in öffentlichen WLANs (Café, Bahnhof) keine wichtigen Konten oder nur mit HTTPS.',
    'Achte auf die Adresse in der Adresszeile, nicht nur auf das Schloss.',
    'Das WLAN-Passwort zu Hause gehört nicht in Chats oder an Fremde.',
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
      url: 'https://www.internet-abc.de/kinder/lexikon/b/browser/',
      label: 'Browser – einfach erklärt',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Rechnernetz',
      label: 'Rechnernetz',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Router',
      label: 'Router',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
};
