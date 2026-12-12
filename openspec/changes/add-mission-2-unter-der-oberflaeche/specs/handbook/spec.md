# Spec Delta

## ADDED Requirements

### Requirement: Nachschlagen wird gebraucht
Ab Mission 2 SHALL jede Mission mindestens ein Rätsel enthalten, dessen Lösung eine Information aus einem zuvor freigeschalteten Handbuch-Eintrag nutzt. Die erste Hinweisstufe dieses Rätsels MUST auf den Eintrag verweisen.

#### Scenario: Prozess-Rätsel
- **WHEN** das Prozess-Rätsel in Mission 2 beginnt
- **THEN** ist der Eintrag „Prozesse“ freigeschaltet und erklärt die Spalten PID, CPU und Pfad
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Einträge zu Mission 2
Mission 2 SHALL die Einträge „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“ und „Gratis-Cheats als Falle“ freischalten. „Gratis-Cheats als Falle“ MUST einen Abschnitt „Im echten Leben“ enthalten, der rät, nichts dergleichen zu installieren und bei Verdacht eine erwachsene Person zu fragen.

#### Scenario: Eintrag Gratis-Cheats
- **WHEN** die Spieler:in den Eintrag „Gratis-Cheats als Falle“ öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, eine erwachsene Person zu fragen
