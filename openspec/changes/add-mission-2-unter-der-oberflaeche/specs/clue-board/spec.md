# Spec Delta

## ADDED Requirements

### Requirement: Hinweise aus Dateien sammeln
Hervorgehobene Stellen in Datei-Inhalten SHALL im Terminal und in der Dateien-App wie Hinweise im Browser sammelbar sein. Sie MUST per Maus und per Tastatur erreichbar sein, und die Karte MUST den Dateipfad als Quelle nennen.

#### Scenario: Tarnname sammeln
- **WHEN** die Spieler:in in der Ausgabe von `cat` den hervorgehobenen Tarnnamen `systemhelper` anklickt
- **THEN** liegt eine Karte „systemhelper“ mit der Quelle `~/.skingen/config.txt` auf der Pinnwand

#### Scenario: Per Tastatur
- **WHEN** die Spieler:in in der Dateien-App mit Tab auf einen hervorgehobenen Hinweis wechselt und Enter drückt
- **THEN** wird der Hinweis gesammelt wie per Mausklick
