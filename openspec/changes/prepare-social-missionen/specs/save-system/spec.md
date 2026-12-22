# Spec Delta

## ADDED Requirements

### Requirement: Gemeinsamer Spielstand für die Missionen 5 bis 8
Der Spielstand der Version 12 SHALL zwei allgemeine Felder enthalten: markierte oder geordnete Kennungen je Aufgabe und ganzzahlige Einstellungen je Regler. Beide MUST nur Kennungen und Werte enthalten, die die Inhaltsdaten erlauben, und keine Eingaben. Ein unbekannter, doppelter oder unzulässiger Eintrag MUST zur Ablehnung führen, ohne den bestehenden Stand zu verändern.

#### Scenario: Neuladen mit Einstellungen
- **WHEN** die Spieler:in in einer Mission Regler gestellt und Karten geordnet hat und die Seite neu lädt
- **THEN** stehen Regler und Reihenfolge wie zuvor

#### Scenario: Manipulierter Eintrag
- **WHEN** ein Export-Code eine Kennung wie `__proto__`, eine doppelte Karte oder einen Reglerwert außerhalb der Grenzen enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

#### Scenario: Neue Mission ohne neue Version
- **WHEN** eine weitere Mission nur neue Aufgaben, Regler, Apps, Seiten oder Figuren mitbringt
- **THEN** bleibt die Version des Spielstands gleich, und ältere Stände der Version 12 laden mit Startwerten

### Requirement: Weiterspielen vom Ende von Mission 4
Ein Spielstand, der am Ende von Mission 4 steht, SHALL nach dem Update in Mission 5 weiterlaufen, mit offenem oder schon geschlossenem Abschluss-Overlay. Spielstände und Export-Codes der Versionen 1 bis 11 MUST migriert werden, ohne Fortschritt, Wahlen, Rang, Hinweise, Handbuch oder Gerätestand zu verlieren.

#### Scenario: Overlay noch offen
- **WHEN** ein Stand der Version 11 mit offenem Abschluss-Overlay von Mission 4 geladen wird
- **THEN** erscheint das Overlay, und Schließen führt zum Beginn von Mission 5

#### Scenario: Overlay schon geschlossen
- **WHEN** ein Stand der Version 11 geladen wird, in dem Mission 4 abgeschlossen ist
- **THEN** beginnt Mission 5 mit einer ungelesenen Mail, der Rang bleibt Neon

#### Scenario: Keine weitere Mission
- **WHEN** ein solcher Stand geladen wird und Mission 5 nicht im Spiel ist
- **THEN** bleibt er am Ende von Mission 4 stehen, ohne Fehler

### Requirement: Nichts Persönliches im Spielstand
Der Spielstand und der Export-Code MUST NOT enthalten, ob „Hilfe für dich“ geöffnet, eine heikle Mission begonnen und abgebrochen, gelesen oder übersprungen oder eine Frage zum Nachdenken bearbeitet wurde. Er enthält nur, dass der Auftrag bereitliegt oder abgeschlossen ist.

#### Scenario: Export nach Hilfe und Ausstieg
- **WHEN** die Spieler:in „Hilfe für dich“ öffnet, eine heikle Mission überspringt und einen Export-Code erzeugt
- **THEN** findet sich im dekodierten Code kein Hinweis darauf

## MODIFIED Requirements

### Requirement: Automatisch lokal speichern
Das Spiel SHALL den Spielstand nach jedem abgeschlossenen Story-Schritt automatisch im lokalen Speicher des Browsers sichern. In einer heiklen Mission MUST stattdessen der Stand am Tor nach `sensitive-missions` gesichert bleiben.

#### Scenario: Weiterspielen nach Neuladen
- **WHEN** eine Spieler:in die Seite mitten in Mission 1 schließt und später wieder öffnet
- **THEN** bietet das Startmenü „Weiterspielen“ an
- **AND** das Spiel setzt am zuletzt abgeschlossenen Story-Schritt mit allen gesammelten Hinweisen fort

### Requirement: Spielstand zurücksetzen
Das Spiel SHALL das Löschen des lokalen Spielstands nach einer Bestätigung ermöglichen. Dabei MUST auch die Sicherungskopie eines unlesbaren Stands und der Stand im Speicher des Tabs gelöscht werden.

#### Scenario: Neu anfangen
- **WHEN** eine Spieler:in „Spielstand löschen“ wählt und bestätigt
- **THEN** sind alle lokal gespeicherten Spieldaten entfernt und das Startmenü bietet nur „Neues Spiel“ und „Code laden“ an

#### Scenario: Keine Reste
- **WHEN** eine Spieler:in „Spielstand löschen“ bestätigt, während eine Sicherungskopie und eine laufende heikle Mission vorhanden sind
- **THEN** enthalten localStorage und sessionStorage keinen Schlüssel des Spiels mehr
