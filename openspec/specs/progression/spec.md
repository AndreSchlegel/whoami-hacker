# progression Specification

## Purpose

Macht Fortschritt im Kollektiv NEON über Ränge und Freischaltungen sichtbar. Dabei kommen bewusst keine Dark Patterns wie Streaks, Zeitdruck oder künstliche Verknappung zum Einsatz.

## Requirements

### Requirement: Ränge
Das Spiel SHALL die Ränge Signal, Spark, Glow, Flare und Neon in dieser Reihenfolge führen. Der aktuelle Rang MUST auf dem Desktop sichtbar sein.

#### Scenario: Erster Rang
- **WHEN** die Spieler:in im Prolog den Kodex annimmt
- **THEN** erhält sie den Rang Signal und er erscheint auf dem Desktop

### Requirement: Aufstieg durch Können
Ein Rangaufstieg SHALL an das Lösen eines Story-Meilensteins gebunden sein, nicht an Spielzeit, und MUST mit einer kurzen Zeremonie und dem Freigeschalteten angezeigt werden. Am Ende von Mission 1 MUST die Zeremonie in einem einzigen Abschluss-Overlay stehen, das außerdem den Export-Code und die Pause enthält.

#### Scenario: Aufstieg nach Mission 1
- **WHEN** die Spieler:in Mission 1 abschließt
- **THEN** steigt sie zum Rang Spark auf
- **AND** ein einziges Abschluss-Overlay nennt den Rang, was mit dem Rang neu verfügbar ist, den Export-Code und die Pause

#### Scenario: Abschluss per Tastatur
- **WHEN** das Abschluss-Overlay erscheint
- **THEN** liegt der Fokus im Fenster, und der Knopf zum Schließen ist mit Tab und Enter erreichbar

### Requirement: Keine Sucht-Mechaniken
Das Spiel MUST NOT Tagesbelohnungen, Streaks, Countdown-Timer, Verlust bei Inaktivität, Benachrichtigungen außerhalb des Spiels oder zufällige Belohnungen einsetzen.

#### Scenario: Pause nach Missionsende
- **WHEN** die Spieler:in eine Mission abschließt
- **THEN** bietet das Spiel im Abschluss-Overlay eine natürliche Pause an, ohne einen Cliffhanger-Zwang oder einen Countdown bis zur nächsten Mission
