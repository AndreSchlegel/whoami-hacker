## ADDED Requirements

### Requirement: Videos aus Szenen
Ein Erklärvideo SHALL aus Szenen bestehen, jede mit Untertitel, Dauer und einer Bildbeschreibung aus genau einer von sieben Bildarten: Terminal, Text-Tafel, Ordnerbaum, Post-Netz mit Datenpaketen, Telefonbuch, Haus mit nummerierten Türen und Caesar-Scheibe.

#### Scenario: Bildart je Szene
- **WHEN** der Inhaltstest alle Szenen auswertet
- **THEN** hat jede Szene einen Untertitel, eine Dauer und genau eine der sieben Bildarten

### Requirement: Dauer und Lesezeit
Ein Video MUST insgesamt 30 bis 90 Sekunden dauern. Eine Szene MUST mindestens 1,5 Sekunden plus 0,6 Sekunden je Wort ihres Untertitels und höchstens 15 Sekunden dauern. Ein Untertitel MUST höchstens 25 Wörter haben und MUST NOT Lexikon-Verweise enthalten.

#### Scenario: Dauer geprüft
- **WHEN** der Inhaltstest alle Videos auswertet
- **THEN** liegt jede Gesamtdauer zwischen 30 und 90 Sekunden, und jede Szene lässt genug Zeit zum Lesen ihres Untertitels

### Requirement: Nie von selbst starten
Der Player SHALL beim Öffnen das Standbild der ersten Szene und den Knopf „Abspielen“ zeigen. Er MUST NOT von selbst starten, auch nicht nach einem Sprung aus einer Einführungskarte. Am Ende MUST er auf dem letzten Bild anhalten und MUST NOT ein weiteres Video vorschlagen oder starten.

#### Scenario: Öffnen
- **WHEN** die Spieler:in im Eintrag „Terminal“ „Video ansehen“ wählt
- **THEN** erscheint der Player mit dem ersten Bild, dem Untertitel der ersten Szene und „Abspielen“, und nichts bewegt sich

#### Scenario: Ende
- **WHEN** das Video „Terminal“ zu Ende gelaufen ist
- **THEN** steht das letzte Bild still, und es gibt keinen Countdown und keinen Vorschlag für ein nächstes Video

### Requirement: Bedienung
Der Player SHALL Knöpfe für Abspielen bzw. Pause, Szene zurück, Szene vor und Wiederholen haben und „Szene n von m“ sowie die abgelaufene und die gesamte Zeit anzeigen. Alle Knöpfe MUST echte Schaltflächen sein und per Tastatur in fester Reihenfolge erreichbar. Der Player MUST NOT globale Tastenkürzel belegen.

#### Scenario: Szene vor
- **WHEN** die Spieler:in während Szene 2 „Weiter“ wählt
- **THEN** springt der Player an den Anfang von Szene 3, Bild und Untertitel passen zusammen, und der Abspielzustand bleibt erhalten

#### Scenario: Wiederholen
- **WHEN** die Spieler:in am Ende „Wiederholen“ wählt
- **THEN** steht der Player wieder am Anfang von Szene 1 und läuft los

### Requirement: Pause jederzeit
Der Player SHALL jederzeit pausierbar sein, und eine Pause MUST Bild, Untertitel und Zeit gleichzeitig anhalten. Er MUST automatisch pausieren, wenn das Handbuch-Fenster minimiert oder geschlossen wird, ein anderer Eintrag gewählt wird oder der Browser-Tab verborgen ist. Fortgesetzt wird er nur durch die Spieler:in.

#### Scenario: Pause
- **WHEN** die Spieler:in in Szene 3 nach 2 Sekunden „Pause“ wählt und 10 Sekunden wartet
- **THEN** steht der Player weiter bei Szene 3 nach 2 Sekunden

#### Scenario: Tab verborgen
- **WHEN** das Video läuft und die Spieler:in in einen anderen Browser-Tab wechselt und zurückkommt
- **THEN** ist das Video pausiert und läuft erst nach „Abspielen“ weiter

