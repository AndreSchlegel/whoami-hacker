# Spec Delta

## MODIFIED Requirements

### Requirement: Mission 3 in der Missionsauswahl
Sobald die Story-Schritte von Mission 3 im Spiel sind, SHALL Mission 3 „Wege durchs Netz“ in der Auswahl nach Mission 2 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Glow, den Desktop, Mail, Handbuch und Terminal sowie die Befehle aus Mission 1 und 2 enthalten (`help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`). Chat, Browser, Pinnwand, Bericht, Dateien, Teamseite und Netzwerkkarte schaltet Mission 3 selbst frei.

#### Scenario: Start von Mission 3
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** hat sie den Rang Glow, und das Terminal bietet die Befehle aus Mission 1 und 2 an, aber noch keinen Netzwerk-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 3 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Pixel und Raptor sind dort mit Prüfcode überprüfbar

### Requirement: Mission 4 in der Missionsauswahl
Sobald die Story-Schritte von Mission 4 im Spiel sind, SHALL Mission 4 „Geheimbotschaften“ nach Mission 3 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Flare, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2 enthalten. Netz-Befehle und Netzwerkkarte MUST NOT enthalten sein. Alles Weitere schaltet Mission 4 selbst frei.

#### Scenario: Start von Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** hat sie den Rang Flare, und das Terminal bietet `help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und `grep` an, aber weder einen Netz- noch einen Krypto-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Kiwi ist dort mit Prüfcode überprüfbar

## ADDED Requirements

### Requirement: Keine Zugänge früherer Missionen
Der Startzustand einer direkt gewählten Mission MUST NOT geteilte Zugänge, eine Sitzung oder einen Gerätestand früherer Missionen enthalten. Der Passwort-Manager MUST nach dem Annehmen des Auftrags nur den Zugang der gewählten Mission zeigen. Ohne frühere Anmeldung MUST Nyx die Anmeldung beim ersten Mal erklären.

#### Scenario: Mission 3 direkt
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** ist sie auf ihrem Laptop, es gibt keinen Zugang für ag-pc und keinen gespeicherten Stand des ag-pc

#### Scenario: Erklärung beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** erklärt Nyx in höchstens drei Sätzen, dass Herr Okafor einen Zugang in den Passwort-Manager geteilt hat und wie man sich anmeldet

### Requirement: Passwort-Manager im Startzustand ab Mission 2
Der Startzustand von Mission 2, 3 und 4 SHALL den Passwort-Manager eingerichtet, leer und ohne „Neu“-Markierung enthalten, dazu den Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“. Beides MUST NOT einen Lösungsmarker aus Mission 1 enthalten, etwa `Krümel`, `2014` oder Mikas Kontonamen. Der Startzustand von Mission 1 MUST weder Passwort-Manager noch diesen Eintrag enthalten.

#### Scenario: Start von Mission 2
- **WHEN** die Spieler:in Mission 2 direkt startet
- **THEN** ist der Passwort-Manager eingerichtet und leer, und weder Spielstand noch Handbuch-Eintrag enthalten `Krümel`, `2014` oder `mika.sonnberg`

#### Scenario: Mission 1 erneut starten
- **WHEN** die Spieler:in nach Mission 3 in der Missionsauswahl Mission 1 startet und bestätigt
- **THEN** gibt es keinen Passwort-Manager, keine Zugänge und keinen Gerätestand, und die Einrichtung folgt erst nach der Werkstatt
