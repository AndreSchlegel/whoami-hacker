# Spec Delta

## MODIFIED Requirements

### Requirement: Hackername
Nach dem Rätsel SHALL die Spieler:in einen Hackernamen wählen. Das Spiel MUST darauf hinweisen, keinen echten Namen zu verwenden, und Zufallsvorschläge anbieten. Namen werden auf 3–16 Zeichen begrenzt. Im selben Schritt SHALL die Spieler:in Avatar und Farbe aus einer festen Auswahl wählen können; eine Vorauswahl ist gesetzt, sodass niemand wählen muss.

#### Scenario: Zufallsvorschlag
- **WHEN** die Spieler:in auf „Vorschlag“ klickt
- **THEN** füllt das Spiel einen zufälligen Hackernamen ein, der sich übernehmen oder ändern lässt

#### Scenario: Ohne Avatar-Wahl weiter
- **WHEN** die Spieler:in nur einen Namen eingibt und bestätigt
- **THEN** geht der Prolog weiter, und ihre Figur trägt die Initiale des Namens in der Standardfarbe