### Requirement: Untertitel unter dem Bild
Untertitel SHALL immer als Text unter dem Bild stehen, nie darüber gelegt, in der eingestellten Schriftgröße und mit Kontrast nach WCAG AA. Sie MUST alles beschreiben, was zum Verständnis nötig ist, damit die bewegte Bühne für Screenreader ausgeblendet sein kann.

#### Scenario: Bild ausgeblendet
- **WHEN** ein Screenreader den Player liest
- **THEN** ist die Bühne ausgeblendet, und Untertitel, Szenenanzeige und Knöpfe sind lesbar

### Requirement: Abschrift und Ansage
Unter dem Player SHALL ein aufklappbarer Bereich „Alles als Text“ alle Untertitel des Videos der Reihe nach zeigen. Beim Blättern mit Zurück und Weiter MUST der neue Untertitel angesagt werden, beim Abspielen MUST NOT jeder Untertitel automatisch angesagt werden.

#### Scenario: Abschrift
- **WHEN** die Spieler:in „Alles als Text“ öffnet
- **THEN** stehen alle Untertitel des Videos als Liste da, ohne dass das Video laufen muss

#### Scenario: Ansage beim Blättern
- **WHEN** die Spieler:in mit „Weiter“ zur nächsten Szene springt
- **THEN** sagt ein Screenreader den neuen Untertitel an

### Requirement: Bildfolge bei reduzierter Bewegung
Ist „Bewegung reduzieren“ im Betriebssystem aktiv oder sind Effekte in den Einstellungen aus, SHALL der Player statt einer Animation eine Bildfolge zeigen: je Szene das Endbild mit Untertitel, bedient mit „Zurück“ und „Weiter“, ohne Taktgeber und ohne „Abspielen“. Ein kurzer Hinweis MUST sagen, warum es eine Bildfolge ist.

#### Scenario: Effekte aus
- **WHEN** die Spieler:in mit abgeschalteten Effekten „Video ansehen“ wählt
- **THEN** zeigt der Player Szene 1 als Standbild mit Untertitel, „Weiter“ und dem Hinweis auf die Bildfolge, und nichts bewegt sich

#### Scenario: Weiterblättern
- **WHEN** die Spieler:in in der Bildfolge „Weiter“ wählt
- **THEN** erscheinen das Endbild und der Untertitel von Szene 2

### Requirement: Keine Blitze
Animationen in Videos MUST NOT mehr als drei Helligkeitswechsel pro Sekunde enthalten und MUST NOT große Flächen aufblitzen lassen. Ein blinkender Cursor MUST höchstens einmal pro Sekunde blinken, Leuchteffekte MUST ruhig bleiben. Bei `forced-colors` MUST die Bühne Systemfarben nutzen und auf Leuchteffekte verzichten.

#### Scenario: Cursor
- **WHEN** im Video „Terminal“ der Cursor blinkt
- **THEN** wechselt er höchstens einmal pro Sekunde zwischen sichtbar und unsichtbar

### Requirement: Nur eigene Mittel
Videos SHALL ausschließlich mit SVG und CSS aus dem eigenen Bündel gezeichnet werden. Der Player MUST ohne neue Abhängigkeit, ohne Canvas, ohne Video- oder Audiodatei und ohne externe Quelle auskommen. Die Content-Security-Policy MUST unverändert bleiben, und das gebaute Spiel MUST NOT `<style>`-Elemente oder `style`-Attribute im statischen Markup für Videos enthalten.

#### Scenario: Build
- **WHEN** das Spiel gebaut und im Browser ein Video abgespielt wird
- **THEN** meldet die Konsole keine CSP-Verletzung, und es gibt keine Netzwerkanfrage

### Requirement: Keine Suchtmechanik und kein Speichern
Videos SHALL ein freiwilliges Angebot im Handbuch sein. Es MUST NOT gespeichert oder angezeigt werden, welche Videos gesehen wurden, und es MUST NOT Belohnungen, Zähler, Serien oder Fortschrittsbalken über mehrere Videos geben. Kein Rätsel und kein Beat MUST ein Video voraussetzen.

