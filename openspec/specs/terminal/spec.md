# terminal Specification

## Purpose

Bietet ein simuliertes, kinderfreundliches Terminal, in dem Spieler:innen schrittweise freigeschaltete Befehle eintippen. Fehler führen dabei zu hilfreichen Rückmeldungen statt zu kryptischen Meldungen.

## Requirements

### Requirement: Freigeschaltete Befehle
Das Terminal SHALL nur Befehle ausführen, die die Story freigeschaltet hat. Im Prototyp MUST es `help`, `whoami` und `clear` geben.

#### Scenario: whoami
- **WHEN** die Spieler:in `whoami` eingibt
- **THEN** gibt das Terminal ihren Hackernamen aus

#### Scenario: help
- **WHEN** die Spieler:in `help` eingibt
- **THEN** listet das Terminal alle freigeschalteten Befehle mit je einer Kurzbeschreibung auf

### Requirement: Tolerante Eingabe
Das Terminal SHALL Groß- und Kleinschreibung des Befehlsnamens sowie überflüssige Leerzeichen am Anfang und Ende ignorieren. Bei unbekannten Befehlen MUST es den ähnlichsten freigeschalteten Befehl vorschlagen.

#### Scenario: Tippfehler
- **WHEN** die Spieler:in `whoamu` eingibt
- **THEN** antwortet das Terminal sinngemäß mit „Diesen Befehl kenne ich nicht. Meintest du `whoami`?“

#### Scenario: Großbuchstaben
- **WHEN** die Spieler:in `WhoAmI` eingibt
- **THEN** wird der Befehl wie `whoami` ausgeführt

### Requirement: Komfortfunktionen
Das Terminal SHALL eine Befehlshistorie (Pfeil hoch/runter) und eine Vervollständigung mit der Tabulator-Taste anbieten.

#### Scenario: Historie
- **WHEN** die Spieler:in nach einem Befehl die Pfeil-hoch-Taste drückt
- **THEN** steht der letzte Befehl wieder in der Eingabezeile

### Requirement: Befehle zum Anklicken
Im Spielstil user SHALL das Terminal passende Befehle als anklickbare Vorschläge anzeigen, die beim Anklicken in die Eingabezeile übernommen werden. In den Stilen admin und root MUST getippt werden.

#### Scenario: Vorschlag im Stil user
- **WHEN** Nyx im Stil user dazu auffordert, `whoami` einzugeben
- **THEN** zeigt das Terminal einen anklickbaren Vorschlag `whoami`, der den Befehl in die Eingabezeile schreibt
