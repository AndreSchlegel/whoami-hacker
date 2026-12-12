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
