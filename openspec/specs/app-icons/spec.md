# app-icons Specification

## Purpose

Jede App hat ein eigenes, lokal gebündeltes Linien-Symbol in einer von fünf Farbgruppen, das auf Desktop, im Fenstertitel und in der Taskleiste gleich erscheint. Die Symbole leuchten ruhig, sind dekorativ für Screenreader und bleiben klar vom Hinweis-Glow unterscheidbar.

## Requirements

### Requirement: Ein Symbol für jede App
Das Spiel SHALL für jede App auf Smartphone und Desktop ein eigenes Symbol aus einem einheitlichen Symbolsatz zeigen, auch für Passwort-Manager und Lexikon: schlichte Linienzeichnungen in gleicher Strichstärke, auf jedem Betriebssystem gleich dargestellt. Emoji oder Schriftzeichen als App-Symbole MUST NOT mehr vorkommen. Kommt eine neue App hinzu, MUST sie ein Symbol aus demselben Satz bekommen, bevor sie freigeschaltet werden kann.

#### Scenario: Alle Apps haben ein Symbol
- **WHEN** der automatische Test für jede App, die das Spiel kennt, das Symbol rendert
- **THEN** liefert jede App ein Liniensymbol, und kein Symbol besteht aus Emoji oder Schriftzeichen

#### Scenario: Kein Motiv doppelt
- **WHEN** der automatische Test die Symbole aller Apps vergleicht
- **THEN** tragen nur Browser auf Smartphone und Notebook dasselbe Motiv, alle anderen Apps ein eigenes

#### Scenario: Gleiche App, gleiches Symbol
- **WHEN** die Spieler:in den Browser im Prolog auf dem Smartphone und später auf dem Notebook sieht
- **THEN** tragen beide dasselbe Globus-Symbol

### Requirement: Symbole für Geräte und Dateien
Geräte in der Netzwerkkarte sowie Ordner, Dateien und gesperrte Ordner in der App „Dateien“ SHALL Linien-Symbole aus demselben Satz tragen, in Textfarbe und ohne Schein. Emoji MUST NOT dafür verwendet werden. „Gesperrt“ MUST zusätzlich als Text für Hilfstechnik vorhanden sein.

#### Scenario: Gesperrter Ordner
- **WHEN** die App „Dateien“ einen gesperrten Ordner zeigt
- **THEN** trägt er ein Schloss-Symbol statt des Ordner-Symbols, und ein Screenreader liest „gesperrt“

### Requirement: Symbole an Desktop, Fenstertitel und Taskleiste
Das Symbol einer App SHALL auf dem Desktop, im Titel ihres Fensters, auf ihrem Fensterknopf in der Taskleiste und in der Liste des Überlaufknopfs „+N“ erscheinen. Der App-Name MUST an diesen Stellen als Text sichtbar bleiben, außer im Symbol-Modus der Taskleiste.

#### Scenario: Fenster der App zuordnen
- **WHEN** die Spieler:in Terminal und Dateien öffnet
- **THEN** tragen beide Fenstertitel und beide Fensterknöpfe in der Taskleiste das Symbol der jeweiligen App vor dem Namen

#### Scenario: Smartphone im Prolog
- **WHEN** der Prolog am Smartphone beginnt
- **THEN** zeigen die Apps Nachrichten, Browser und NEON Symbole aus demselben Satz wie der Desktop

#### Scenario: Gleich in jedem Spielstil
- **WHEN** die Spieler:in zwischen user, admin und root wechselt
- **THEN** bleiben Symbole, Farben und Schein auf Desktop, Fenstertiteln und Taskleiste unverändert

### Requirement: Symbol-Modus der Taskleiste erkennbar
Zeigen die Fensterknöpfe bei Platzmangel nur ihr Symbol (task-display „Platz in der Taskleiste“), MUST der App-Name zugänglicher Name und Tooltip jedes Knopfs bleiben. Jeder Knopf MUST das Linien-Symbol seiner App in Gruppenfarbe tragen, sodass sich die Fenster an Form und Farbe unterscheiden lassen.

#### Scenario: Viele Fenster bei „Sehr groß“
- **WHEN** bei 1024 × 768 mit „Sehr groß“ so viele Fenster offen sind, dass die Fensterknöpfe nur noch ihr Symbol zeigen
- **THEN** trägt jeder Knopf das Symbol seiner App, heißt für Screenreader weiter wie die App, und die Fenster in der Liste „+N“ zeigen Symbol und Namen

### Requirement: Symbole sind für Screenreader stumm
Symbole SHALL rein dekorativ sein. Jedes Symbol MUST für Hilfstechnik verborgen und nicht fokussierbar sein. Zugängliche Namen von Desktop-Symbolen, Fenstern, Fensterknöpfen und Schließen-Knöpfen MUST gleich bleiben, also App-Name sowie gegebenenfalls „neu“ bzw. die Zahl ungelesener Nachrichten.

