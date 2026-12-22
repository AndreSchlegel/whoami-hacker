# save-system

## ADDED Requirements

### Requirement: Stand des Prüfstands speichern
Zuordnungen und Schalterstellungen aus Mission 6 SHALL in den gemeinsamen Feldern der Spielstandversion 12 stehen, ohne eigene Version. Je Platz MUST höchstens eine Zuordnung gelten. Der Aushang MUST aus Wahl und Zuordnungen berechnet und nicht als Text gespeichert werden.

#### Scenario: Neu laden vor dem Probelauf
- **WHEN** die Spieler:in den Standort auf „aus“ stellt und die Seite neu lädt
- **THEN** steht der Standort weiter auf „aus“, und alle nicht geänderten Schalter haben ihre Startstellung

#### Scenario: Zuordnung ersetzen
- **WHEN** die Spieler:in einen Platz im Geldweg erst mit 20 und dann mit 50 Euro belegt und neu lädt
- **THEN** steht dort nur noch 50 Euro
