# Spec Delta

## ADDED Requirements

### Requirement: Aufstieg nach Mission 2
Mit dem Abschluss von Mission 2 SHALL die Spieler:in zum Rang Glow aufsteigen. Die Anzeige MUST die in Mission 2 dazugewonnenen Werkzeuge nennen (Dateien-App sowie die Befehle `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und, falls freigeschaltet, `grep`).

#### Scenario: Aufstieg zu Glow
- **WHEN** die Spieler:in den Bericht von Mission 2 abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt das Abschluss-Overlay den Rang Glow mit den neuen Werkzeugen
- **AND** auf dem Desktop steht „Rang: Glow“