#### Scenario: Ohne Video durchspielen
- **WHEN** die Spieler:in Mission 1 bis 4 spielt, ohne ein Video zu öffnen
- **THEN** sind alle Missionen lösbar, und kein Text fordert dazu auf, ein Video anzusehen

### Requirement: Sechs Videos mit eigenen Beispielen
Es SHALL sechs Videos geben, jedes an seinem Handbuch-Eintrag und mit eigenen Beispieldaten: „Terminal: Mit dem Computer in Befehlen sprechen“ (Terminal), „Wie Dateien und Ordner aufgebaut sind“ (Dateien & Pfade), „Wie das Internet Nachrichten zustellt“ (IP-Adressen und Router), „DNS: Das Telefonbuch des Internets“ (DNS), „Ports: Die Türen eines Geräts“ (Ports) und „Geheimschrift und Schlüssel“ (Caesar). Das Video „Terminal“ MUST nur Befehle aus Mission 1 zeigen.

#### Scenario: Video Terminal
- **WHEN** das Video „Terminal“ abläuft
- **THEN** tippt es `whoami` und `help whoami`, ergänzt einen Befehl mit Tab, holt mit Pfeil hoch einen Befehl zurück und zeigt bei einem unbekannten Befehl die freundliche Meldung „Meintest du …?“

#### Scenario: DNS und Ports getrennt
- **WHEN** der Inhaltstest die Videos zu DNS und zu Ports liest
- **THEN** hat jedes seine eigene Szene „Wo der Vergleich hinkt“

### Requirement: Spoiler im Dateien-Video
Das Video „Wie Dateien und Ordner aufgebaut sind“ MUST NOT versteckte Einträge, `-a`, Wörter mit „versteck“, „unsichtbar“ oder „nicht angezeigt“ zeigen und MUST NOT die Ordnernamen „Fotos“, „Dokumente“ oder „privat“ verwenden.

#### Scenario: Video Dateien und Ordner
- **WHEN** der Inhaltstest die Szenen des Videos durchsucht
- **THEN** findet er weder `-a` noch einen Namen mit Punkt am Anfang noch „Fotos“, „Dokumente“ oder „privat“

### Requirement: Spoiler in Netz-Videos
Die Videos zu Internet, DNS und Ports MUST Adressen aus 198.51.100.0/24 oder 203.0.113.0/24 und Namen aus `.example` nutzen. Sie MUST NOT Adressen, Portnummern, Geräte, DNS-Server oder Einstellungen aus Mission 3 zeigen. Das DNS-Video MUST NOT einen falschen oder veränderten DNS-Eintrag zeigen.

#### Scenario: Ports-Video
- **WHEN** der Inhaltstest das Video „Ports“ mit den Geräten des Übungsnetzes vergleicht
- **THEN** kommt keine Portnummer eines Geräts aus Mission 3 vor

### Requirement: Spoiler im Geheimschrift-Video
Das Video „Geheimschrift und Schlüssel“ MUST NOT eine Verschiebung zeigen, die modulo 26 einer Verschiebung aus Mission 4 oder ihrer Umkehrung entspricht, und MUST NOT Texte, Schlüssel oder das Wort „Tresor“ aus Mission 4 zeigen.

#### Scenario: Video Geheimschrift
- **WHEN** der Inhaltstest die Szenen mit den Konstanten der Übergabe vergleicht
- **THEN** kommt keine der Verschiebungen 7, 11, 15 oder 19 vor, und weder der Schlüssel noch „Tresor“

### Requirement: Allgemeines Konzept mit durchgehender Metapher
Jedes Video SHALL ein allgemeines Informatik-Konzept erklären, nicht nur einen Spielbefehl, und dafür eine durchgehende, kindgerechte Metapher aus der Lebenswelt von 10- bis 16-Jährigen aus der gemeinsamen Bilderliste nutzen, etwa das Netz als Postsystem oder das Terminal als Bestellen an der Eisdiele. In den Konzept-Szenen MUST zu jedem Bild das Fachwort genannt werden.

#### Scenario: Internet-Video
- **WHEN** das Video „Wie das Internet Nachrichten zustellt“ abläuft
- **THEN** wandert eine nummerierte Postkarte von einer Hausnummer über ein Postamt zu einer anderen Hausnummer, und die Untertitel nennen dazu IP-Adresse, Router und Datenpaket

