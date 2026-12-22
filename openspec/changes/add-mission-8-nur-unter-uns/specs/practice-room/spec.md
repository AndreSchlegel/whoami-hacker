# Delta: practice-room

## ADDED Requirements

### Requirement: Zettel aus einem abgeschlossenen Fall
Der Übungsraum SHALL in Mission 8 nur einzelne Zettel und Karten zeigen, mit der dauerhaften Kennzeichnung „Nachgestellt und abgeschlossen. Hier schreibt niemand zurück.“ Er MUST NOT sie als Chatverlauf, mit Uhrzeiten oder in einer Reihenfolge darstellen, die einen Ablauf ergibt.

#### Scenario: Kennzeichnung in Mission 8
- **WHEN** die Spieler:in den Übungsraum in Mission 8 öffnet
- **THEN** steht die Kennzeichnung über den Zetteln und wird als Erstes vorgelesen

#### Scenario: Karte mit Tastatur umdrehen
- **WHEN** die Spieler:in eine Geheimniskarte mit Tab erreicht und Enter drückt
- **THEN** steht die Erklärung sichtbar an der Karte und wird einmal angesagt
