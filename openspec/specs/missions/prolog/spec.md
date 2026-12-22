# missions/prolog Specification

## Purpose

Legt den Ablauf des Prologs „Die Nachricht“ fest: vom ersten kleinen Hack am Smartphone über das Überprüfen von Nyx bis zur Aufnahme in NEON mit Kodex. Der Kontakt geht dabei von der Spieler:in aus, und Skepsis gegenüber Fremden im Netz ist von Anfang an Lerninhalt.

## Requirements

### Requirement: Startbildschirm
Das Spiel SHALL mit einem Startbildschirm beginnen, der „Neues Spiel“, „Weiterspielen“ (falls ein Spielstand existiert), „Mission wählen“, „Lexikon“, „Code laden“ und einen Link „Für Erwachsene“ anbietet. „Mission wählen“ führt zur Missionsauswahl nach `mission-select`; „Lexikon“ öffnet das Lexikon nach `encyclopedia`; es MUST ohne Spielstand nutzbar sein und darf keinen Spielstand anlegen oder verändern.

#### Scenario: Erster Aufruf
- **WHEN** jemand das Spiel zum ersten Mal öffnet
- **THEN** zeigt der Startbildschirm „Neues Spiel“, „Mission wählen“, „Lexikon“, „Code laden“ und „Für Erwachsene“, aber nicht „Weiterspielen“

#### Scenario: Lexikon ohne Spielstand
- **WHEN** jemand ohne Spielstand auf dem Startbildschirm „Lexikon“ wählt und danach „Zurück zum Start“
- **THEN** ist wieder der Startbildschirm zu sehen und es existiert weiterhin kein Spielstand

### Requirement: Kontakt geht von der Spieler:in aus
Der Prolog SHALL damit beginnen, dass die Spieler:in auf dem Smartphone die öffentliche NEON-Webseite mit einem offenen Rätsel findet. Nyx MUST erst schreiben, nachdem die Spieler:in das Rätsel gelöst und aktiv „Kontakt aufnehmen“ gewählt hat.

#### Scenario: Kein ungefragter Erstkontakt
- **WHEN** die Spieler:in den Prolog beginnt
- **THEN** erhält sie keine Nachricht von Nyx, bevor sie das NEON-Rätsel gelöst und Kontakt aufgenommen hat

### Requirement: Erster Hack: versteckter Text
Die NEON-Webseite SHALL ein Wort enthalten, das in Hintergrundfarbe versteckt ist und durch Markieren sichtbar wird. Die Lösung MUST auch über die Hinweisstufen erreichbar sein.

#### Scenario: Wort durch Markieren gefunden
- **WHEN** die Spieler:in den Text der Seite markiert, etwa mit Strg+A
- **THEN** wird das versteckte Wort `whoami` lesbar
- **AND** die Eingabe dieses Worts in das Antwortfeld löst das Rätsel

### Requirement: Hackername
Nach dem Rätsel SHALL die Spieler:in einen Hackernamen wählen. Das Spiel MUST darauf hinweisen, keinen echten Namen zu verwenden, und Zufallsvorschläge anbieten. Namen werden auf 3–16 Zeichen begrenzt. Im selben Schritt SHALL die Spieler:in Avatar und Farbe aus einer festen Auswahl wählen können; eine Vorauswahl ist gesetzt, sodass niemand wählen muss.

#### Scenario: Zufallsvorschlag
- **WHEN** die Spieler:in auf „Vorschlag“ klickt
- **THEN** füllt das Spiel einen zufälligen Hackernamen ein, der sich übernehmen oder ändern lässt

#### Scenario: Ohne Avatar-Wahl weiter
- **WHEN** die Spieler:in nur einen Namen eingibt und bestätigt
- **THEN** geht der Prolog weiter, und ihre Figur trägt die Initiale des Namens in der Standardfarbe

### Requirement: Nyx überprüfen
Nyx SHALL die Spieler:in in der ersten Nachricht auffordern, Nyx' Echtheit zu überprüfen. Dazu MUST die Spieler:in den Prüfcode in Nyx' Chatprofil mit dem auf der NEON-Teamseite veröffentlichten Code vergleichen. Danach MUST Nyx sagen, dass ein falscher Code einen Fake entlarvt, ein richtiger aber noch nichts beweist, weil jede:r einen öffentlichen Code abschreiben kann.

#### Scenario: Verifikation gelingt
- **WHEN** die Spieler:in bestätigt, dass der Code im Chatprofil mit dem auf der Teamseite übereinstimmt
- **THEN** bestätigt Nyx und lobt, dass sie nachgeprüft hat, statt blind zu vertrauen

### Requirement: Fake-Account erkennen
Während der Verifikation SHALL ein zweiter Kontakt, der sich als „echter Nyx“ ausgibt, nach echtem Namen und Schule fragen und Druck machen. Die Spieler:in MUST zwischen Antworten und Blockieren wählen können. Keine Wahl führt zu einem Game Over.

#### Scenario: Fake blockiert
- **WHEN** die Spieler:in den falschen Kontakt blockiert und meldet
- **THEN** erklärt Nyx kurz, woran man den Fake erkennen konnte (falscher Prüfcode, Frage nach privaten Daten, Zeitdruck)

#### Scenario: Auf den Fake hereingefallen
- **WHEN** die Spieler:in dem falschen Kontakt antworten will
- **THEN** sendet das Spiel keine Daten, sondern Nyx greift ein, erklärt freundlich die Warnzeichen und die Spieler:in blockiert den Kontakt anschließend

### Requirement: Hinweis außerhalb der Geschichte
Nach dem Fake-Account SHALL das Spiel einen klar als „Im echten Leben“ gekennzeichneten Hinweis zeigen: Bei Kontakt durch Unbekannte keine privaten Daten schicken und mit einer vertrauten erwachsenen Person sprechen.

#### Scenario: Hinweis erscheint
- **WHEN** die Fake-Szene abgeschlossen ist
- **THEN** wird der Hinweis „Im echten Leben“ angezeigt und muss aktiv geschlossen werden

### Requirement: Kodex annehmen
Nyx SHALL den Kodex von NEON vorstellen, beginnend mit „Wir hacken nur mit Erlaubnis.“ Die Spieler:in MUST ihn aktiv annehmen, um aufgenommen zu werden. Danach wechselt das Spiel zum Desktop.

#### Scenario: Aufnahme
- **WHEN** die Spieler:in den Kodex annimmt
- **THEN** erhält sie den Rang Signal, der Kodex erscheint im Handbuch und das Spiel wechselt zum Hacker-Laptop
