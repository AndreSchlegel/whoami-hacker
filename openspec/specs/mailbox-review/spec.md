# mailbox-review Specification

## Purpose

Erlaubt es, im Auftrag ein fremdes Postfach zu prüfen: Absender und Linkziele als Text ansehen und verdächtige Mails als Phishing markieren. Links und Anhänge bleiben zu, und nichts verlässt das Spiel.

## Requirements

### Requirement: Zweites Postfach nur im Auftrag
Ein fremdes Postfach SHALL erst erscheinen, wenn die Story es im Auftrag freischaltet, und zwar als eigene App auf dem fremden Rechner im Fenster „Fernwartung“. Die eigene Mail-App MUST nur eigene Post zeigen. Ohne Sitzung auf diesem Rechner MUST das fremde Postfach nicht erreichbar sein.

#### Scenario: Postfach der Kiste erscheint
- **WHEN** Mission 4 den Postfach-Beat erreicht
- **THEN** steht im Fenster „Fernwartung – kiste-pc“ die App „Postfach der Kiste“ und leuchtet, und die eigene Mail-App bleibt unverändert

#### Scenario: Verbindung getrennt
- **WHEN** die Spieler:in sich vom kiste-pc abmeldet
- **THEN** ist das Postfach der Kiste zu, bis sie wieder angemeldet ist

#### Scenario: Vor dem Auftrag
- **WHEN** die Spieler:in vor diesem Beat die Mail-App öffnet
- **THEN** gibt es nur das eigene Postfach, ohne Platzhalter

### Requirement: Absender vollständig lesbar
Jede Mail im fremden Postfach SHALL neben dem Absendernamen die vollständige Absenderadresse als Text zeigen. Alle Adressen MUST auf `.example` oder `.test` enden.

#### Scenario: Doppelgänger-Adresse
- **WHEN** die Spieler:in eine Mail mit dem Namen „Herr Okafor“ öffnet
- **THEN** steht darunter die volle Adresse, und eine fremde Domain ist ohne Hover sichtbar

### Requirement: Linkziel zeigen statt öffnen
Links in Mails des fremden Postfachs SHALL einen Knopf „Linkziel zeigen“ haben, der das echte Ziel als Text einblendet. Ein Klick auf den Link MUST NOT etwas öffnen oder laden. Er MUST mit dem Auftrag erklärt werden und MUST NOT als Fehlversuch zählen.

#### Scenario: Linktext und Ziel weichen ab
- **WHEN** die Spieler:in in der Speicher-Mail „Linkziel zeigen“ wählt
- **THEN** steht unter dem Linktext `netzwelle.example/login` das Ziel `netzwelle-login.test/kiste`

#### Scenario: Link geklickt
- **WHEN** die Spieler:in den Link selbst anklickt
- **THEN** wird keine Seite geöffnet und keine Anfrage gestellt, und das Spiel verweist auf „Linkziel zeigen“

### Requirement: Anhänge bleiben zu
Anhänge SHALL nur als Name angezeigt werden. „Öffnen“ MUST mit dem Auftrag erklärt werden, ohne etwas zu öffnen, und MUST NOT als Fehlversuch zählen.

#### Scenario: Anhang öffnen
- **WHEN** die Spieler:in den Anhang `webseite-backup-neu.kiste` öffnen will
- **THEN** erklärt das Spiel, dass Anhänge verdächtiger Mails nicht geöffnet werden, und es ändert sich nichts

### Requirement: Als Phishing markieren
Jede Mail im fremden Postfach SHALL sich als Phishing markieren lassen. „Als Phishing markieren“ MUST zuerst nach dem Grund fragen, mit vier Umschaltern samt Symbol: Absender, Linkziel, Druck, Frage nach Daten. Ein zutreffendes starkes Zeichen (alle außer Druck) genügt. Eine Phishing-Mail MUST danach den Status „als Phishing markiert“ als Text tragen. Ist nur Druck gewählt, passt kein Zeichen oder fehlt die Wahl, MUST ein freundlicher Satz weiterhelfen, ohne Markierung und ohne Fehlversuch. Die gewählten Gründe MUST NOT gespeichert werden. Eine echte Mail MUST NOT markiert werden. Stattdessen erklärt ein Satz, warum sie echt ist, und das zählt als Fehlversuch für das Hilfe-Angebot.

