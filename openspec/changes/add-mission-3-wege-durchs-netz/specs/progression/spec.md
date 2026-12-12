# Spec Delta

## MODIFIED Requirements

### Requirement: Künftige Ränge ohne Spoiler
Für noch nicht erreichte Ränge MUST NOT die Übersicht Rätsel, Lösungen, Figuren, Werkzeuge oder Befehle der kommenden Missionen nennen. Die Meilensteine SHALL fest hinterlegt sein, unabhängig davon, ob die zugehörige Mission schon im Spiel ist: Signal „wenn du den Kodex annimmst“, Spark „nach Mission 1“, Glow „nach Mission 2“, Flare „nach Mission 3“, Neon „später in der Geschichte“.

#### Scenario: Ränge ohne geplante Mission
- **WHEN** die Spieler:in die Übersicht öffnet
- **THEN** nennt die Übersicht bei Flare „nach Mission 3“ und bei Neon „später in der Geschichte“

#### Scenario: Mission 2 noch nicht erschienen
- **WHEN** die Spieler:in mit Rang Spark die Übersicht öffnet und Mission 2 noch nicht im Spiel ist
- **THEN** nennt die Übersicht bei Glow trotzdem „nach Mission 2“

#### Scenario: Flare vor Mission 3
- **WHEN** die Spieler:in mit Rang Glow die Übersicht öffnet
- **THEN** nennt sie bei Flare nur „nach Mission 3“ und keine Werkzeuge, Befehle oder Figuren

## ADDED Requirements

### Requirement: Aufstieg nach Mission 3
Mit dem Abschluss von Mission 3 SHALL die Spieler:in zum Rang Flare aufsteigen. Die Anzeige MUST die in Mission 3 dazugewonnenen Werkzeuge nennen: die Netzwerkkarte sowie die Befehle `ipconfig`, `ping`, `router`, `scan`, `nslookup` und `traceroute`.

#### Scenario: Aufstieg zu Flare
- **WHEN** die Spieler:in den Bericht von Mission 3 abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt das Abschluss-Overlay den Rang Flare mit den neuen Werkzeugen
- **AND** auf dem Desktop steht „Rang: Flare“
