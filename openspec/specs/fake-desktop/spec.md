# fake-desktop Specification

## Purpose

Stellt die Spielwelt als simuliertes Smartphone und simulierten Desktop dar. Apps werden im Verlauf der Story freigeschaltet, damit App-Nutzer:innen den Umgang mit Fenstern Schritt für Schritt lernen.

## Requirements

### Requirement: Smartphone als vertrauter Einstieg
Das Spiel SHALL den Prolog auf einem simulierten Smartphone darstellen, das mit Maus und Tastatur bedient wird und Apps im Vollbild öffnet.

#### Scenario: Prolog beginnt am Smartphone
- **WHEN** eine Spieler:in ein neues Spiel nach der Stilauswahl beginnt
- **THEN** erscheint ein Smartphone-Bildschirm mit einer Benachrichtigung, die zum ersten Schritt führt

### Requirement: Wechsel zum Hacker-Laptop
Das Spiel SHALL nach dem Prolog storygetrieben auf einen simulierten Desktop wechseln und dessen Bedienung schrittweise einführen: zuerst ein einzelnes Fenster, dann mehrere.

#### Scenario: Erster Desktop
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat
- **THEN** erscheint der Desktop nur mit den Apps Mail und Handbuch und einem Hinweis, wie man die Mail öffnet

### Requirement: Fenster bedienen
Der Desktop SHALL Apps in Fenstern öffnen, die man in den Vordergrund holen, verschieben und schließen kann. Alle Bedienschritte MUST auch per Tastatur möglich sein.

#### Scenario: Zwei Fenster nebeneinander
- **WHEN** die Spieler:in Browser und Pinnwand nacheinander öffnet
- **THEN** sind beide Fenster sichtbar und das zuletzt angeklickte liegt vorne

#### Scenario: Tastaturbedienung
- **WHEN** die Spieler:in nur die Tastatur benutzt
- **THEN** kann sie Apps öffnen, zwischen Fenstern wechseln und Fenster schließen

### Requirement: Apps freischalten
Apps SHALL erst sichtbar werden, wenn die Story sie freischaltet. Eine neu freigeschaltete App MUST deutlich markiert werden, bis sie zum ersten Mal geöffnet wird: mit der Textmarkierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight`.

#### Scenario: Neue App erscheint
- **WHEN** Nyx im Story-Verlauf die Pinnwand freischaltet
- **THEN** erscheint ihr Symbol auf dem Desktop mit einer „Neu“-Markierung und dem Hervorhebungsrahmen

#### Scenario: Neue App am Smartphone
- **WHEN** im Prolog die NEON-App auf dem Smartphone freigeschaltet wird
- **THEN** trägt ihr Symbol die „Neu“-Markierung und den Hervorhebungsrahmen, bis sie geöffnet wird

### Requirement: Nur Geräte mit Tastatur
Das Spiel SHALL auf Bildschirmen, die schmaler als 1024 CSS-Pixel sind, einen freundlichen Hinweis zeigen, dass es für PC oder Laptop mit Tastatur gedacht ist. Weiterspielen MUST trotzdem möglich bleiben.

#### Scenario: Aufruf auf schmalem Bildschirm
- **WHEN** das Spiel in einem 800 CSS-Pixel breiten Fenster geöffnet wird
- **THEN** zeigt es den Hinweis auf PC/Laptop mit der Option „Trotzdem weiter“

### Requirement: NEON-Chat
Der Desktop SHALL einen Chat mit Nyx enthalten, der Nachrichten der Reihe nach mit Tipp-Animation zeigt. Antworten der Spieler:in MUST über Auswahlknöpfe erfolgen.

#### Scenario: Antwort auswählen
- **WHEN** Nyx eine Frage mit zwei Antwortmöglichkeiten stellt
- **THEN** zeigt der Chat zwei Knöpfe, und die gewählte Antwort erscheint als Nachricht der Spieler:in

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
