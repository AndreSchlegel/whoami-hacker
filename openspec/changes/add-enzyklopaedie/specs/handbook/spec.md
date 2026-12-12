# Spec Delta: handbook

## ADDED Requirements

### Requirement: Brücke zur Enzyklopädie
Die Handbuch-App SHALL neben der Liste der freigeschalteten Einträge einen Reiter „Enzyklopädie“ anbieten. Ein Handbuch-Eintrag mit passendem Enzyklopädie-Artikel MUST einen Verweis „Mehr dazu in der Enzyklopädie“ zeigen, der den Artikel im selben Fenster öffnet. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Handbuch-Einträge beziehen.

#### Scenario: Vom Eintrag zum Artikel
- **WHEN** die Spieler:in im Handbuch den Eintrag „Passwörter“ liest und „Mehr dazu in der Enzyklopädie“ wählt
- **THEN** wechselt die App auf den Reiter „Enzyklopädie“ und zeigt den Artikel „Passwörter und Passphrasen“

#### Scenario: Zählung bleibt
- **WHEN** die Spieler:in zwei von vier Handbuch-Einträgen freigeschaltet hat und die Enzyklopädie 11 Artikel enthält
- **THEN** zeigt das Handbuch weiterhin „2 von 4 entdeckt“
