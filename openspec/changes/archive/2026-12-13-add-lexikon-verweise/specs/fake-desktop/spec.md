# Spec Delta

## ADDED Requirements

### Requirement: App Lexikon
Der Desktop SHALL ab dem ersten Desktop das Symbol „Lexikon“ zeigen, ohne dass die Story es freischaltet. Es MUST ein normales Fenster öffnen, das sich wie alle Fenster bedienen lässt, und es MUST höchstens ein Lexikon-Fenster geben. Das Symbol MUST NOT „Neu“ tragen, MUST NOT leuchten und MUST NOT als Ziel eines Tipps dienen. Das Lexikon-Fenster MUST auch während einer Sitzung an einem fremden Gerät zum eigenen Laptop gehören.

#### Scenario: Erster Desktop
- **WHEN** der Desktop in Mission 1 zum ersten Mal erscheint
- **THEN** steht das Symbol „Lexikon“ neben den freigeschalteten Apps, ohne „Neu“ und ohne Hervorhebungsrahmen

#### Scenario: Ein Fenster
- **WHEN** die Spieler:in das Symbol „Lexikon“ wählt, während das Lexikon-Fenster schon offen ist
- **THEN** kommt das vorhandene Fenster nach vorn
