# Spec Delta

## MODIFIED Requirements

### Requirement: Künftige Ränge ohne Spoiler
Für noch nicht erreichte Ränge MUST NOT die Übersicht Rätsel, Lösungen, Figuren, Werkzeuge oder Befehle der kommenden Missionen nennen. Die Meilensteine SHALL fest hinterlegt sein, unabhängig davon, ob die zugehörige Mission schon im Spiel ist: Signal „wenn du den Kodex annimmst“, Spark „nach Mission 1“, Glow „nach Mission 2“, Flare „nach Mission 3“, Neon „nach Mission 4“.

#### Scenario: Ränge ohne geplante Mission
- **WHEN** die Spieler:in die Übersicht öffnet
- **THEN** nennt die Übersicht bei Flare „nach Mission 3“ und bei Neon „nach Mission 4“

#### Scenario: Mission 2 noch nicht erschienen
- **WHEN** die Spieler:in mit Rang Spark die Übersicht öffnet und Mission 2 noch nicht im Spiel ist
- **THEN** nennt die Übersicht bei Glow trotzdem „nach Mission 2“

#### Scenario: Flare vor Mission 3
- **WHEN** die Spieler:in mit Rang Glow die Übersicht öffnet
- **THEN** nennt sie bei Flare nur „nach Mission 3“ und keine Werkzeuge, Befehle oder Figuren

#### Scenario: Neon vor Mission 4
- **WHEN** die Spieler:in mit Rang Flare die Übersicht öffnet
- **THEN** nennt sie bei Neon nur „nach Mission 4“ und keine Werkzeuge, Befehle oder Figuren

## ADDED Requirements

### Requirement: Aufstieg nach Mission 4
Mit dem Abschluss von Mission 4 SHALL die Spieler:in zum Rang Neon aufsteigen. Die Anzeige MUST die in Mission 4 dazugewonnenen Werkzeuge nennen: das Kryptolabor sowie die Befehle `caesar`, `haeufigkeit`, `pruefsumme` und `entschluessele`.

#### Scenario: Aufstieg zu Neon
- **WHEN** die Spieler:in den Bericht von Mission 4 abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt das Abschluss-Overlay den Rang Neon mit den neuen Werkzeugen
- **AND** auf dem Desktop steht „Rang: Neon“

### Requirement: Höchster Rang ohne Druck
Mit Neon SHALL die Rangübersicht alle fünf Ränge als erreicht zeigen und in neutralem Ton sagen, dass das die ganze Reihe ist. Sie MUST NOT einen weiteren Rang, einen „Prestige“-Zähler, Wiederholungsbelohnungen oder eine Aufforderung zum Weiterspielen zeigen.

#### Scenario: Übersicht mit Neon
- **WHEN** die Spieler:in mit Rang Neon die Rangübersicht öffnet
- **THEN** ist Neon mit „Dein Rang“ markiert, alle Ränge zeigen ihre Freischaltungen, und es gibt keinen Hinweis auf weitere Ränge oder Belohnungen

### Requirement: Ausblick nach dem MVP ohne Druck
Das Abschluss-Overlay von Mission 4 SHALL sagen, dass die Geschichte bis hierhin zu Ende ist und jede Mission über „Mission wählen“ wiederholt werden kann, auch in einem anderen Stil. Es MUST NOT ein Datum, das Wort „bald“, eine Vorschau auf künftige Missionen oder einen Countdown enthalten. Der Hinweis „Hier endet die Geschichte vorerst“ MUST am Ende von Mission 3 entfallen.

#### Scenario: Ausblick lesen
- **WHEN** das Abschluss-Overlay von Mission 4 erscheint
- **THEN** enthält es den Hinweis auf „Mission wählen“ und keines der Wörter „bald“ oder „demnächst“

#### Scenario: Ende von Mission 3
- **WHEN** das Abschluss-Overlay von Mission 3 erscheint
- **THEN** steht dort nicht mehr, dass die Geschichte vorerst endet
