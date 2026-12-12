# Spec Delta

## ADDED Requirements

### Requirement: Genau ein Ziel je Tipp
Jeder Bedienungs-Tipp SHALL genau ein Ziel hervorheben. Schaltet ein Beat mehrere Apps zugleich frei, MUST nur das Ziel des Tipps leuchten, und die übrigen neuen Apps tragen nur die Markierung „Neu“. Öffnet die Spieler:in das Ziel, MUST der Tipp enden.

#### Scenario: Auftrag in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt und dabei Kryptolabor und Chat neu sind
- **THEN** leuchtet nur das Chat-Symbol als Ziel des Tipps, und das Kryptolabor trägt nur „Neu“

#### Scenario: Tipp endet
- **WHEN** die Spieler:in den Chat öffnet
- **THEN** verschwindet der Tipp, und kein anderes Symbol übernimmt das Leuchten