#### Scenario: Ein starkes Zeichen genügt
- **WHEN** die Spieler:in in der Speicher-Mail „Absender“ wählt und mit „Als Phishing markieren“ bestätigt
- **THEN** ist die Mail als Phishing markiert

#### Scenario: Nur Druck gewählt
- **WHEN** die Spieler:in in der Gewinn-Mail nur „Druck“ wählt und bestätigt
- **THEN** steht dort, dass Druck allein noch nichts beweist und ein zweites Zeichen fehlt
- **AND** die Mail bleibt unmarkiert, und es zählt kein Fehlversuch

#### Scenario: Markierung bleibt
- **WHEN** die Spieler:in eine Phishing-Mail markiert und die Seite neu lädt
- **THEN** trägt die Mail weiterhin den Status „als Phishing markiert“

### Requirement: Fundstellen nach dem Markieren
Jede Phishing-Mail SHALL mindestens ein starkes Warnzeichen haben. Eine markierte Mail MUST alle zutreffenden Warnzeichen an ihrer Fundstelle zeigen, mit Rahmen und Nummer, und darunter dieselben Nummern mit Namen als Text. Beim Linkziel MUST neben dem Linktext auch das Ziel stehen. Das gilt auch für Mails, die ein älterer Spielstand schon als markiert enthält.

#### Scenario: Alle Zeichen sichtbar
- **WHEN** die Spieler:in die Speicher-Mail mit einem richtigen Zeichen markiert hat
- **THEN** sind Absenderadresse, Linktext und Linkziel, Drucksatz und Aufforderung zum Anmelden nummeriert gerahmt
- **AND** die Liste darunter nennt Absender, Linkziel, Druck und Daten

#### Scenario: Älterer Spielstand
- **WHEN** ein Spielstand geladen wird, in dem die Mail schon markiert ist
- **THEN** zeigt sie die Fundstellen ohne erneute Frage nach dem Grund

### Requirement: Keine Wirkung nach außen
Das fremde Postfach SHALL weder Antworten noch Weiterleiten, Löschen oder Senden anbieten. Es MUST NOT Netzwerkanfragen stellen.

#### Scenario: Nur lesen und markieren
- **WHEN** die Spieler:in eine Mail im Postfach der Kiste öffnet
- **THEN** gibt es keine Knöpfe zum Antworten, Weiterleiten oder Löschen

### Requirement: Bedienung mit Tastatur und Screenreader
Liste, Detailansicht und alle Aktionen SHALL per Tastatur erreichbar sein. Escape in der Detailansicht MUST den Fokus an den Listeneintrag zurückgeben. Der Markier-Knopf MUST seinen Zustand mit `aria-pressed` melden, und Ergebnisse gehen als ein kurzer Satz in eine höfliche Live-Region. Diese Meldung MUST zugleich sichtbar direkt bei den Knöpfen stehen, ohne dass man scrollen muss, und beim Wechsel der Mail verschwinden.

#### Scenario: Markieren nur mit Tastatur
- **WHEN** die Spieler:in nur mit Tastatur eine Mail öffnet, das Linkziel zeigt, einen Grund wählt und sie markiert
- **THEN** sagt die Live-Region „Als Phishing markiert.“, und der Fokus bleibt auf dem Markier-Knopf

#### Scenario: Echte Mail markiert
- **WHEN** die Spieler:in eine echte Mail mit einem beliebigen Grund als Phishing markieren will
- **THEN** steht der Satz, warum die Mail echt ist, sichtbar über dem Markier-Knopf
- **AND** nach dem Öffnen einer anderen Mail ist er weg