#### Scenario: Fenstertitel mit Screenreader
- **WHEN** ein Screenreader das geöffnete Mail-Fenster ansagt
- **THEN** lautet sein Name „Mail“, ohne Zusatz durch das Symbol

#### Scenario: Taskleiste mit Screenreader
- **WHEN** der automatische Test den Fensterknopf des Terminals in der Taskleiste sucht
- **THEN** findet er einen Knopf mit genau dem Namen „Terminal“, und das Symbol darin ist verborgen

### Requirement: Neon-Farben in Gruppen
Jedes App-Symbol SHALL in der Neon-Farbe seiner Gruppe erscheinen: Kommunikation, Web, Wissen, Werkzeuge oder Sicherheit. Die Farben MUST sich von den Farben für Hinweise (Warnfarbe), Fehler und fremde Geräte unterscheiden. Jede Symbolfarbe MUST gegen jede Fläche, auf der das Symbol steht, mindestens das Kontrastverhältnis 3:1 erreichen. Farbe MUST NOT die einzige Information sein. Der App-Name steht immer daneben.

#### Scenario: Kontrast geprüft
- **WHEN** der automatische Test jede Gruppenfarbe gegen die Flächen von Desktop-Kachel, Smartphone-Kachel, Titelleiste und Taskleiste rechnet
- **THEN** liegt jedes Verhältnis bei mindestens 3:1

#### Scenario: Keine Verwechslung mit dem fremden Gerät
- **WHEN** die Spieler:in mit einem fremden Rechner verbunden ist und das Terminal-Fenster dessen Akzent trägt
- **THEN** behält das Terminal-Symbol seine Gruppenfarbe, und keine Gruppenfarbe gleicht der Akzentfarbe für fremde Geräte

### Requirement: Ruhiger Linien-Glow
App-Symbole SHALL einen schwachen Neon-Schein nur an ihren Linien tragen. Der Schein MUST NOT animiert sein, pulsieren oder sich bei Hervorhebung, Mauszeiger oder Fokus verändern. Sind Effekte abgeschaltet, MUST das Symbol ohne Schein in seiner Farbe erscheinen. Bei „Bewegung reduzieren“ SHALL der ruhende Schein bleiben, denn er ist keine Bewegung. Bediensymbole ohne eigene App (Hilfe, Gerät, Bericht verfassen) MUST NOT leuchten.

#### Scenario: Effekte aus
- **WHEN** die Spieler:in die Effekte in den Einstellungen abschaltet
- **THEN** zeigen alle Symbole sofort ihre Farbe ohne Schein

#### Scenario: Keine Bewegung
- **WHEN** der automatische Test die Stilregeln der Symbole ausliest
- **THEN** enthalten sie keine Animation und keinen Übergang

#### Scenario: Hilfe-Knopf leuchtet nicht
- **WHEN** in der Taskleiste der Hilfe-Knopf mit seinem Symbol erscheint
- **THEN** hat das Symbol die Farbe des Knopftexts und keinen Schein

### Requirement: Hoher Kontrast des Systems
Ist im Betriebssystem ein Modus mit erzwungenen Farben aktiv (z. B. Kontrastdesign unter Windows), SHALL jedes Symbol die Systemtextfarbe seines Knopfs übernehmen, ohne Schein, und die Symbolkachel MUST eine sichtbare Systemrahmenfarbe tragen.

#### Scenario: Kontrastdesign
- **WHEN** das Spiel mit erzwungenen Farben läuft
- **THEN** sind alle Symbole in der Systemtextfarbe ohne Schein zu sehen, und jede Kachel hat einen sichtbaren Rahmen

### Requirement: Nur eigene Mittel für Symbole
Symbole MUST ohne Netzwerkanfrage, ohne externe Schrift, ohne externe Bilddatei und ohne neue Laufzeitbibliothek auskommen und mit der unveränderten Content-Security-Policy funktionieren. Die Symbole SHALL eigene Zeichnungen des Projekts sein, sodass keine fremde Lizenz eine Namensnennung im Spiel verlangt.

#### Scenario: Gebautes Spiel mit strenger CSP
- **WHEN** das gebaute Spiel mit seiner Content-Security-Policy läuft und der Desktop mit allen Apps erscheint
- **THEN** sind alle Symbole sichtbar, und die Konsole meldet keinen CSP-Verstoß und keine Netzwerkanfrage

#### Scenario: Keine fremden Quellen im Build
- **WHEN** der automatische Test Symbole, Stylesheet und CSP prüft
- **THEN** enthalten Symbole keine Verweise und keine Adressen, das Stylesheet kein `@import`, kein `@font-face` und keine externe `url()`, und die CSP gleicht wörtlich der bisherigen
