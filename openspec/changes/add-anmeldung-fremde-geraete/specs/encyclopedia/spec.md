# Spec Delta

## ADDED Requirements

### Requirement: Artikel Passwort-Manager und Fernzugriff
Das Lexikon SHALL einen Artikel „Passwort-Manager und Fernzugriff“ enthalten, verlinkt aus dem Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“. Er MUST erklären, wie ein Passwort-Manager mit Hauptpasswort arbeitet, wie man Zugänge teilt und wieder entzieht und was Fernwartung ist. Er MUST NOT wiederholen, was im Artikel „Passwörter und Passphrasen“ steht, sondern dorthin verlinken.

#### Scenario: Vom Handbuch ins Lexikon
- **WHEN** die Spieler:in im Eintrag „Passwort-Manager und geteilte Zugänge“ „Mehr dazu im Lexikon“ wählt
- **THEN** zeigt das Lexikon den Artikel „Passwort-Manager und Fernzugriff“

### Requirement: Fernzugriff nur mit Erlaubnis im Lexikon
Der Artikel SHALL sagen, dass Anmelden an fremden Geräten ohne Erlaubnis verboten ist (§ 202a StGB), auch mit erratenen oder gefundenen Zugangsdaten. Er MUST vor Betrug mit angeblichem Support warnen, der Fernzugriff verlangt. Er MUST NOT echte Fernwartungs- oder Passwort-Programme nennen und MUST NOT eine Anleitung zum Umgehen einer Anmeldung enthalten.

#### Scenario: Rechtshinweis
- **WHEN** die Spieler:in die Vertiefung des Artikels öffnet
- **THEN** steht dort, dass schon das Anmelden mit fremden Zugangsdaten ohne Erlaubnis strafbar ist

#### Scenario: Geprüfte Quellen
- **WHEN** der automatische Test die Links des Artikels prüft
- **THEN** stammen sie aus der Liste geprüfter Quellen und öffnen sich erst nach dem Hinweisdialog
