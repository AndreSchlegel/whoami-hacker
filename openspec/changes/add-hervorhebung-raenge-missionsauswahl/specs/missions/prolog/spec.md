# Spec Delta

## MODIFIED Requirements

### Requirement: Startbildschirm
Das Spiel SHALL mit einem Startbildschirm beginnen, der „Neues Spiel“, „Weiterspielen“ (falls ein Spielstand existiert), „Mission wählen“, „Lexikon“, „Code laden“ und einen Link „Für Erwachsene“ anbietet. „Mission wählen“ führt zur Missionsauswahl nach `mission-select`; „Lexikon“ öffnet das Lexikon aus dem vorher umgesetzten Lexikon-Change.

#### Scenario: Erster Aufruf
- **WHEN** jemand das Spiel zum ersten Mal öffnet
- **THEN** zeigt der Startbildschirm „Neues Spiel“, „Mission wählen“, „Lexikon“, „Code laden“ und „Für Erwachsene“, aber nicht „Weiterspielen“
