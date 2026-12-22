# Spec Delta

## ADDED Requirements

### Requirement: Mission 5 in der Missionsauswahl
Mission 5 „Die Endlosschleife“ SHALL nach Mission 4 mit spoilerfreiem Satz erscheinen. Ihr Startzustand MUST Rang Neon, Desktop, Mail, Handbuch, den eingerichteten Passwort-Manager und das Terminal mit den Befehlen aus Mission 1 und 2 enthalten. Chat, Browser, Teamseite und Feed-Labor MUST die Mission selbst freischalten.

#### Scenario: Start von Mission 5
- **WHEN** die Spieler:in Mission 5 direkt startet
- **THEN** hat sie den Rang Neon und eine ungelesene Mail, Pinnwand und Chat sind leer, und kein Lösungsmarker aus Mission 1 bis 4 ist enthalten

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 5 direkt startet und den Browser öffnet
- **THEN** sind Nyx und Raptor auf der Teamseite mit Prüfcode überprüfbar

#### Scenario: Weiter in Mission 6
- **WHEN** die Spieler:in Mission 5 direkt gestartet und beendet hat und Mission 6 im Spiel ist
- **THEN** fehlt für Mission 6 keine App und kein Befehl
