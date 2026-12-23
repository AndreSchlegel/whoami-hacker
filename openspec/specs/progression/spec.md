# progression Specification

## Purpose

Macht Fortschritt im Kollektiv NEON über Ränge und Freischaltungen sichtbar. Dabei kommen bewusst keine Dark Patterns wie Streaks, Zeitdruck oder künstliche Verknappung zum Einsatz.

## Requirements

### Requirement: Ränge
Das Spiel SHALL die Ränge Signal, Spark, Glow, Flare und Neon in dieser Reihenfolge führen. Der aktuelle Rang MUST auf dem Desktop sichtbar sein.

#### Scenario: Erster Rang
- **WHEN** die Spieler:in im Prolog den Kodex annimmt
- **THEN** erhält sie den Rang Signal und er erscheint auf dem Desktop

### Requirement: Aufstieg durch Können
Ein Rangaufstieg SHALL an das Lösen eines Story-Meilensteins gebunden sein, nicht an Spielzeit, und MUST mit einer kurzen Zeremonie und dem Freigeschalteten angezeigt werden. Am Ende von Mission 1 MUST die Zeremonie in einem einzigen Abschluss-Overlay stehen, das außerdem den Export-Code und die Pause enthält.

Das Abschluss-Overlay der Missionen 1 bis 4 SHALL sichtbar nur eine Bühne mit Rangzeichen, Rangname und Signet der Mission zeigen, einen Satz mit der eigenen Entscheidung (sofern eine gespeichert ist), drei Merkbilder „Das nimmst du mit“ mit je höchstens zehn Wörtern, den Satz zum Speichern, die Pause und den Knopf zum Schließen. „Neue Werkzeuge“ und „Spielstand sichern“ SHALL anfangs zugeklappt sein; konnte der Browser den Stand nicht speichern, MUST „Spielstand sichern“ aufgeklappt sein. Bei 1280 × 800 und Schrift „Normal“ MUST das zugeklappte Overlay ohne Scrollen passen. Alle Texte, auch die zugeklappten, MUST im Lesebudget der Mission zählen; ausgenommen bleibt das Feld mit dem Export-Code.

#### Scenario: Aufstieg nach Mission 1
- **WHEN** die Spieler:in Mission 1 abschließt
- **THEN** steigt sie zum Rang Spark auf
- **AND** ein einziges Abschluss-Overlay nennt den Rang, was mit dem Rang neu verfügbar ist, den Export-Code und die Pause

#### Scenario: Eigene Entscheidung
- **WHEN** die Spieler:in in Mission 2 um Zustimmung gebeten hat und das Abschluss-Overlay erscheint
- **THEN** nennt ein Satz genau diese Entscheidung, ohne frühere Versuche vorzuhalten

#### Scenario: Merkbild nachlesen
- **WHEN** die Spieler:in ein Merkbild wählt, dessen Handbuch-Eintrag freigeschaltet ist
- **THEN** öffnet sich der Eintrag über dem Abschluss, und Escape führt zum Merkbild zurück, ohne die Mission abzuschließen

#### Scenario: Nichts gespeichert
- **WHEN** der Browser den Stand nicht speichern konnte
- **THEN** ist „Spielstand sichern“ aufgeklappt, und der Satz zum Speichern sagt das

#### Scenario: Abschluss per Tastatur
- **WHEN** das Abschluss-Overlay erscheint
- **THEN** liegt der Fokus im Fenster, und der Knopf zum Schließen ist mit Tab und Enter erreichbar

### Requirement: Keine Sucht-Mechaniken
Das Spiel MUST NOT Tagesbelohnungen, Streaks, Countdown-Timer, Verlust bei Inaktivität, Benachrichtigungen außerhalb des Spiels oder zufällige Belohnungen einsetzen.

#### Scenario: Pause nach Missionsende
- **WHEN** die Spieler:in eine Mission abschließt
- **THEN** bietet das Spiel im Abschluss-Overlay eine natürliche Pause an, ohne einen Cliffhanger-Zwang oder einen Countdown bis zur nächsten Mission

