# handbook Specification

## Purpose

Sammelt das im Spiel Gelernte als Hacker-Handbuch zum Nachschlagen. Kurze Kerntexte, optionale Vertiefung und Freischalten durch Spielen sorgen dafür, dass es als Werkzeug genutzt wird und nicht als Pflichtlektüre.

## Requirements

### Requirement: Einträge durch Spielen freischalten
Handbuch-Einträge SHALL durch Story-Ereignisse freigeschaltet werden. Ein neuer Eintrag MUST mit einer kurzen Meldung angekündigt werden und in der Übersicht mit der Markierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight` erscheinen, bis er geöffnet wurde.

#### Scenario: Eintrag nach dem ersten Hack
- **WHEN** die Spieler:in in Mission 1 erfolgreich in das Testkonto einloggt
- **THEN** wird der Eintrag „Passwörter“ freigeschaltet und eine Meldung „Neu im Handbuch“ erscheint

#### Scenario: Neuer Eintrag in der Übersicht
- **WHEN** die Spieler:in nach dem Freischalten das Handbuch öffnet
- **THEN** trägt der Eintrag „Passwörter“ die Markierung „Neu“ und den Hervorhebungsrahmen
- **AND** nach dem Öffnen des Eintrags verschwinden beide

### Requirement: Kurz- und Langfassung
Jeder Eintrag SHALL einen Kernsatz und eine Kurzerklärung von höchstens fünf Sätzen haben, sowie eine aufklappbare Vertiefung. Im Spielstil root MUST die Vertiefung standardmäßig aufgeklappt sein.

#### Scenario: Vertiefung öffnen
- **WHEN** die Spieler:in im Stil admin bei einem Eintrag „Mehr“ wählt
- **THEN** wird die Vertiefung unter der Kurzerklärung angezeigt

### Requirement: Übersicht mit Fortschritt
Das Handbuch SHALL alle freigeschalteten Einträge auflisten und anzeigen, wie viele Einträge im bisherigen Spiel freischaltbar sind, ohne gesperrte Inhalte zu verraten.

#### Scenario: Teilweise freigeschaltet
- **WHEN** die Spieler:in zwei von vier Einträgen des Prototyps freigeschaltet hat
- **THEN** zeigt das Handbuch die zwei Einträge und den Hinweis „2 von 4 entdeckt“

### Requirement: Echtes Leben
Einträge mit Bezug zur eigenen Sicherheit SHALL einen klar gekennzeichneten Abschnitt „Im echten Leben“ mit konkreten, ungefährlichen Handlungstipps enthalten.

#### Scenario: Eintrag Passwörter
- **WHEN** die Spieler:in den Eintrag „Passwörter“ öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit Tipps zu Passphrasen und unterschiedlichen Passwörtern

### Requirement: Brücke zum Lexikon
Die Handbuch-App SHALL neben der Liste der freigeschalteten Einträge einen Reiter „Lexikon“ anbieten. Ein Handbuch-Eintrag mit passendem Lexikon-Artikel MUST einen Verweis „Mehr dazu im Lexikon“ zeigen, der den Artikel im selben Fenster öffnet. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Handbuch-Einträge beziehen.

#### Scenario: Vom Eintrag zum Artikel
- **WHEN** die Spieler:in im Handbuch den Eintrag „Passwörter“ liest und „Mehr dazu im Lexikon“ wählt
- **THEN** wechselt die App auf den Reiter „Lexikon“ und zeigt den Artikel „Passwörter und Passphrasen“

#### Scenario: Zählung bleibt
- **WHEN** die Spieler:in zwei von vier Handbuch-Einträgen freigeschaltet hat und das Lexikon 11 Artikel enthält
- **THEN** zeigt das Handbuch weiterhin „2 von 4 entdeckt“

### Requirement: Nachschlagen wird gebraucht
Ab Mission 2 SHALL jede Mission mindestens ein Rätsel enthalten, dessen Lösung eine Information aus einem zuvor freigeschalteten Handbuch-Eintrag nutzt. Die erste Hinweisstufe dieses Rätsels MUST auf den Eintrag verweisen.

#### Scenario: Prozess-Rätsel
- **WHEN** das Prozess-Rätsel in Mission 2 beginnt
- **THEN** ist der Eintrag „Prozesse“ freigeschaltet und erklärt die Spalten PID, CPU und Pfad
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Einträge zu Mission 2
Mission 2 SHALL die Einträge „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“ und „Gratis-Cheats als Falle“ freischalten. „Gratis-Cheats als Falle“ MUST einen Abschnitt „Im echten Leben“ enthalten, der rät, nichts dergleichen zu installieren und bei Verdacht eine erwachsene Person zu fragen.

#### Scenario: Eintrag Gratis-Cheats
- **WHEN** die Spieler:in den Eintrag „Gratis-Cheats als Falle“ öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, eine erwachsene Person zu fragen
