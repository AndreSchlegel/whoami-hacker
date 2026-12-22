# Delta: fake-desktop

## ADDED Requirements

### Requirement: App Übungsraum
Der Desktop SHALL die App „Übungsraum“ nur während der Missionen 7 und 8 anbieten, sobald die Story sie freischaltet. Sie MUST auf dem eigenen Laptop ohne Anmeldung laufen und ein neutrales Symbol tragen, das kein Thema verrät. Verhalten und Bedienung legt `practice-room` fest.

#### Scenario: Freischaltung in Mission 7
- **WHEN** die Spieler:in den Auftrag von Mission 7 annimmt
- **THEN** erscheint das Symbol „Übungsraum“ mit der Markierung „Neu“

#### Scenario: Nach der Mission
- **WHEN** Mission 7 gespielt, gelesen oder übersprungen ist
- **THEN** ist das Symbol nicht auf dem Desktop
