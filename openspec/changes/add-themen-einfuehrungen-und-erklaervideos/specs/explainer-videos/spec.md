## ADDED Requirements

### Requirement: Videos aus Szenen
Ein Erklärvideo SHALL aus Szenen bestehen, jede mit Untertitel, Dauer und einer Bildbeschreibung aus genau einer von vier Bildarten: Terminal, Ordnerbaum, Datenpakete und Caesar-Scheibe. Ein Video MUST insgesamt 30 bis 90 Sekunden dauern. Eine Szene MUST mindestens 1,5 Sekunden plus 0,6 Sekunden je Wort ihres Untertitels und höchstens 15 Sekunden dauern. Ein Untertitel MUST höchstens 25 Wörter haben und MUST NOT Lexikon-Verweise enthalten.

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

### Requirement: Vier Videos mit eigenen Beispielen
Es SHALL Videos zu „Terminal“, „Dateien und Ordner“, „Netzwerk“ und „Verschlüsselung“ geben, jedes am passenden Handbuch-Eintrag und mit eigenen Beispieldaten. Das Video „Terminal“ MUST nur Befehle aus Mission 1 zeigen.

#### Scenario: Video Terminal
- **WHEN** das Video „Terminal“ abläuft
- **THEN** tippt es `whoami` und `help whoami`, ergänzt einen Befehl mit Tab, holt mit Pfeil hoch einen Befehl zurück und zeigt die freundliche Meldung bei einem Tippfehler

### Requirement: Videos ohne Spoiler
Das Video „Dateien und Ordner“ MUST NOT versteckte Einträge, `-a` oder Ordner des ag-pc zeigen. Das Video „Netzwerk“ MUST Adressen aus reservierten Bereichen nutzen und MUST NOT Adressen, Ports oder Einstellungen aus Mission 3 zeigen. Das Video „Verschlüsselung“ MUST NOT Verschiebungen, Texte oder Schlüssel aus Mission 4 zeigen.

#### Scenario: Video Dateien und Ordner
- **WHEN** der Inhaltstest die Szenen des Videos „Dateien und Ordner“ durchsucht
- **THEN** findet er weder `-a` noch einen Namen mit Punkt am Anfang noch einen Pfad des ag-pc

#### Scenario: Video Verschlüsselung
- **WHEN** der Inhaltstest die Szenen des Videos „Verschlüsselung“ mit den Konstanten der Übergabe vergleicht
- **THEN** kommt keine Verschiebung, kein Text und kein Schlüssel aus Mission 4 vor
