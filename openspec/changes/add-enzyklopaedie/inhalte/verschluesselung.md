# Verschlüsselung

- **id:** `verschluesselung` · **Themenblock:** Passwörter & Kryptografie · **Handbuch:** –
- **Stichwörter:** Verschlüsselung, Kryptografie, Geheimschrift, Caesar, Schlüssel, Ende-zu-Ende, HTTPS

## Kernsatz
Verschlüsselung macht eine Nachricht für alle unlesbar, außer für die, die den passenden Schlüssel haben.

## Kurz (Stil user)
Schon vor über 2.000 Jahren wollten Menschen geheime Botschaften schicken. Der römische Feldherr Caesar verschob dafür jeden Buchstaben um drei Stellen im Alphabet. Aus A wurde D, aus B wurde E. Wer die Regel kannte, konnte die Nachricht zurückübersetzen. Genau das ist Verschlüsselung. Eine Nachricht wird mit einem Schlüssel in Zeichensalat verwandelt. Nur mit dem passenden Schlüssel wird sie wieder lesbar. Heute macht das dein Gerät ständig für dich. Wenn du eine Webseite mit HTTPS öffnest, ist die Verbindung verschlüsselt. Viele Messenger verschlüsseln deine Nachrichten auch. Die Caesar-Methode ist heute übrigens leicht zu knacken. Moderne Verfahren nutzen Mathematik, die selbst Supercomputer nicht in vernünftiger Zeit lösen.

## Vertiefung (Stil admin/root)
Bei der Caesar-Verschlüsselung gibt es nur 25 mögliche Verschiebungen – man probiert sie einfach alle aus. Außerdem verrät die Häufigkeit der Buchstaben viel: Im Deutschen ist E der häufigste Buchstabe.

Moderne Verfahren arbeiten mit sehr langen Schlüsseln aus Bits. Man unterscheidet zwei Arten:
- **Symmetrisch:** Ver- und Entschlüsseln mit demselben Schlüssel. Sehr schnell, aber beide müssen den Schlüssel sicher austauschen.
- **Asymmetrisch:** Es gibt ein Schlüsselpaar. Den öffentlichen Schlüssel darf jede:r kennen und damit verschlüsseln. Entschlüsseln kann nur, wer den privaten Schlüssel hat.

Bei **Ende-zu-Ende-Verschlüsselung** können nur Absender:in und Empfänger:in die Nachricht lesen, nicht einmal der Anbieter des Messengers. Bei reiner **Transportverschlüsselung** (wie HTTPS) ist nur der Weg geschützt; der Server selbst kann die Daten lesen.

Verschlüsselung ist nicht dasselbe wie ein Hash: Verschlüsseltes lässt sich mit dem Schlüssel zurückholen, ein Hash ist eine Einbahnstraße.

## Im echten Leben
- Achte bei Webseiten, auf denen du dich anmeldest, auf `https://` in der Adresse.
- Verschlüsselung schützt den Weg, aber nicht vor Betrug: Auch Betrüger:innen können HTTPS benutzen.
- Probier die Caesar-Verschiebung mit Freund:innen auf Papier aus – Geheimschrift macht Spaß.

## Weiterlesen (geprüft am 2026-12-12)
- Klexikon: „Geheimschrift“ – https://klexikon.zum.de/wiki/Geheimschrift – für Kinder
- Wikipedia: „Caesar-Verschlüsselung“ – https://de.wikipedia.org/wiki/Caesar-Verschl%C3%BCsselung – für Jugendliche
- Wikipedia: „Ende-zu-Ende-Verschlüsselung“ – https://de.wikipedia.org/wiki/Ende-zu-Ende-Verschl%C3%BCsselung – für Jugendliche
- BSI: „Verschlüsselt kommunizieren“ – https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Onlinekommunikation/Verschluesselt-kommunizieren/verschluesselt-kommunizieren_node.html – für Erwachsene
