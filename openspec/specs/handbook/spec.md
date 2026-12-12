# handbook Specification

## Purpose

Sammelt das im Spiel Gelernte als Hacker-Handbuch zum Nachschlagen. Kurze Kerntexte, optionale Vertiefung und Freischalten durch Spielen sorgen dafür, dass es als Werkzeug genutzt wird und nicht als Pflichtlektüre.

## Requirements

### Requirement: Einträge durch Spielen freischalten
Handbuch-Einträge SHALL durch Story-Ereignisse freigeschaltet werden. Ein neuer Eintrag MUST mit einer kurzen Meldung angekündigt werden.

#### Scenario: Eintrag nach dem ersten Hack
- **WHEN** die Spieler:in in Mission 1 erfolgreich in das Testkonto einloggt
- **THEN** wird der Eintrag „Passwörter“ freigeschaltet und eine Meldung „Neu im Handbuch“ erscheint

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