### Requirement: Wo der Vergleich hinkt
Jedes Video SHALL nach den Konzept-Szenen genau eine Szene „Wo der Vergleich hinkt“ enthalten, die in höchstens zwei Sätzen sagt, worin sich Bild und Wirklichkeit unterscheiden. Szenen mit Bezug zum Spiel (Befehl, App, Mission) MUST optional sein und MUST nach dieser Szene am Ende des Videos stehen.

#### Scenario: Reihenfolge geprüft
- **WHEN** der Inhaltstest die Rollen der Szenen eines Videos liest
- **THEN** stehen zuerst die Konzept-Szenen, dann genau eine Szene „Wo der Vergleich hinkt“, und Spiel-Szenen kommen höchstens danach

#### Scenario: Postkarte hinkt
- **WHEN** im Internet-Video die Szene „Wo der Vergleich hinkt“ erscheint
- **THEN** sagt sie sinngemäß, dass Datenpakete Millisekunden statt Tage brauchen und dass man Postkarten unterwegs lesen kann, weshalb es Verschlüsselung gibt

### Requirement: Ein Bild je Begriff
Ein Begriff SHALL im ganzen Spiel dasselbe Bild haben. Videos, Einführungskarten, Handbuch und Lexikon MUST die Bilder aus einer gemeinsamen Bilderliste verwenden und MUST NOT einen Begriff mit einem dort ausgeschlossenen Bild vergleichen. Der Router MUST überall als Postamt erscheinen und nicht als Tür, weil Türen für Ports stehen. Prüfsumme und Hash MUST nur das Bild Fingerabdruck haben. Die Bilderliste MUST auch die Seite für Eltern und Lehrkräfte einschließen.

#### Scenario: DNS
- **WHEN** der Inhaltstest alle Texte nach Vergleichen für DNS durchsucht
- **THEN** ist DNS überall das Telefonbuch, auch auf der Seite für Eltern und Lehrkräfte, und nirgends das Adressbuch

#### Scenario: Router
- **WHEN** der Inhaltstest Handbuch, Lexikon, Hinweise, Karten und Videos nach dem Router durchsucht
- **THEN** steht der Router nirgends im selben Satz wie das Bild „Tür“

### Requirement: Keine Spielfigur im Video
Videos MUST NOT Nyx oder eine andere Figur des Spiels zeigen oder sprechen lassen. Getippt wird von einem namenlosen Cursor.

#### Scenario: Terminal-Video
- **WHEN** das Video „Terminal“ eine Eingabe zeigt
- **THEN** erscheint nur ein Cursor im Prompt, ohne Avatar und ohne Namen einer Figur

### Requirement: Erlaubnis gehört in den Spielteil
Ein Satz zu Erlaubnis oder Recht SHALL in der Spiel-Szene am Ende stehen, nicht in der Szene „Wo der Vergleich hinkt“. Das Video „Ports“ MUST dort sagen, dass offen nicht eingeladen heißt.

#### Scenario: Ports-Video Ende
- **WHEN** das Video „Ports“ seine letzte Szene zeigt
- **THEN** sagt sie sinngemäß „Wie bei echten Türen: offen heißt nicht eingeladen“ und dass gescannt wird nur im Auftrag

### Requirement: Verschlüsselung ohne Geheimgruppe im Video
Das Video „Geheimschrift und Schlüssel“ SHALL Verschlüsselung als Postkarte in Geheimschrift zeigen, deren Text nur die Empfänger:in lesen kann und deren Schlüssel nur Absender:in und Empfänger:in kennen. Es MUST NOT Verschlüsselung als Geheimnis einer Gruppe darstellen, etwa „unter Freund:innen“, „nur die Eingeweihten“ oder ein Geheimbund.

#### Scenario: Wortwahl
- **WHEN** der Inhaltstest die Untertitel des Videos durchsucht
- **THEN** findet er keinen der Ausdrücke „Freund:innen“, „Eingeweihte“ oder „Geheimbund“
