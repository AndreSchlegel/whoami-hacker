# Spec Delta

## MODIFIED Requirements

### Requirement: Freigeschaltete Befehle
Das Terminal SHALL nur Befehle ausführen, die die Story freigeschaltet hat. Nach Mission 1 MUST es `help`, `whoami`, `clear` geben, ab dem Auftrag von Mission 2 `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, ab dem Prozess-Beat in allen Stilen `ps`, `kill`, ab dem Bericht-Beat für die root-Challenge `grep` und `|`. Noch nicht freigeschaltete Befehle des Spiels MUST eine freundliche Meldung ohne Fehlversuch erhalten.

#### Scenario: whoami
- **WHEN** die Spieler:in auf ihrem eigenen Laptop `whoami` eingibt
- **THEN** gibt das Terminal ihren Hackernamen aus

#### Scenario: help
- **WHEN** die Spieler:in `help` eingibt
- **THEN** listet das Terminal alle freigeschalteten Befehle mit je einer Kurzbeschreibung auf

#### Scenario: Noch nicht freigeschaltet
- **WHEN** die Spieler:in vor dem Auftrag von Mission 2 `ls` eingibt
- **THEN** antwortet das Terminal sinngemäß „Diesen Befehl brauchst du gerade noch nicht. Tipp `help` für deine Befehle.“, führt nichts aus und zählt keinen Fehlversuch

#### Scenario: verbinde vor dem Auftrag
- **WHEN** die Spieler:in in Mission 2 vor dem Annehmen des Auftrags `verbinde ag-pc` eingibt
- **THEN** erhält sie dieselbe freundliche Meldung, und es beginnt keine Anmeldung

#### Scenario: kill vor dem Prozess-Beat
- **WHEN** die Spieler:in in Mission 2 vor dem Prozess-Beat `kill 3170` eingibt
- **THEN** erhält sie dieselbe freundliche Meldung, und kein Prozess wird angehalten

#### Scenario: grep vor dem Bericht-Beat
- **WHEN** die Spieler:in im Prozess-Beat `ps | grep helper` eingibt
- **THEN** erhält sie die freundliche Meldung, dass sie `grep` noch nicht braucht

### Requirement: Rechner und Pfad im Prompt
Das Terminal SHALL im Prompt das Konto, den Rechner und den aktuellen Pfad zeigen. Auf dem eigenen Laptop ist das Konto der Hackername (`name@neon:~$`), auf einem fremden Gerät das Konto aus dem Zugang, z. B. `ag@ag-pc:~/Dokumente$`. An- und Abmelden MUST im Terminal mit eigenen Zeilen angekündigt werden. Auf einem fremden Gerät MUST der Rechnername in der Akzentfarbe für fremde Rechner stehen (Capability `device-context`).

#### Scenario: Verbindung zum ag-pc
- **WHEN** die Spieler:in sich in Mission 2 am ag-pc anmeldet
- **THEN** meldet das Terminal die Anmeldung mit dem Gruß des ag-pc, und der Prompt lautet `ag@ag-pc:~$`, mit „ag-pc“ in der Akzentfarbe für fremde Rechner

#### Scenario: Eigenes Notebook
- **WHEN** die Spieler:in in Mission 1 `whoami` tippt
- **THEN** lautet der Prompt `name@neon:~$` ohne Akzentfarbe

#### Scenario: Nach dem Abmelden
- **WHEN** die Spieler:in sich vom kiste-pc abmeldet
- **THEN** lautet der Prompt wieder `name@neon:~$` ohne Akzentfarbe

### Requirement: Echte Werkzeuge gibt es nicht
Das Terminal SHALL Namen echter Netzwerk- und Angriffswerkzeuge (z. B. `nmap`, `nc`, `netcat`, `telnet`, `ssh`, `hydra`, `wireshark`) erkennen und erklären, dass es sie im Spiel nicht gibt und dass gescannt wird nur mit `scan` und mit Erlaubnis. Bei `ssh` und `telnet` MUST die Erklärung stattdessen sagen, dass man sich im Spiel mit `verbinde` anmeldet, und nur mit einem Zugang aus dem Auftrag. Das MUST NOT als Fehlversuch zählen und MUST NOT „Meintest du …?“ anzeigen.

#### Scenario: nmap
- **WHEN** die Spieler:in `nmap 10.0.0.66` eingibt
- **THEN** antwortet das Terminal sinngemäß „Echte Werkzeuge gibt es hier nicht. Im Spiel scannst du mit `scan`, und nur mit Erlaubnis.“

#### Scenario: ssh
- **WHEN** die Spieler:in `ssh ag@ag-pc` eingibt
- **THEN** antwortet das Terminal sinngemäß „Echte Werkzeuge gibt es hier nicht. Im Spiel meldest du dich mit `verbinde` an, und nur mit einem Zugang aus dem Auftrag.“, und es beginnt keine Anmeldung
