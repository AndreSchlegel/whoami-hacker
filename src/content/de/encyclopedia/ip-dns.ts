import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „IP-Adresse und DNS“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/ip-dns.md). */
export const ipDns: EncyclopediaArticle = {
  id: 'ip-dns',
  title: 'IP-Adresse und DNS',
  block: 'netz',
  keywords: ['IP-Adresse', 'DNS', 'Domain', 'Internetadresse', 'Namensauflösung', 'IPv4', 'IPv6', 'URL'],
  core:
    'Die IP-Adresse ist die Hausnummer eines Geräts im Netz, und DNS ist das Telefonbuch, das Namen in Nummern übersetzt.',
  short:
    'Damit ein Datenpaket ankommt, braucht es eine Adresse. Im Internet ist das die IP-Adresse. Sie besteht aus Zahlen, zum Beispiel 192.0.2.17. Jedes Gerät, das mit dem Internet spricht, hat eine solche Adresse. Zahlen kann sich aber kaum jemand merken. Darum gibt es Namen wie klexikon.zum.de. Diese Namen heißen Domains. Wenn du eine Domain in den Browser tippst, fragt dein Gerät zuerst beim DNS nach. DNS ist wie ein riesiges Telefonbuch für das Internet. Es antwortet mit der passenden IP-Adresse. Erst dann kann dein Browser die Seite abrufen. Das alles passiert in einem Bruchteil einer Sekunde. Du merkst davon nichts.',
  deep:
    'Die klassische Form heißt IPv4: vier Zahlen von 0 bis 255, durch Punkte getrennt. Das ergibt etwa 4,3 Milliarden Adressen – zu wenige für alle Geräte der Welt. Deshalb gibt es IPv6 mit viel längeren Adressen aus Ziffern und Buchstaben.\n\nZu Hause teilen sich meist alle Geräte eine öffentliche IP-Adresse. Der Router vergibt intern private Adressen (oft beginnend mit 192.168.) und reicht die Pakete richtig weiter. Die öffentliche Adresse verrät grob, über welchen Anbieter und ungefähr in welcher Region man online ist – aber nicht die Hausadresse. Die kennt nur der Anbieter, und der darf sie nur in engen, gesetzlich geregelten Fällen herausgeben.\n\nDNS ist weltweit verteilt: Kein einzelner Server kennt alle Namen. Die Anfrage wandert von der Wurzel über die Endung (.de) bis zum zuständigen Server. Weil DNS so wichtig ist, versuchen Betrüger:innen, Namen nachzuahmen: klexik0n mit einer Null statt einem o sieht auf den ersten Blick gleich aus.\n\nAntwortet ein Gerät auf einen Ping, aber ein Name lässt sich nicht öffnen, liegt das Problem oft beim DNS.\n\nDie Beispieladresse oben stammt aus einem Bereich, der nur für Dokumentation reserviert ist – so wie die Domain des Spiels mit .example endet.',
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
    {
      // add-lexikon-verweise 4.5: am 2026-12-13 erreichbar (HTTP 200) geprüft; im Dev-Bericht zur Prüfung markiert.
      url: 'https://de.wikipedia.org/wiki/Ping_(Datenübertragung)',
      label: 'Ping (Datenübertragung)',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
  ],
  terms: [
    {
      id: 'ping',
      title: 'Ping',
      keywords: ['Ping', 'Echo', 'ICMP', 'erreichbar', 'Millisekunden'],
      text: 'Ping schickt ein kleines Echo-Paket (ICMP) an ein Gerät und wartet auf die Antwort. Kommt sie zurück, ist das Gerät erreichbar. Ping misst dabei die Zeit in Millisekunden, also Tausendstel Sekunden. Kleine Werte heißen: Die Verbindung ist schnell. Bleibt die Antwort aus, ist das Gerät nicht immer aus. Manche Geräte antworten absichtlich nicht, oder eine Firewall blockiert das Echo. Fachleute pingen nur eigene Geräte oder Geräte, für die sie einen Auftrag haben. Viele Pings auf einmal können ein Gerät stören. Das ist kein Spaß und kann strafbar sein.',
    },
    {
      id: 'traceroute',
      title: 'Traceroute',
      keywords: ['Traceroute', 'Stationen', 'Lebensdauer', 'Weg eines Pakets'],
      text: 'Ein Paket reist selten direkt ans Ziel. Es springt von Router zu Router, wie ein Brief über mehrere Postämter. Traceroute zeigt diese Stationen der Reihe nach. Dazu schickt es Pakete los, die nur 1 Station weit kommen dürfen, dann 2, dann 3. Jeder Router zieht von dieser Zahl eins ab. Ist sie null, wirft er das Paket weg und meldet sich zurück. So erfährt man Station für Station, wer auf dem Weg liegt und wie lange jede Etappe dauert. Fachleute finden damit heraus, wo eine Verbindung hängt.',
    },
    {
      id: 'nslookup',
      title: 'Namen nachschlagen',
      keywords: ['nslookup', 'Namen nachschlagen', 'DNS-Anfrage', 'DNS-Server'],
      text: 'Bevor dein Gerät eine Seite wie beispiel.example öffnen kann, braucht es ihre IP-Adresse. Also fragt es einen DNS-Server: „Welche Adresse gehört zu diesem Namen?“ Der Server antwortet zum Beispiel mit 203.0.113.10. Fachleute können diese Frage auch von Hand stellen. Das Werkzeug dafür heißt oft nslookup. So sieht man, ob der DNS-Server antwortet und ob die Antwort stimmt. Kommt keine Antwort, wirkt eine Seite „kaputt“, obwohl sie noch da ist. Dann hilft es, einen anderen DNS-Server zu fragen.',
    },
    {
      id: 'eigene-adresse',
      title: 'Eigene Adresse und Gateway',
      keywords: ['ipconfig', 'ifconfig', 'Gateway', 'eigene IP-Adresse', 'Standardgateway'],
      text: 'Jedes Gerät kann dir sagen, welche IP-Adresse es im Netz hat. Unter Windows heißt der Befehl dafür ipconfig, unter Linux und macOS ip oder ifconfig. Die Ausgabe nennt meist drei Dinge: die eigene Adresse, die Adressen des eigenen Netzes und das Gateway. Das Gateway ist der Router, also die Tür nach draußen. Alles, was nicht im eigenen Netz liegt, schickt das Gerät dorthin. Adressen, die mit 192.168. oder 10. beginnen, sind privat und gelten nur im eigenen Netz. Im Internet tauchen alle Geräte eines Hauses mit der öffentlichen Adresse des Routers auf.',
    },
  ],
};
