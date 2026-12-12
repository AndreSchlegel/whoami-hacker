# Spec Delta

## ADDED Requirements

### Requirement: Mission 3 in der Missionsauswahl
Sobald die Story-Schritte von Mission 3 im Spiel sind, SHALL Mission 3 „Wege durchs Netz“ in der Auswahl nach Mission 2 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Glow, den Desktop, Mail, Handbuch und Terminal sowie die Befehle aus Mission 1 und 2 enthalten (`help`, `whoami`, `clear`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`). Chat, Browser, Pinnwand, Bericht, Dateien, Teamseite und Netzwerkkarte schaltet Mission 3 selbst frei.

#### Scenario: Start von Mission 3
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** hat sie den Rang Glow, und das Terminal bietet die Befehle aus Mission 1 und 2 an, aber noch keinen Netzwerk-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 3 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Pixel und Raptor sind dort mit Prüfcode überprüfbar

### Requirement: Mission 3 ohne Lösungen aus Mission 1 und 2
Der Startzustand von Mission 3 MUST NOT Lösungsmarker aus Mission 1 oder 2 enthalten, etwa das Passwort aus Mission 1 und seine Bestandteile, die PID oder den Ordner des Schummel-Programms oder die Namen der Lösungsdateien. Auch Handbuch-Einträge im Startzustand nicht. Flags von Ethik-Wahlen aus Mission 2 MUST beim Direkteinstieg fehlen, sodass Nyx' Erinnerung entfällt.

#### Scenario: Mission 3 ohne Lösung von Mission 2
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** sind Pinnwand, Chat und Mail-Postfach leer, und weder Spielstand noch Handbuch enthalten `3170`, `.skingen` oder `Probleme.txt`

#### Scenario: Keine Erinnerung ohne eigene Wahl
- **WHEN** die Spieler:in Mission 3 direkt startet und den Auftrag annimmt
- **THEN** erinnert Nyx an keine Wahl aus Mission 2