### Requirement: Rangübersicht
Ein Klick auf die Rang-Anzeige in der Taskleiste SHALL eine Übersicht öffnen, die alle Ränge Signal, Spark, Glow, Flare und Neon in dieser Reihenfolge zeigt. Der aktuelle Rang MUST mit Text markiert sein (z. B. „Dein Rang“), nicht nur über Farbe. Die Übersicht MUST per Tastatur erreichbar, bedienbar und schließbar sein. Jeder Rang SHALL sein Rangzeichen tragen, dasselbe wie im Abschluss-Overlay; die fünf Zeichen wachsen aus einem gemeinsamen Punkt. Noch nicht erreichte Ränge zeigen es als ruhige Linie ohne Schein und ohne Schloss.

#### Scenario: Übersicht öffnen
- **WHEN** die Spieler:in mit Rang Spark auf „Rang: Spark“ in der Taskleiste klickt
- **THEN** öffnet sich die Rangübersicht mit allen fünf Rängen
- **AND** Spark ist mit „Dein Rang“ markiert

#### Scenario: Nur Tastatur
- **WHEN** die Spieler:in die Rang-Anzeige mit Tab erreicht und Enter drückt
- **THEN** öffnet sich die Übersicht mit dem Fokus darin, und Escape schließt sie und setzt den Fokus zurück auf die Rang-Anzeige

### Requirement: Meilenstein und Freischaltungen je Rang
Die Rangübersicht SHALL zu jedem Rang in einem Satz den Story-Meilenstein nennen, mit dem man ihn erhält (z. B. „nach Mission 2“). Für erreichte Ränge MUST sie zusätzlich nennen, was der Rang freigeschaltet hat; die Angaben stammen aus derselben Quelle wie die Aufstiegs-Anzeige.

#### Scenario: Erreichter Rang
- **WHEN** die Spieler:in mit Rang Spark die Übersicht öffnet
- **THEN** nennt sie bei Spark „nach Mission 1“ und das Terminal mit den Befehlen help, whoami und clear

#### Scenario: Künftiger Rang
- **WHEN** die Spieler:in mit Rang Spark die Übersicht öffnet
- **THEN** nennt sie bei Glow nur den Meilenstein „nach Mission 2“ und keine Werkzeuge oder Lösungen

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

### Requirement: Übersicht ohne Druck
Die Rangübersicht MUST NOT Fortschrittsbalken, Prozentwerte, Zähler bis zum nächsten Rang, Texte wie „nur noch …“, Countdowns, Belohnungsversprechen oder gesperrt wirkende, lockende Symbole zeigen. Sie SHALL in neutralem Ton sagen, dass Ränge mit der Geschichte kommen und es kein Zeitlimit gibt.

#### Scenario: Kein Druck
- **WHEN** die Spieler:in die Rangübersicht öffnet
- **THEN** enthält sie keinen Fortschrittsbalken, keine Prozentangabe und keinen Text mit „nur noch“
- **AND** ein Satz sagt, dass Ränge mit der Geschichte kommen und man sich Zeit lassen kann

### Requirement: Aufstieg nach Mission 2
Mit dem Abschluss von Mission 2 SHALL die Spieler:in zum Rang Glow aufsteigen. Die Anzeige MUST die in Mission 2 dazugewonnenen Werkzeuge nennen (Dateien-App sowie die Befehle `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und, falls freigeschaltet, `grep`).

#### Scenario: Aufstieg zu Glow
- **WHEN** die Spieler:in den Bericht von Mission 2 abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt das Abschluss-Overlay den Rang Glow mit den neuen Werkzeugen
- **AND** auf dem Desktop steht „Rang: Glow“

### Requirement: Aufstieg nach Mission 3
Mit dem Abschluss von Mission 3 SHALL die Spieler:in zum Rang Flare aufsteigen. Die Anzeige MUST die in Mission 3 dazugewonnenen Werkzeuge nennen: die Netzwerkkarte sowie die Befehle `ipconfig`, `ping`, `router`, `scan`, `nslookup` und `traceroute`.

#### Scenario: Aufstieg zu Flare
- **WHEN** die Spieler:in den Bericht von Mission 3 abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt das Abschluss-Overlay den Rang Flare mit den neuen Werkzeugen
- **AND** auf dem Desktop steht „Rang: Flare“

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
