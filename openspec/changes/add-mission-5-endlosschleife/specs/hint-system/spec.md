# Spec Delta

## ADDED Requirements

### Requirement: Hinweise für Mission 5
Protokoll, Nachbau, Umbau und Erklärkasten SHALL je drei Hinweisstufen haben. Die dritte MUST die Lösung nennen, im Stil user nur für die selbst einstellbaren Regler. Die Entscheidung zur Serie MUST NOT als Rätsel gelten.

#### Scenario: Dritte Stufe im Stil user
- **WHEN** die Spieler:in im Stil user im Nachbau die dritte Stufe öffnet
- **THEN** nennt sie die Werte für Hinschauen und Aufreger, und mit diesen Werten ist das Rätsel gelöst

### Requirement: Einstellen ist Probieren
Eine einzelne Neuberechnung ohne Lösung MUST NOT als Fehlversuch zählen. Jede vierte Neuberechnung ohne Lösung im selben Rätsel SHALL einmal zählen, damit das Spiel Hilfe anbieten kann. Nachbau und Umbau MUST getrennt zählen und bei null beginnen. Eine falsche Antwort zum Protokoll und ein falsch gelegter Erklärkasten zählen je einmal.

#### Scenario: Viermal neu berechnet
- **WHEN** die Spieler:in im Nachbau viermal ohne Lösung neu berechnet
- **THEN** ist genau ein Fehlversuch gezählt

#### Scenario: Neues Rätsel
- **WHEN** die Spieler:in den Nachbau nach drei Berechnungen ohne Lösung löst und im Umbau einmal ohne Lösung prüft
- **THEN** ist kein Fehlversuch gezählt
