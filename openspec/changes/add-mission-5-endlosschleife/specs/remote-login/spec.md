# Spec Delta

## MODIFIED Requirements

### Requirement: Fern-Befehle nur mit Anmeldung
Befehle und Apps, die auf einem fremden Gerät arbeiten (Dateibefehle, Prozesse, Netz- und Krypto-Befehle, Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige), SHALL ohne Anmeldung nichts ausführen. Sie MUST stattdessen sagen, dass man auf dem eigenen Laptop ist, und `verbinde <gerät>` mit dem Gerät des laufenden Auftrags nennen, ohne Fehlversuch. Ausgenommen sind Labor-Dateien, die die Story auf dem eigenen Laptop freigibt: `ls`, `cat` und `grep` MUST sie dort ohne Anmeldung lesen.

#### Scenario: ls ohne Anmeldung
- **WHEN** die Spieler:in in Mission 2 nach dem Annehmen, aber vor der Anmeldung `ls` eingibt
- **THEN** antwortet das Terminal, dass sie auf ihrem Laptop ist und sich mit `verbinde ag-pc` anmeldet

#### Scenario: Dateien ohne Anmeldung
- **WHEN** die Spieler:in nach dem Abmelden die Dateien-App öffnet
- **THEN** zeigt die App einen Hinweis zum Anmelden statt eines Dateibaums

#### Scenario: Labor-Datei auf dem eigenen Laptop
- **WHEN** die Spieler:in in Mission 5 im Stil root ohne Anmeldung `grep getippt mo-freitag.log` eingibt
- **THEN** zeigt das Terminal die vier passenden Zeilen

#### Scenario: Labor-Datei vergessen
- **WHEN** die Spieler:in ohne Anmeldung `cat` oder `grep getippt` ohne Datei eingibt, solange eine Labor-Datei frei ist
- **THEN** zeigt das Terminal die Benutzungshilfe des Befehls

#### Scenario: Andere Datei ohne Anmeldung
- **WHEN** die Spieler:in ohne Anmeldung `cat notiz.txt` eingibt
- **THEN** antwortet das Terminal wie bisher mit dem Hinweis zur Anmeldung
