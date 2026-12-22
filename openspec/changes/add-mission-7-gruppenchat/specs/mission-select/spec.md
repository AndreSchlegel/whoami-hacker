# Delta: mission-select

## ADDED Requirements

### Requirement: Mission 7 in der Missionsauswahl
Nach der Freigabe SHALL Mission 7 „Der Gruppenchat“ in der Missionsauswahl stehen, mit einem sachlichen Satz zum Thema. Vor dem Start MUST die Vorwarnung nach `sensitive-missions` erscheinen. Die Mission MUST ohne Wissen aus Mission 5 und 6 spielbar sein.

#### Scenario: Start von Mission 7
- **WHEN** die Spieler:in Mission 7 direkt wählt
- **THEN** erscheint zuerst die Vorwarnung mit „Spielen“, „Nur das Wichtigste lesen“ und „Überspringen“, danach liegt die Mail von Nyx im Postfach

#### Scenario: Keine Rückbezüge
- **WHEN** Mission 7 direkt gestartet wurde
- **THEN** erwähnt keine Nachricht frühere Entscheidungen oder Lösungen
