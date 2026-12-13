# Spec Delta

## MODIFIED Requirements

### Requirement: Mission 3 in der Missionsauswahl
Sobald die Story-Schritte von Mission 3 im Spiel sind, SHALL Mission 3 „Wege durchs Netz“ in der Auswahl nach Mission 2 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Glow, den Desktop, Mail, Handbuch und Terminal sowie die Befehle aus Mission 1 und 2 enthalten (`help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`). Chat, Browser, Pinnwand, Bericht, Dateien, Passwort-Manager, Teamseite und Netzwerkkarte schaltet Mission 3 selbst frei.

#### Scenario: Start von Mission 3
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** hat sie den Rang Glow, und das Terminal bietet die Befehle aus Mission 1 und 2 an, aber noch keinen Netzwerk-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 3 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Pixel und Raptor sind dort mit Prüfcode überprüfbar

### Requirement: Mission 4 in der Missionsauswahl
Sobald die Story-Schritte von Mission 4 im Spiel sind, SHALL Mission 4 „Geheimbotschaften“ nach Mission 3 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Flare, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2 enthalten. Netz-Befehle und Netzwerkkarte MUST NOT enthalten sein. Alles Weitere, auch der Passwort-Manager, schaltet Mission 4 selbst frei.

#### Scenario: Start von Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** hat sie den Rang Flare, und das Terminal bietet `help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und `grep` an, aber weder einen Netz- noch einen Krypto-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Kiwi ist dort mit Prüfcode überprüfbar

## ADDED Requirements

### Requirement: Keine Zugänge früherer Missionen
Der Startzustand einer direkt gewählten Mission MUST NOT geteilte Zugänge, eine Sitzung oder einen Gerätestand früherer Missionen enthalten. Der Passwort-Manager MUST nach dem Annehmen des Auftrags nur den Zugang der gewählten Mission zeigen. Ohne frühere Anmeldung MUST Nyx den Passwort-Manager beim ersten Anmelden erklären.

#### Scenario: Mission 3 direkt
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** ist sie auf ihrem Laptop, es gibt keinen Zugang für ag-pc und keinen gespeicherten Stand des ag-pc

#### Scenario: Erklärung beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** erklärt Nyx in höchstens drei Sätzen, dass der Zugang im Passwort-Manager liegt und wie man sich anmeldet
