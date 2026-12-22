# Delta: mission-select

## ADDED Requirements

### Requirement: Mission 8 in der Missionsauswahl
Nach der Freigabe SHALL Mission 8 „Nur unter uns“ in der Missionsauswahl stehen, mit einem sachlichen Satz ohne Reizwort. Sie MUST ohne eine andere Mission spielbar sein und MUST NOT nach Mission 7 von selbst beginnen.

#### Scenario: Start von Mission 8
- **WHEN** die Spieler:in Mission 8 direkt wählt
- **THEN** erscheint zuerst die Vorwarnung nach `sensitive-missions`, und danach liegt nach „Spielen“ die Mail im Postfach

#### Scenario: Nach Mission 7
- **WHEN** die Spieler:in Mission 7 beendet
- **THEN** liegt Mission 8 in der Auftragsmappe bereit, und nichts öffnet sich
