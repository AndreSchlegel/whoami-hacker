# Spec Delta

## ADDED Requirements

### Requirement: Notebook-Einstellungen
Die Einstellungen SHALL einen Abschnitt „Notebook“ enthalten: einen Schalter für den Notebook-Rahmen (standardmäßig an) und die Wahl des Desktop-Hintergrunds mit Name und kurzer Beschreibung je Variante. Animierte Varianten MUST als solche gekennzeichnet sein. Alles MUST per Tastatur bedienbar sein.

#### Scenario: Abschnitt öffnen
- **WHEN** die Spieler:in die Einstellungen öffnet
- **THEN** zeigt der Abschnitt „Notebook“ den Rahmen-Schalter und die Hintergründe, animierte mit dem Zusatz „bewegt“

#### Scenario: Hinweis bei Effekte aus
- **WHEN** Effekte abgeschaltet sind und die Spieler:in einen animierten Hintergrund wählt
- **THEN** sagt ein Hinweis, dass er ohne Effekte als Standbild erscheint
