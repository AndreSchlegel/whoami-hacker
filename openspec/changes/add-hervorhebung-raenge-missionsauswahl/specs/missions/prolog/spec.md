# Spec Delta

## MODIFIED Requirements

### Requirement: Startbildschirm
Das Spiel SHALL mit einem Startbildschirm beginnen, der „Neues Spiel“, „Weiterspielen“ (falls ein Spielstand existiert), „Mission wählen“, „Code laden“ und einen Link „Für Erwachsene“ anbietet. „Mission wählen“ führt zur Missionsauswahl nach `mission-select`.

#### Scenario: Erster Aufruf
- **WHEN** jemand das Spiel zum ersten Mal öffnet
- **THEN** zeigt der Startbildschirm „Neues Spiel“, „Mission wählen“, „Code laden“ und „Für Erwachsene“, aber nicht „Weiterspielen“
