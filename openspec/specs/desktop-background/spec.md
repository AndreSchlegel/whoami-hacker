# desktop-background Specification

## Purpose

Lässt Spieler:innen den Hintergrund ihres Notebook-Desktops aus mehreren Neon-Varianten wählen, statisch oder ruhig animiert, ohne Lesbarkeit, Fotosensibilität, Datenschutz oder schwache Schulrechner zu gefährden.

## Requirements

### Requirement: Hintergrund wählen
Das Spiel SHALL mindestens vier Hintergründe für den Notebook-Desktop anbieten, darunter mindestens zwei statische und zwei animierte, einer davon mit Reaktion auf die Maus. Der Standard MUST der heutige statische Raster-Hintergrund sein. Ein Wechsel MUST sofort sichtbar sein, ohne Fortschritt zu verändern.

#### Scenario: Hintergrund wechseln
- **WHEN** die Spieler:in in den Einstellungen „Netz“ wählt
- **THEN** zeigt der Desktop das Partikel-Netz, und offene Fenster, Rang und Spielstand bleiben unverändert

#### Scenario: Neues Spiel
- **WHEN** eine Spieler:in ein neues Spiel beginnt und zum Desktop wechselt
- **THEN** zeigt der Desktop den Hintergrund „Raster“

### Requirement: Ruhige Animation ohne Blitze
Animierte Hintergründe MUST NOT flackern oder blitzen: Helligkeitswechsel eines Bereichs MUST unter 3 Hz bleiben, und die mittlere Helligkeit der Fläche MUST sich um weniger als 10 % pro Sekunde ändern, mit und ohne Mauseingabe. Bewegungen SHALL gleichmäßig und langsam sein.

#### Scenario: Langer Blick auf das Netz
- **WHEN** der Hintergrund „Netz“ eine Minute ohne Eingabe läuft
- **THEN** gibt es keinen Helligkeitssprung, und keine Linie oder kein Punkt blinkt auf

#### Scenario: Schnelle Mausbewegung
- **WHEN** die Spieler:in die Maus über dem Hintergrund „Netz“ schnell hin und her bewegt
- **THEN** bleiben Helligkeitswechsel unter 3 Hz, und die mittlere Helligkeit ändert sich um weniger als 10 % pro Sekunde

#### Scenario: Grenzwerte im Test
- **WHEN** der automatische Test jeden animierten Hintergrund 60 Sekunden simuliert, mit und ohne Mausbewegung
- **THEN** misst er keine Helligkeitswechsel ab 3 Hz und keine Änderung der mittleren Helligkeit ab 10 % pro Sekunde

### Requirement: Statisch ohne Effekte
Sind Effekte abgeschaltet oder ist im System „Bewegung reduzieren“ aktiv, MUST jeder animierte Hintergrund als ruhiges Standbild erscheinen und MUST NOT auf die Maus reagieren. Wird die Einstellung zurückgenommen, SHALL die Animation ohne Neuladen weiterlaufen.

#### Scenario: Effekte aus
- **WHEN** die Spieler:in mit dem Hintergrund „Netz“ die Effekte abschaltet
- **THEN** steht das Netz still und bewegt sich auch bei Mausbewegung nicht

### Requirement: Mausreaktion ist Zierde
Ein mausreaktiver Hintergrund SHALL nur auf Mausbewegungen über der Desktop-Fläche sanft reagieren (z. B. Linien zum Mauszeiger). Die Reaktion MUST NOT Klicks abfangen, Symbole oder Fenster verdecken oder für das Spielen nötig sein.

#### Scenario: Klick durch den Hintergrund
- **WHEN** die Spieler:in auf ein Desktop-Symbol über dem Partikel-Netz klickt
- **THEN** öffnet sich die App wie bei jedem anderen Hintergrund

### Requirement: Sparsam mit Rechenleistung
Animierte Hintergründe MUST höchstens 30 Bilder pro Sekunde zeichnen. Sie MUST pausieren, solange der Tab verborgen ist, und die Zahl der Elemente an die Fläche anpassen. Ist die gemessene Bildrate längere Zeit deutlich zu niedrig, SHALL der Hintergrund ohne Meldung im Spiel auf eine Sparstufe und danach auf ein Standbild wechseln. Die Einstellungen zeigen dann beim Hintergrund „Sparmodus aktiv“.

#### Scenario: Tab im Hintergrund
- **WHEN** die Spieler:in in einen anderen Browser-Tab wechselt
- **THEN** zeichnet der Hintergrund keine Bilder mehr, bis der Tab wieder sichtbar ist

#### Scenario: Schwacher Rechner
- **WHEN** der Hintergrund „Netz“ über mehrere Sekunden weniger als 15 Bilder pro Sekunde schafft
- **THEN** reduziert er die Zahl der Punkte und wechselt, wenn das nicht reicht, zu einem Standbild
- **AND** im Spiel erscheint keine Meldung, aber die Einstellungen zeigen „Sparmodus aktiv“

### Requirement: Lesbar auf jedem Hintergrund
Text und Bedienelemente auf dem Desktop MUST auf jedem Hintergrund die Kontrastwerte nach WCAG AA erreichen, gemessen gegen die hellste Farbe, die der Hintergrund zeichnen kann. Fenster MUST eigene, deckende Flächen haben.

#### Scenario: Symbolbeschriftung auf dem Netz
- **WHEN** eine Symbolbeschriftung über der hellsten Stelle des Hintergrunds „Netz“ liegt
- **THEN** hat sie mindestens das Kontrastverhältnis 4.5:1

### Requirement: Nur eigene Mittel
Hintergründe MUST ohne Fremdbibliothek, ohne Bilder oder Skripte von außen und ohne Netzwerkanfragen auskommen und MUST mit der bestehenden Content-Security-Policy funktionieren.

#### Scenario: Strenge CSP
- **WHEN** das gebaute Spiel mit seiner Content-Security-Policy läuft und „Datenstrom“ gewählt ist
- **THEN** läuft die Animation, und die Konsole meldet keinen CSP-Verstoß
