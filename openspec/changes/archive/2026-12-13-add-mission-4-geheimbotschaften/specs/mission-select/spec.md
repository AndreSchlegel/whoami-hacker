# Spec Delta

## ADDED Requirements

### Requirement: Mission 4 in der Missionsauswahl
Sobald die Story-Schritte von Mission 4 im Spiel sind, SHALL Mission 4 „Geheimbotschaften“ nach Mission 3 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Flare, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2 enthalten. Netz-Befehle und Netzwerkkarte MUST NOT enthalten sein. Alles Weitere schaltet Mission 4 selbst frei.

#### Scenario: Start von Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** hat sie den Rang Flare, und das Terminal bietet `help`, `whoami`, `clear`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und `grep` an, aber weder einen Netz- noch einen Krypto-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Kiwi ist dort mit Prüfcode überprüfbar

### Requirement: Mission 4 ohne Lösungen aus Mission 1 bis 3
Der Startzustand von Mission 4 MUST NOT Lösungsmarker aus Mission 1, 2 oder 3 enthalten, auch nicht in Handbuch-Einträgen oder in Ausgaben freigeschalteter Befehle. Flags von Ethik-Wahlen aus Mission 3 MUST beim Direkteinstieg fehlen, sodass Nyx' Erinnerung entfällt.

#### Scenario: Mission 4 ohne Lösung von Mission 3
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** sind Pinnwand, Chat und Mail-Postfach leer, und weder Spielstand noch Handbuch enthalten `10.0.0.53`, `192.0.2.53` oder `cam-werkstatt`

#### Scenario: Keine Erinnerung ohne eigene Wahl
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** erinnert Nyx an keine Wahl aus Mission 3
