## MODIFIED Requirements

### Requirement: Export-Code
Das Spiel SHALL den Spielstand als kopierbaren Export-Code anbieten. Es MUST am Ende jeder Mission aktiv darauf hinweisen, und zwar im Abschluss-Overlay der Mission, und den Code jederzeit in den Einstellungen verfügbar machen.

#### Scenario: Hinweis am Missionsende
- **WHEN** eine Spieler:in eine Mission abschließt
- **THEN** zeigt das Abschluss-Overlay den Export-Code mit dem Hinweis, ihn aufzubewahren, falls der Browser-Speicher gelöscht wird

## ADDED Requirements

### Requirement: Migration beim Straffen des Missionsendes
Das Spiel SHALL Spielstände, die in entfallenen Beats oder Overlays des alten Missionsendes stehen, beim Laden und Importieren auf den Abschluss abbilden, ohne den Stand abzulehnen. Ältere Versionen MUST über die Migrationskette ebenfalls dorthin gelangen.

#### Scenario: Stand im alten Export-Overlay
- **WHEN** ein Stand der Version 4 mit offenem Export-Overlay geladen wird
- **THEN** zeigt das Spiel das Abschluss-Overlay, und Schließen führt in den Endzustand

#### Scenario: Stand im alten Ende mit offenem Overlay
- **WHEN** ein Stand der Version 4 im Beat `ende` mit offenem Ende-Overlay geladen wird
- **THEN** zeigt das Spiel das Abschluss-Overlay einmal (mit Export-Code), und Schließen führt in den Endzustand

#### Scenario: Stand im alten Ende ohne Overlay
- **WHEN** ein Stand der Version 4 im Beat `ende` ohne offenes Overlay geladen wird
- **THEN** wird er ohne Overlay im letzten Beat von Mission 1 geladen
