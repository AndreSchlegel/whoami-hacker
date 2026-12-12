import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „IP-Adresse und DNS“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/ip-dns.md). */
export const ipDns: EncyclopediaArticle = {
  id: 'ip-dns',
  title: 'IP-Adresse und DNS',
  block: 'netz',
  keywords: ['IP-Adresse', 'DNS', 'Domain', 'Internetadresse', 'Namensauflösung', 'IPv4', 'IPv6', 'URL', 'ping', 'traceroute'],
  core:
    'Die IP-Adresse ist die Hausnummer eines Geräts im Netz, und DNS ist das Telefonbuch, das Namen in Nummern übersetzt.',
  short:
    'Damit ein Datenpaket ankommt, braucht es eine Adresse. Im Internet ist das die IP-Adresse. Sie besteht aus Zahlen, zum Beispiel 192.0.2.17. Jedes Gerät, das mit dem Internet spricht, hat eine solche Adresse. Zahlen kann sich aber kaum jemand merken. Darum gibt es Namen wie klexikon.zum.de. Diese Namen heißen Domains. Wenn du eine Domain in den Browser tippst, fragt dein Gerät zuerst beim DNS nach. DNS ist wie ein riesiges Telefonbuch für das Internet. Es antwortet mit der passenden IP-Adresse. Erst dann kann dein Browser die Seite abrufen. Das alles passiert in einem Bruchteil einer Sekunde. Du merkst davon nichts.',
  deep:
    'Die klassische Form heißt IPv4: vier Zahlen von 0 bis 255, durch Punkte getrennt. Das ergibt etwa 4,3 Milliarden Adressen – zu wenige für alle Geräte der Welt. Deshalb gibt es IPv6 mit viel längeren Adressen aus Ziffern und Buchstaben.\n\nZu Hause teilen sich meist alle Geräte eine öffentliche IP-Adresse. Der Router vergibt intern private Adressen (oft beginnend mit 192.168.) und reicht die Pakete richtig weiter. Die öffentliche Adresse verrät grob, über welchen Anbieter und ungefähr in welcher Region man online ist – aber nicht die Hausadresse. Die kennt nur der Anbieter, und der darf sie nur in engen, gesetzlich geregelten Fällen herausgeben.\n\nDNS ist weltweit verteilt: Kein einzelner Server kennt alle Namen. Die Anfrage wandert von der Wurzel über die Endung (.de) bis zum zuständigen Server. Weil DNS so wichtig ist, versuchen Betrüger:innen, Namen nachzuahmen: klexik0n mit einer Null statt einem o sieht auf den ersten Blick gleich aus.\n\nOb ein Gerät erreichbar ist, prüft man mit ping: Es schickt kleine Pakete und misst, wie schnell die Antwort kommt. traceroute zeigt zusätzlich jede Station auf dem Weg, also jeden Router, über den ein Paket reist. Antwortet ein Gerät auf ping, aber ein Name lässt sich nicht öffnen, liegt das Problem oft beim DNS.\n\nDie Beispieladresse oben stammt aus einem Bereich, der nur für Dokumentation reserviert ist – so wie die Domain des Spiels mit .example endet.',
  realLife: [
    'Lies Internetadressen genau – Buchstabe für Buchstabe. Vertauschte oder ähnliche Zeichen sind ein Warnzeichen.',
    'Wenn jemand im Chat droht, „deine IP zu kennen“: Das verrät nicht, wo du wohnst. Blockieren, melden und einer erwachsenen Person erzählen.',
    'Tippe wichtige Adressen (Bank, Schule) selbst ein, statt auf Links in Nachrichten zu klicken.',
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
      url: 'https://de.wikipedia.org/wiki/IP-Adresse',
      label: 'IP-Adresse',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Domain_Name_System',
      label: 'Domain Name System',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
};
