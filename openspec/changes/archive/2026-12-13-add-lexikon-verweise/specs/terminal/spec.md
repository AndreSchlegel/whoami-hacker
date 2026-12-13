# Spec Delta

## MODIFIED Requirements

### Requirement: Hilfe zu einem Befehl
`help <befehl>` SHALL zu jedem freigeschalteten Befehl einen erklärenden Satz und ein Beispiel ausgeben, bei `ls` auch die Option `-a`. Gibt es zum Befehl einen Begriff im Lexikon, MUST eine weitere Zeile „Mehr im Lexikon: lexikon <befehl>“ folgen.

#### Scenario: help ls
- **WHEN** die Spieler:in `help ls` eingibt
- **THEN** erklärt das Terminal `ls` in einem Satz und nennt `ls -a` als Beispiel für versteckte Dateien

#### Scenario: help ping
- **WHEN** die Spieler:in in Mission 3 `help ping` eingibt
- **THEN** folgt auf die Erklärung die Zeile „Mehr im Lexikon: lexikon ping“

## ADDED Requirements

### Requirement: Im Lexikon nachschlagen
Das Terminal SHALL den Befehl `lexikon <begriff>` mit dem Alias `man` anbieten, sobald `help` verfügbar ist. Er MUST das Lexikon-Fenster beim passenden Begriff öffnen, wenn der Begriff einem freigeschalteten Befehl oder einem freigeschalteten Begriff eindeutig entspricht, und sonst die Lexikon-Übersicht mit dem Suchwort öffnen. Er MUST eine Zeile ausgeben, was geöffnet wurde, MUST NOT als Fehlversuch zählen und MUST NOT den Spielfortschritt ändern.

#### Scenario: lexikon ping
- **WHEN** die Spieler:in in Mission 3 `lexikon ping` eingibt
- **THEN** antwortet das Terminal „Lexikon geöffnet: Ping“, und das Lexikon-Fenster zeigt den Begriff „Ping“

#### Scenario: man kill
- **WHEN** die Spieler:in in Mission 2 nach dem Prozess-Beat `man kill` eingibt
- **THEN** öffnet das Lexikon den Begriff „Prozesse ansehen und beenden“

#### Scenario: Unbekannter Begriff
- **WHEN** die Spieler:in `lexikon quantencomputer` eingibt
- **THEN** öffnet sich die Lexikon-Übersicht mit „quantencomputer“ im Suchfeld, und es zählt kein Fehlversuch
