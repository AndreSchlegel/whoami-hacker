# Spec Delta

## ADDED Requirements

### Requirement: Missionsende ohne Rangaufstieg
Ab Mission 5 SHALL eine Mission mit genau einem Abschluss-Overlay enden, ohne dass sich der Rang ändert. Es MUST Titel, Rückblick, Export-Code und ein Pausenangebot enthalten. Es MUST NOT einen Rang, eine Belohnung, einen Zähler oder eine Vorschau auf weitere Missionen zeigen.

#### Scenario: Ende einer Mission nach Neon
- **WHEN** die Spieler:in mit Rang Neon eine Mission ab Mission 5 abschließt
- **THEN** zeigt ein einziges Overlay Titel, Rückblick, Export-Code und Pausenangebot
- **AND** in der Taskleiste steht weiterhin „Rang: Neon“

#### Scenario: Neuladen im Abschluss
- **WHEN** die Seite neu geladen wird, während dieses Overlay offen ist
- **THEN** zeigt „Weiterspielen“ dasselbe Overlay wieder

## MODIFIED Requirements

### Requirement: Höchster Rang ohne Druck
Mit Neon SHALL die Rangübersicht alle fünf Ränge als erreicht zeigen und in neutralem Ton sagen, dass das die ganze Reihe ist. Sie MUST NOT einen weiteren Rang, einen „Prestige“-Zähler, Wiederholungsbelohnungen oder eine Aufforderung zum Weiterspielen zeigen. Der Abschnitt „Auftragsmappe“ nach `mission-folder` ist erlaubt und gilt nicht als Rang.

#### Scenario: Übersicht mit Neon
- **WHEN** die Spieler:in mit Rang Neon die Rangübersicht öffnet
- **THEN** ist Neon mit „Dein Rang“ markiert, alle Ränge zeigen ihre Freischaltungen, und es gibt keinen Hinweis auf weitere Ränge oder Belohnungen

### Requirement: Ausblick nach dem MVP ohne Druck
Das Abschluss-Overlay von Mission 4 SHALL zur Lage passen: Folgt keine Mission, endet die Geschichte hier, und es sagt, dass jede Mission über „Mission wählen“ wiederholt werden kann. Folgt eine, sagt es kurz, dass Neon der letzte Rang ist und weitere Aufträge keine Eile haben. Es MUST NOT ein Datum, das Wort „bald“, Titel oder Inhalte weiterer Missionen oder einen Countdown enthalten.

#### Scenario: Ausblick lesen
- **WHEN** das Abschluss-Overlay von Mission 4 erscheint und keine Mission folgt
- **THEN** enthält es den Hinweis auf „Mission wählen“ und keines der Wörter „bald“ oder „demnächst“

#### Scenario: Mission 5 ist im Spiel
- **WHEN** das Abschluss-Overlay von Mission 4 erscheint und eine weitere Mission folgt
- **THEN** steht dort nicht, dass die Geschichte zu Ende ist, sondern dass Neon der letzte Rang ist und es ohne Eile weitere Aufträge gibt, ohne deren Titel

#### Scenario: Ende von Mission 3
- **WHEN** das Abschluss-Overlay von Mission 3 erscheint
- **THEN** steht dort nicht mehr, dass die Geschichte vorerst endet
