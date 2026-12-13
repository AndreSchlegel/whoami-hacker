# Spec Delta

## MODIFIED Requirements

### Requirement: Brücke zum Lexikon
Ein Handbuch-Eintrag mit passendem Lexikon-Artikel SHALL einen Verweis „Mehr dazu im Lexikon“ zeigen, der das Lexikon-Fenster öffnet und den Artikel zeigt, bei einem zugeordneten Begriff direkt diesen Begriff. Die Handbuch-App MUST keinen eigenen Reiter „Lexikon“ mehr haben. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Handbuch-Einträge beziehen.

#### Scenario: Vom Eintrag zum Artikel
- **WHEN** die Spieler:in im Handbuch den Eintrag „Passwörter“ liest und „Mehr dazu im Lexikon“ wählt
- **THEN** öffnet sich das Lexikon-Fenster mit dem Artikel „Passwörter und Passphrasen“, und das Handbuch-Fenster bleibt offen

#### Scenario: Vom Eintrag zum Begriff
- **WHEN** die Spieler:in im Eintrag „Scannen nur mit Erlaubnis“ „Mehr dazu im Lexikon“ wählt
- **THEN** springt das Lexikon-Fenster zum Begriff „Portscan“

#### Scenario: Zählung bleibt
- **WHEN** die Spieler:in zwei von vier Handbuch-Einträgen freigeschaltet hat und das Lexikon deutlich mehr Artikel enthält
- **THEN** zeigt das Handbuch weiterhin „2 von 4 entdeckt“
