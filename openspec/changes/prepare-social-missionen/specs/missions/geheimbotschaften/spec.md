# Spec Delta

## MODIFIED Requirements

### Requirement: Abschluss des MVP in einem Overlay
Die Mission SHALL mit genau einem Overlay enden: Rang Neon, Freigeschaltetes, ein Satz Rückblick auf alle Missionen, Export-Code, Pausenangebot und ein Ausblick ohne Druck. Der Ausblick MUST NOT ein Datum, „bald“ oder Titel und Inhalte weiterer Missionen enthalten und SHALL, wenn keine Mission folgt, auf das Wiederholen über „Mission wählen“ hinweisen.

#### Scenario: Missionsende
- **WHEN** die Spieler:in den Bericht abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt ein einziges Overlay Rang Neon, Freischaltungen, Rückblick, Export-Code, Pausenangebot und Ausblick

#### Scenario: Nach dem Schließen
- **WHEN** die Spieler:in das Abschluss-Overlay schließt und Mission 4 die letzte Mission im Spiel ist
- **THEN** bleibt der Desktop frei bedienbar, und es erscheint keine weitere Aufforderung

#### Scenario: Nach dem Schließen mit weiterer Mission
- **WHEN** die Spieler:in das Abschluss-Overlay schließt und Mission 5 im Spiel ist
- **THEN** kommt deren erste Mail an, und kein weiteres Overlay öffnet sich
