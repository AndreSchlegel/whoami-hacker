# Spec Delta

## ADDED Requirements

### Requirement: Notebook-Rahmen
Nach dem Wechsel vom Smartphone SHALL das Spiel den Desktop in einem Notebook-Rahmen zeigen (Display mit Rand und angedeuteter Unterseite), damit erkennbar ist, dass die Spieler:in jetzt am Notebook sitzt. Ist der Rahmen in den Einstellungen abgeschaltet, MUST der Desktop wie bisher die ganze Fläche füllen.

#### Scenario: Erster Desktop im Rahmen
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat und das Spiel zum Desktop wechselt
- **THEN** erscheint der Desktop im Notebook-Rahmen

#### Scenario: Rahmen abgeschaltet
- **WHEN** die Spieler:in den Rahmen in den Einstellungen abschaltet
- **THEN** füllt der Desktop sofort die ganze Fläche, und offene Fenster bleiben offen

### Requirement: Ruhiger Übergang zum Notebook
Beim Wechsel vom Smartphone zum Notebook SHALL das Notebook kurz (höchstens eine Sekunde) einblenden, ohne Blitz oder Flackern. Mit Effekte aus oder „Bewegung reduzieren“ MUST der Wechsel ohne Bewegung geschehen.

#### Scenario: Wechsel ohne Effekte
- **WHEN** Effekte abgeschaltet sind und das Spiel zum Notebook wechselt
- **THEN** erscheint das Notebook sofort ohne Animation

### Requirement: Alles im Display bedienbar
Mit Rahmen MUST alle Bedienelemente des Desktops vollständig innerhalb des Displays liegen und erreichbar sein: Fenster, Symbolraster, Taskleiste, Bedienungs-Tipps, Meldungen und Hilfe. Fenster MUST NOT über den Rand des Displays hinaus verschoben werden können.

#### Scenario: Dialoge im Display
- **WHEN** mit Rahmen der Einstellungsdialog oder das Abschluss-Overlay geöffnet ist
- **THEN** ist der Dialog vollständig sichtbar und per Tastatur bedienbar, und der Fokus bleibt darin

#### Scenario: Fenster an den Rand ziehen
- **WHEN** die Spieler:in ein Fenster bis über den rechten Rand des Displays zieht
- **THEN** bleibt das Fenster mit Titelleiste und Schließen-Knopf im Display

### Requirement: Platz bei kleinen Bildschirmen und großer Schrift
Bei einem Fenster von 1024 × 768 CSS-Pixeln SHALL das Display mit Rahmen mindestens 94 % der Breite und 90 % der Höhe einnehmen. Bei knapperem Platz oder der Schriftgröße „Sehr groß“ SHALL der Rahmen automatisch schmal werden; automatisch ausgeblendet MUST er nie werden. Auch dann MUST ein Fenster vollständig sichtbar sein und die Taskleiste alle Einträge zeigen.

#### Scenario: 1024 × 768 mit „Sehr groß“
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit Schriftgröße „Sehr groß“ und Rahmen läuft und die Spieler:in Mail öffnet
- **THEN** sind Fenster, Schließen-Knopf, alle Desktop-Symbole (notfalls per Scrollen) und die Taskleiste mit Rang vollständig sichtbar
