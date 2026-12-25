# chat-presentation Specification

## Purpose

Macht den Chat lesbar: Man erkennt auf einen Blick, wer schreibt, wann in der Spielwelt etwas passiert ist und zu welcher Mission ein Abschnitt gehört. Es gibt keine echten Zeiten und keinen Zeitdruck.

## Requirements

### Requirement: Avatar und Akzentfarbe je Figur
Jede Figur, die im Chat schreibt (Nyx, Raptor, Pixel, Kiwi, Ayla, Frau Demir, Herr Okafor und die eigene Figur), SHALL einen kleinen Avatar und eine Akzentfarbe haben. Avatare MUST als eingebettete Symbol- oder Initialen-Grafik ohne externe Dateien umgesetzt sein und MUST NOT Gesichter echter Menschen zeigen. Der Avatar ist für Screenreader verborgen, weil der Name daneben steht.

#### Scenario: Raptor schreibt
- **WHEN** Raptor in Mission 2 eine Nachricht schickt
- **THEN** stehen über der Nachricht Raptors Avatar und der Name „Raptor“ in Raptors Akzentfarbe

### Requirement: Unterscheidbare Farben ohne Kollision
Die Akzentfarben der Figuren MUST auch bei Rot-Grün- und Blau-Gelb-Schwäche paarweise unterscheidbar sein. Als Namensfarbe MUST jede mindestens 4,5:1 Kontrast zur Chat-Fläche erreichen. Sie MUST sich von den Farben der Hervorhebung, der Warn- und Fehlerfarbe und der Akzentfarbe für fremde Rechner unterscheiden. Farbe MUST NOT die einzige Unterscheidung sein: Name und Avatar stehen immer dabei.

#### Scenario: Farben geprüft
- **WHEN** der automatische Test die Figurenfarben unter simulierter Protanopie, Deuteranopie und Tritanopie vergleicht und ihren Kontrast misst
- **THEN** liegen alle Paare über dem festgelegten Mindestabstand, alle Namen bei mindestens 4,5:1, und keine Farbe gleicht einer Reizfarbe

### Requirement: Folgen derselben Person gruppiert
Schreibt dieselbe Person mehrere Nachrichten hintereinander, SHALL der Chat Avatar und Name nur über der ersten zeigen und die folgenden als Gruppe darunter stellen. Für Screenreader MUST jede Nachricht trotzdem ihre Absender:in nennen.

#### Scenario: Zwei Nachrichten von Nyx
- **WHEN** Nyx zwei Nachrichten nacheinander schickt
- **THEN** stehen Avatar und Name einmal über beiden, und der Screenreader liest bei jeder „Nyx:“ vor

### Requirement: Wer ist im Chat
Die Kopfzeile des NEON-Chats SHALL dauerhaft die Avatare und Namen aller Figuren zeigen, die in der Unterhaltung geschrieben haben. Aufgeklappt MUST sie zu jeder NEON-Figur den Prüfcode und einen Knopf „Auf der Teamseite prüfen“ zeigen, der die Teamseite im Browser öffnet. Ein Klick auf einen Namen im Verlauf SHALL dasselbe Profil öffnen und den Fokus auf diese Person setzen. Gehört sie nicht zu NEON, steht das dort. Wer nicht geschrieben hat, erscheint nicht.

#### Scenario: Kiwi prüfen
- **WHEN** die Spieler:in in Mission 4 die Kopfzeile aufklappt und bei Kiwi „Auf der Teamseite prüfen“ wählt
- **THEN** öffnet der Browser die NEON-Teamseite, wo Kiwi mit demselben Prüfcode steht

### Requirement: Fake-Konto kopiert den Avatar
Das Fake-Konto „Nyx_offiziell“ im Prolog SHALL Avatar und Farbe von Nyx nachahmen, so wie echte Fake-Konten es tun. Nur Name und Prüfcode unterscheiden sich. Ein Avatar MUST NOT im Spiel als Beweis für Echtheit dargestellt werden.

#### Scenario: Fake im Prolog
- **WHEN** die Nachricht von „Nyx_offiziell“ ankommt
- **THEN** trägt sie dasselbe Avatar-Symbol wie Nyx, und nur Name und Prüfcode zeigen den Unterschied

### Requirement: Zeit in der Spielwelt
Der Chat SHALL bei jedem Wechsel der Spielzeit eine Trennzeile im Format „Tag <n> · <hh:mm>“ zeigen. Die Spielzeit kommt fest aus dem Inhalt je Story-Beat. Echte Uhrzeiten, Daten, „zuletzt online“, Lesebestätigungen, Countdowns oder Angaben wie „vor 5 Minuten“ MUST NOT erscheinen, und keine echte Zeit wird dafür gespeichert.

#### Scenario: Neuer Abschnitt
- **WHEN** in Mission 2 nach dem Auftrag Nyx' erste Nachricht kommt
- **THEN** steht davor eine Trennzeile wie „Tag 3 · 16:20“ aus dem Inhalt

#### Scenario: Keine echte Zeit
- **WHEN** der automatische Test Spielstand und Chat nach Uhrzeiten durchsucht
- **THEN** stammt jede angezeigte Zeit aus den Inhaltsdateien, und der Spielstand enthält kein neues Zeitfeld

### Requirement: Missionstrenner im Verlauf
Beginnt im Chat eine neue Mission, SHALL eine Trennzeile „Mission <n> · <Titel>“ bzw. „Prolog“ erscheinen. Sie MUST als Überschrift ausgezeichnet sein, damit Screenreader im Verlauf von Mission zu Mission springen können. Die Zuordnung einer Nachricht zur Mission MUST aus dem Inhalt abgeleitet werden, ohne neues Speicherfeld.

#### Scenario: Mission 3 beginnt
- **WHEN** die Spieler:in den Auftrag von Mission 3 annimmt und Nyx schreibt
- **THEN** steht davor die Überschrift „Mission 3 · Wege durchs Netz“

### Requirement: Frühere Missionen zuklappen
Jeder Missionsabschnitt im Chat SHALL sich wie die Gruppen der Pinnwand auf- und zuklappen lassen. Beim Öffnen des Chats MUST der Abschnitt der aktuellen Mission aufgeklappt sein und frühere zugeklappt. Der Zustand MUST NOT gespeichert werden. Eine Nachricht mit offener Wahl MUST immer in einem aufgeklappten Abschnitt stehen.

#### Scenario: Chat in Mission 3
- **WHEN** die Spieler:in in Mission 3 den Chat öffnet
- **THEN** sind „Prolog“ bis „Mission 2“ zugeklappt mit der Zahl ihrer Nachrichten in der Überschrift, und „Mission 3“ ist offen

### Requirement: Keine Zusatzlast beim Lesen
Trennzeilen, Zeitangaben, Namen und Kopfzeile MUST NOT zum Lesebudget der Missionen zählen und MUST NOT neue Story-Inhalte enthalten.

#### Scenario: Lesebudget
- **WHEN** der automatische Test das Lesebudget von Mission 2 bis 4 zählt
- **THEN** ist das Ergebnis dasselbe wie ohne Trennzeilen
