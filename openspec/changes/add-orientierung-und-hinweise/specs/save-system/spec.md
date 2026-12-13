# Spec Delta

## ADDED Requirements

### Requirement: Lesestand von Chat und Mail speichern
Der Spielstand SHALL je Unterhaltung speichern, bis zu welcher Nachricht gelesen wurde, und welche Mails angezeigt wurden, damit die Zahl ungelesener Nachrichten das Neuladen übersteht. Gespeichert werden nur Zahlen und Mail-IDs, keine Texte. Der Export-Code MUST den Lesestand enthalten.

#### Scenario: Neuladen mit ungelesenen Nachrichten
- **WHEN** der Chat zwei ungelesene Nachrichten hat und die Spieler:in die Seite neu lädt
- **THEN** zeigt das Chat-Symbol wieder „2“

#### Scenario: Export und Import
- **WHEN** die Spieler:in mit einer ungelesenen Mail einen Export-Code erzeugt und ihn in einem frischen Browser lädt
- **THEN** zeigt das Mail-Symbol „1“

### Requirement: Migration auf Spielstand 10
Ein Spielstand der Version 9 SHALL beim Laden auf Version 10 gehoben werden. Unterhaltungen ohne Ungelesenes gelten als ganz gelesen. In einer Unterhaltung mit Ungelesenem gilt nur die letzte Nachricht als ungelesen. Mails, deren Aktion schon ausgeführt wurde, gelten als gelesen, ebenso alle außer der zuletzt angekommenen. Ältere Versionen MUST über die bestehende Kette ebenfalls auf 10 kommen.

#### Scenario: Stand aus Mission 2
- **WHEN** ein Spielstand v9 geladen wird, in dem der NEON-Chat als ungelesen markiert ist
- **THEN** zeigt das Chat-Symbol „1“, und alle anderen Daten bleiben unverändert

#### Scenario: Alter Stand
- **WHEN** ein Spielstand v1 geladen wird
- **THEN** wird er ohne Fehler auf Version 10 gehoben
