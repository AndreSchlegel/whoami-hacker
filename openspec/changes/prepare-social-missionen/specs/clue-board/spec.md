# Spec Delta

## MODIFIED Requirements

### Requirement: Notizen nach Missionen gruppiert
Die Pinnwand SHALL ihre Hinweiskarten in Gruppen zeigen: Prolog und alle Missionen im Spiel, in Story-Reihenfolge. Jede Karte MUST zu der Mission gehören, für die sie im Inhalt festgelegt ist. Gruppen ohne Karten MUST NOT erscheinen, außer der Gruppe der aktuellen Mission, die dann „Noch keine Hinweise“ zeigt. Jede Überschrift nennt die Zahl der Karten, etwa „Mission 2 (4)“.

#### Scenario: Pinnwand in Mission 3
- **WHEN** die Spieler:in in Mission 3 nach dem Sammeln zweier Netz-Hinweise die Pinnwand öffnet
- **THEN** zeigt sie die Gruppen „Mission 1 (…)“, „Mission 2 (…)“ und „Mission 3 (2)“ und keine Gruppe „Prolog“ oder „Mission 4“
