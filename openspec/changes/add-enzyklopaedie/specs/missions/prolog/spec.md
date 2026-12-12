# Spec Delta: missions/prolog

## MODIFIED Requirements

### Requirement: Startbildschirm
Das Spiel SHALL mit einem Startbildschirm beginnen, der „Neues Spiel“, „Weiterspielen“ (falls ein Spielstand existiert), „Code laden“, „Lexikon“ und einen Link „Für Erwachsene“ anbietet. „Lexikon“ MUST ohne Spielstand nutzbar sein und darf keinen Spielstand anlegen oder verändern.

#### Scenario: Erster Aufruf
- **WHEN** jemand das Spiel zum ersten Mal öffnet
- **THEN** zeigt der Startbildschirm „Neues Spiel“, „Code laden“, „Lexikon“ und „Für Erwachsene“, aber nicht „Weiterspielen“

#### Scenario: Lexikon ohne Spielstand
- **WHEN** jemand ohne Spielstand auf dem Startbildschirm „Lexikon“ wählt und danach „Zurück zum Start“
- **THEN** ist wieder der Startbildschirm zu sehen und es existiert weiterhin kein Spielstand
