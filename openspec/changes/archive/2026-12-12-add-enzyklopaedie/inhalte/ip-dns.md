# IP-Adresse und DNS

- **id:** `ip-dns` · **Themenblock:** Netzwerke & Internet · **Handbuch:** –
- **Stichwörter:** IP-Adresse, DNS, Domain, Internetadresse, Namensauflösung, IPv4, IPv6, URL

## Kernsatz
Die IP-Adresse ist die Hausnummer eines Geräts im Netz, und DNS ist das Telefonbuch, das Namen in Nummern übersetzt.

## Kurz (Stil user)
Damit ein Datenpaket ankommt, braucht es eine Adresse. Im Internet ist das die IP-Adresse. Sie besteht aus Zahlen, zum Beispiel `192.0.2.17`. Jedes Gerät, das mit dem Internet spricht, hat eine solche Adresse. Zahlen kann sich aber kaum jemand merken. Darum gibt es Namen wie `klexikon.zum.de`. Diese Namen heißen Domains. Wenn du eine Domain in den Browser tippst, fragt dein Gerät zuerst beim DNS nach. DNS ist wie ein riesiges Telefonbuch für das Internet. Es antwortet mit der passenden IP-Adresse. Erst dann kann dein Browser die Seite abrufen. Das alles passiert in einem Bruchteil einer Sekunde. Du merkst davon nichts.

## Vertiefung (Stil admin/root)
Die klassische Form heißt IPv4: vier Zahlen von 0 bis 255, durch Punkte getrennt. Das ergibt etwa 4,3 Milliarden Adressen – zu wenige für alle Geräte der Welt. Deshalb gibt es IPv6 mit viel längeren Adressen aus Ziffern und Buchstaben.

Zu Hause teilen sich meist alle Geräte eine öffentliche IP-Adresse. Der Router vergibt intern private Adressen (oft beginnend mit `192.168.`) und reicht die Pakete richtig weiter. Die öffentliche Adresse verrät grob, über welchen Anbieter und ungefähr in welcher Region man online ist – aber nicht die Hausadresse. Die kennt nur der Anbieter, und der darf sie nur in engen, gesetzlich geregelten Fällen herausgeben.

DNS ist weltweit verteilt: Kein einzelner Server kennt alle Namen. Die Anfrage wandert von der Wurzel über die Endung (`.de`) bis zum zuständigen Server. Weil DNS so wichtig ist, versuchen Betrüger:innen, Namen nachzuahmen: `klexik0n` mit einer Null statt einem o sieht auf den ersten Blick gleich aus.

Die Beispieladresse oben stammt aus einem Bereich, der nur für Dokumentation reserviert ist – so wie die Domain des Spiels mit `.example` endet.

## Im echten Leben
- Lies Internetadressen genau – Buchstabe für Buchstabe. Vertauschte oder ähnliche Zeichen sind ein Warnzeichen.
- Wenn jemand im Chat droht, „deine IP zu kennen“: Das verrät nicht, wo du wohnst. Blockieren, melden und einer erwachsenen Person erzählen.
- Tippe wichtige Adressen (Bank, Schule) selbst ein, statt auf Links in Nachrichten zu klicken.

## Weiterlesen (geprüft am 2026-12-12)
- Klexikon: „Internet“ – https://klexikon.zum.de/wiki/Internet – für Kinder
- Wikipedia: „IP-Adresse“ – https://de.wikipedia.org/wiki/IP-Adresse – für Jugendliche
- Wikipedia: „Domain Name System“ – https://de.wikipedia.org/wiki/Domain_Name_System – für Jugendliche
