# Spec Delta: handbook

## ADDED Requirements

### Requirement: Brücke zum Lexikon
Die Handbuch-App SHALL neben der Liste der freigeschalteten Einträge einen Reiter „Lexikon“ anbieten. Ein Handbuch-Eintrag mit passendem Lexikon-Artikel MUST einen Verweis „Mehr dazu im Lexikon“ zeigen, der den Artikel im selben Fenster öffnet. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Handbuch-Einträge beziehen.

#### Scenario: Vom Eintrag zum Artikel
- **WHEN** die Spieler:in im Handbuch den Eintrag „Passwörter“ liest und „Mehr dazu im Lexikon“ wählt
- **THEN** wechselt die App auf den Reiter „Lexikon“ und zeigt den Artikel „Passwörter und Passphrasen“

#### Scenario: Zählung bleibt
- **WHEN** die Spieler:in zwei von vier Handbuch-Einträgen freigeschaltet hat und das Lexikon 11 Artikel enthält
- **THEN** zeigt das Handbuch weiterhin „2 von 4 entdeckt“
