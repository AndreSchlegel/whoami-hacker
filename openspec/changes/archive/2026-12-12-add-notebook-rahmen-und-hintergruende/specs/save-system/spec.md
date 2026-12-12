# Spec Delta

## ADDED Requirements

### Requirement: Notebook-Einstellungen speichern
Rahmen-Schalter und gewählter Hintergrund SHALL wie die übrigen Einstellungen lokal gespeichert und im Export-Code enthalten sein. Spielstände und Export-Codes älterer Formate MUST beim Laden mit den Standardwerten (Rahmen an, Hintergrund „Raster“) ergänzt werden. Ein unbekannter Hintergrund-Wert MUST den Code als ungültig ablehnen.

#### Scenario: Alter Spielstand
- **WHEN** eine Spieler:in einen Spielstand im Format vor diesem Change lädt
- **THEN** läuft das Spiel mit Rahmen und Hintergrund „Raster“ weiter, und Fortschritt und übrige Einstellungen bleiben erhalten

#### Scenario: Export und Import
- **WHEN** eine Spieler:in mit Hintergrund „Netz“ und ohne Rahmen einen Export-Code erzeugt und auf einem anderen Gerät lädt
- **THEN** zeigt der Desktop dort das Netz ohne Rahmen

#### Scenario: Manipulierter Wert
- **WHEN** ein Export-Code einen unbekannten Hintergrund-Namen enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert
