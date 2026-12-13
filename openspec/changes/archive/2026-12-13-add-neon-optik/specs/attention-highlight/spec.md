## ADDED Requirements

### Requirement: Symbol-Schein ist keine Hervorhebung
Der ruhende Neon-Schein der App-Symbole MUST sich klar vom Hervorhebungsrahmen unterscheiden: Er liegt nur an den Linien des Symbols, hat keinen Rahmen um die Kachel und bewegt sich nie. Trägt ein Symbol den Hervorhebungsrahmen, MUST sein Schein unverändert bleiben. Die Bedeutung „hier geht es weiter“ SHALL allein am Hervorhebungsrahmen und an der Markierung „Neu“ hängen.

#### Scenario: Desktop ohne Neues
- **WHEN** auf dem Desktop keine App neu ist und kein Tipp aktiv ist
- **THEN** trägt kein Symbol einen Rahmen, und alle Symbole zeigen nur ihren ruhenden Linien-Schein

#### Scenario: Vorrang-Regel unverändert
- **WHEN** mehrere Apps neu sind und alle Symbole ihren ruhenden Schein zeigen
- **THEN** trägt weiterhin höchstens ein Symbol den Hervorhebungsrahmen, denn der Schein zählt nicht als Leuchten

#### Scenario: Hervorgehobenes Symbol
- **WHEN** das Chat-Symbol als Ziel eines Tipps hervorgehoben ist
- **THEN** pulsiert nur der Rahmen um die Kachel, und der Schein des Symbols selbst bleibt wie bei allen anderen Symbolen
