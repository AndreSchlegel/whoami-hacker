# game-settings Specification

## Purpose

Lässt Spieler:innen festlegen, wie viel Text, Hilfe und Herausforderung sie möchten und wie das Spiel dargestellt wird, ohne die Hauptstory aufzuspalten.

## Requirements

### Requirement: Spielstil wählen
Das Spiel SHALL beim Start eines neuen Spiels einen Spielstil abfragen: user (kurze Texte, frühe Hilfe, Befehle zum Anklicken), admin (Standard) oder root (ausführlichere Erklärungen, Hilfe nur auf Anfrage, Befehle werden getippt). Die Stile MUST mit neutralen Beschreibungen statt mit Alters- oder Schwierigkeitsangaben angeboten werden.

#### Scenario: Neues Spiel startet mit Stilauswahl
- **WHEN** eine Spieler:in ein neues Spiel beginnt
- **THEN** zeigt das Spiel die drei Spielstile mit je einer Ein-Satz-Beschreibung
- **AND** admin ist vorausgewählt

### Requirement: Spielstil jederzeit wechseln
Das Spiel SHALL den Spielstil jederzeit über die Einstellungen wechselbar machen, ohne Fortschritt zu verlieren. Die Hauptstory MUST in jedem Stil vollständig lösbar sein.

#### Scenario: Wechsel mitten in einer Mission
- **WHEN** eine Spieler:in während Mission 1 von root zu user wechselt
- **THEN** bleiben gesammelte Hinweise, Fortschritt und Rang erhalten
- **AND** folgende Texte und Hilfen richten sich nach dem neuen Stil

### Requirement: Stilwechsel vorschlagen
Das Spiel SHALL nach wiederholtem Hängenbleiben an einer Stelle einmalig vorschlagen, auf einen Stil mit mehr Hilfe zu wechseln. Die Spieler:in MUST den Vorschlag ablehnen können.

#### Scenario: Vorschlag nach Hängenbleiben
- **WHEN** eine Spieler:in im Stil root fünf erfolglose Versuche am selben Rätsel hatte
- **THEN** bietet Nyx im Chat einmalig an, auf admin zu wechseln
- **AND** bei Ablehnung bleibt der Stil unverändert und das Angebot erscheint für dieses Rätsel nicht erneut

### Requirement: Darstellung anpassen
Das Spiel SHALL Einstellungen für Schriftgröße (mindestens drei Stufen) und das Abschalten von Animations-, Glitch- und Flackereffekten anbieten. Ist im Betriebssystem „Bewegung reduzieren“ aktiv, MUST das Spiel Effekte standardmäßig abschalten.

#### Scenario: Effekte abschalten
- **WHEN** eine Spieler:in Effekte in den Einstellungen deaktiviert
- **THEN** zeigt das Spiel keine Glitch-, Flacker- oder Bewegungsanimationen mehr

#### Scenario: Systemeinstellung respektieren
- **WHEN** das Spiel auf einem System mit aktivierter Einstellung „Bewegung reduzieren“ zum ersten Mal startet
- **THEN** sind Effekte standardmäßig deaktiviert

### Requirement: Lesbarkeit
Alle Spieltexte MUST gegen ihren Hintergrund mindestens das Kontrastverhältnis nach WCAG AA erreichen, und Informationen MUST NOT ausschließlich über Farbe vermittelt werden.

#### Scenario: Status nicht nur über Farbe
- **WHEN** ein Login-Versuch fehlschlägt
- **THEN** wird das Ergebnis zusätzlich zur Farbe durch Text oder Symbol angezeigt

### Requirement: Notebook-Einstellungen
Die Einstellungen SHALL einen Abschnitt „Notebook“ enthalten: einen Schalter für den Notebook-Rahmen (standardmäßig an) und die Wahl des Desktop-Hintergrunds mit Name und kurzer Beschreibung je Variante. Animierte Varianten MUST als solche gekennzeichnet sein. Alles MUST per Tastatur bedienbar sein.

#### Scenario: Abschnitt öffnen
- **WHEN** die Spieler:in die Einstellungen öffnet
- **THEN** zeigt der Abschnitt „Notebook“ den Rahmen-Schalter und die Hintergründe, animierte mit dem Zusatz „bewegt“

#### Scenario: Hinweis bei Effekte aus
- **WHEN** Effekte abgeschaltet sind und die Spieler:in einen animierten Hintergrund wählt
- **THEN** sagt ein Hinweis, dass er ohne Effekte als Standbild erscheint

### Requirement: Eigener Avatar und eigene Farbe
Die Spieler:in SHALL für ihre Figur einen Avatar und eine Farbe aus einer festen Auswahl wählen können, bei der Wahl des Hackernamens und später jederzeit in den Einstellungen. Zur Auswahl stehen gezeichnete Bilder (Symbole, Dinge und Tiere) und eine Initiale aus dem Hackernamen. Bild und Farbe MUST als zwei getrennte Gruppen mit eigener sichtbarer Überschrift erscheinen. Hochladen von Bildern, eigene Zeichen oder Gesichter von Menschen MUST NOT möglich sein. Die Farben erfüllen dieselben Regeln wie die Figurenfarben.

#### Scenario: Auswahl per Tastatur
- **WHEN** die Spieler:in in der Namenswahl mit den Pfeiltasten durch die Avatare geht und einen wählt
- **THEN** zeigt die Vorschau den gewählten Avatar in der gewählten Farbe, und ihre Nachrichten im Chat tragen ihn

#### Scenario: Später ändern
- **WHEN** die Spieler:in in den Einstellungen eine andere Farbe wählt
- **THEN** tragen alle eigenen Nachrichten im Chat sofort die neue Farbe

#### Scenario: Standard
- **WHEN** die Spieler:in nichts auswählt
- **THEN** gilt die Initiale aus dem Hackernamen in der Standardfarbe
