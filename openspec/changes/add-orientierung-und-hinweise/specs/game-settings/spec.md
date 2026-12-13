# Spec Delta

## ADDED Requirements

### Requirement: Eigener Avatar und eigene Farbe
Die Spieler:in SHALL für ihre Figur einen Avatar und eine Farbe aus einer festen Auswahl wählen können, bei der Wahl des Hackernamens und später jederzeit in den Einstellungen. Zur Auswahl stehen Symbol-Avatare und eine Initiale aus dem Hackernamen. Hochladen von Bildern, eigene Zeichen oder Gesichter MUST NOT möglich sein. Die Farben erfüllen dieselben Regeln wie die Figurenfarben.

#### Scenario: Auswahl per Tastatur
- **WHEN** die Spieler:in in der Namenswahl mit den Pfeiltasten durch die Avatare geht und einen wählt
- **THEN** zeigt die Vorschau den gewählten Avatar in der gewählten Farbe, und ihre Nachrichten im Chat tragen ihn

#### Scenario: Später ändern
- **WHEN** die Spieler:in in den Einstellungen eine andere Farbe wählt
- **THEN** tragen alle eigenen Nachrichten im Chat sofort die neue Farbe

#### Scenario: Standard
- **WHEN** die Spieler:in nichts auswählt
- **THEN** gilt die Initiale aus dem Hackernamen in der Standardfarbe
