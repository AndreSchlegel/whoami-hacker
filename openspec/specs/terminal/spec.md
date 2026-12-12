# terminal Specification

## Purpose

Bietet ein simuliertes, kinderfreundliches Terminal, in dem Spieler:innen schrittweise freigeschaltete Befehle eintippen. Fehler führen dabei zu hilfreichen Rückmeldungen statt zu kryptischen Meldungen.

## Requirements

### Requirement: Freigeschaltete Befehle
Das Terminal SHALL nur Befehle ausführen, die die Story freigeschaltet hat. Nach Mission 1 MUST es `help`, `whoami`, `clear` geben, ab dem Auftrag von Mission 2 `pwd`, `ls`, `cd`, `cat`, ab dem Prozess-Beat in allen Stilen `ps`, `kill`, ab dem Bericht-Beat für die root-Challenge `grep` und `|`. Noch nicht freigeschaltete Befehle des Spiels MUST eine freundliche Meldung ohne Fehlversuch erhalten.

#### Scenario: whoami
- **WHEN** die Spieler:in `whoami` eingibt
- **THEN** gibt das Terminal ihren Hackernamen aus

#### Scenario: help
- **WHEN** die Spieler:in `help` eingibt
- **THEN** listet das Terminal alle freigeschalteten Befehle mit je einer Kurzbeschreibung auf

#### Scenario: Noch nicht freigeschaltet
- **WHEN** die Spieler:in vor dem Auftrag von Mission 2 `ls` eingibt
- **THEN** antwortet das Terminal sinngemäß „Diesen Befehl brauchst du gerade noch nicht. Tipp `help` für deine Befehle.“, führt nichts aus und zählt keinen Fehlversuch

#### Scenario: kill vor dem Prozess-Beat
- **WHEN** die Spieler:in in Mission 2 vor dem Prozess-Beat `kill 3170` eingibt
- **THEN** erhält sie dieselbe freundliche Meldung, und kein Prozess wird angehalten

#### Scenario: grep vor dem Bericht-Beat
- **WHEN** die Spieler:in im Prozess-Beat `ps | grep helper` eingibt
- **THEN** erhält sie die freundliche Meldung, dass sie `grep` noch nicht braucht

### Requirement: Tolerante Eingabe
Das Terminal SHALL Groß- und Kleinschreibung von Befehlsnamen, Ordner- und Dateinamen sowie überflüssige Leerzeichen am Anfang und Ende und einen abschließenden `/` ignorieren. Bei unbekannten Befehlen MUST es den ähnlichsten freigeschalteten Befehl vorschlagen, bei unbekannten Pfaden den ähnlichsten vorhandenen Namen im selben Ordner.

#### Scenario: Tippfehler
- **WHEN** die Spieler:in `whoamu` eingibt
- **THEN** antwortet das Terminal sinngemäß mit „Diesen Befehl kenne ich nicht. Meintest du `whoami`?“

#### Scenario: Großbuchstaben
- **WHEN** die Spieler:in `WhoAmI` eingibt
- **THEN** wird der Befehl wie `whoami` ausgeführt

#### Scenario: Pfad mit Tippfehler
- **WHEN** die Spieler:in im Home-Ordner des ag-pc `cd dokumnete` eingibt
- **THEN** antwortet das Terminal sinngemäß „Diesen Ordner gibt es hier nicht. Meintest du `Dokumente`?“

#### Scenario: Pfad in anderer Schreibweise
- **WHEN** die Spieler:in `cd DOKUMENTE/` eingibt
- **THEN** wechselt das Terminal in den Ordner `Dokumente`

### Requirement: Komfortfunktionen
Das Terminal SHALL eine Befehlshistorie (Pfeil hoch/runter) und eine Vervollständigung mit der Tabulator-Taste anbieten. Die Vervollständigung MUST für Befehlsnamen und für Ordner- und Dateinamen im aktuellen Pfad gelten und bei mehreren Treffern die Möglichkeiten auflisten.

#### Scenario: Historie
- **WHEN** die Spieler:in nach einem Befehl die Pfeil-hoch-Taste drückt
- **THEN** steht der letzte Befehl wieder in der Eingabezeile

#### Scenario: Pfad vervollständigen
- **WHEN** die Spieler:in `cd Dok` eingibt und Tab drückt
- **THEN** steht `cd Dokumente/` in der Eingabezeile

#### Scenario: Mehrere Treffer
- **WHEN** die Spieler:in `cat .` eingibt und Tab drückt, während `.skingen` und `.einstellungen` im Ordner liegen
- **THEN** listet das Terminal beide Namen auf und lässt die Eingabe unverändert

### Requirement: Befehle zum Anklicken
Im Spielstil user SHALL das Terminal passende Befehle als anklickbare Vorschläge anzeigen, die beim Anklicken in die Eingabezeile übernommen werden. Ordner und Dateien in Ausgaben von `ls` sowie Zeilen von `ps` MUST im Stil user anklickbar sein und den passenden Befehl (`cd`, `cat`, `kill`) in die Eingabezeile schreiben, ohne ihn auszuführen. In den Stilen admin und root MUST getippt werden.

#### Scenario: Vorschlag im Stil user
- **WHEN** Nyx im Stil user dazu auffordert, `whoami` einzugeben
- **THEN** zeigt das Terminal einen anklickbaren Vorschlag `whoami`, der den Befehl in die Eingabezeile schreibt

#### Scenario: Ordner anklicken im Stil user
- **WHEN** die Spieler:in im Stil user in der Ausgabe von `ls` auf `Dokumente` klickt
- **THEN** steht `cd Dokumente` in der Eingabezeile und wird erst mit Enter ausgeführt

### Requirement: Rechner und Pfad im Prompt
Das Terminal SHALL im Prompt den Hackernamen, den verbundenen Rechner und den aktuellen Pfad zeigen, z. B. `name@ag-pc:~/Dokumente$`. Der Wechsel auf einen anderen Rechner MUST im Terminal mit einer Zeile angekündigt werden.

#### Scenario: Verbindung zum ag-pc
- **WHEN** die Spieler:in den Auftrag von Mission 2 annimmt
- **THEN** meldet das Terminal „Verbunden mit ag-pc“, und der Prompt lautet `name@ag-pc:~$`

### Requirement: Im Dateibaum bewegen
Das Terminal SHALL mit `pwd` den aktuellen Pfad zeigen, mit `ls [pfad]` den Inhalt eines Ordners auflisten, mit `cd <pfad>` den Ordner wechseln und mit `cat <datei>` eine Datei ausgeben. Es MUST relative Pfade, absolute Pfade, `..` und `~` verstehen; `cd` ohne Argument MUST in den Home-Ordner führen.

#### Scenario: Eine Ebene hoch
- **WHEN** die Spieler:in in `~/Dokumente` `cd ..` und danach `pwd` eingibt
- **THEN** zeigt das Terminal `/home/ag`

#### Scenario: Ordner statt Datei
- **WHEN** die Spieler:in `cat Dokumente` eingibt
- **THEN** erklärt das Terminal, dass `Dokumente` ein Ordner ist, und schlägt `ls Dokumente` vor

### Requirement: Versteckte Einträge
`ls` SHALL Einträge, deren Name mit einem Punkt beginnt, nur mit der Option `-a` zeigen. Unbekannte Optionen MUST mit einem Hinweis auf `help ls` beantwortet werden.

#### Scenario: Unbekannte Option
- **WHEN** die Spieler:in `ls -x` eingibt
- **THEN** antwortet das Terminal, dass es diese Option nicht kennt, und verweist auf `help ls`

### Requirement: Hilfe zu einem Befehl
`help <befehl>` SHALL zu jedem freigeschalteten Befehl einen erklärenden Satz und ein Beispiel ausgeben, bei `ls` auch die Option `-a`.

#### Scenario: help ls
- **WHEN** die Spieler:in `help ls` eingibt
- **THEN** erklärt das Terminal `ls` in einem Satz und nennt `ls -a` als Beispiel für versteckte Dateien

### Requirement: Prozesse anzeigen und anhalten
`ps` SHALL die Prozesse des verbundenen Rechners als Tabelle mit PID, Name, CPU-Last und Pfad zeigen. `kill <PID>` SHALL einen Prozess nur anhalten, wenn der Auftrag es erlaubt; sonst MUST das Terminal erklären, warum der Prozess weiterläuft. Eine unbekannte PID MUST mit einem Hinweis auf `ps` beantwortet werden.

#### Scenario: Unbekannte PID
- **WHEN** die Spieler:in `kill 9999` eingibt
- **THEN** antwortet das Terminal, dass es keinen Prozess mit dieser Nummer gibt, und schlägt `ps` vor

### Requirement: Gesperrte Befehle
Das Terminal SHALL bekannte, aber nicht erlaubte Befehle wie `rm` erkennen und mit einer Erklärung beantworten, warum sie nicht im Auftrag stehen. Solche Eingaben MUST NOT als Fehlversuch zählen und MUST NOT etwas verändern.

#### Scenario: rm
- **WHEN** die Spieler:in `rm Probleme.txt` eingibt
- **THEN** antwortet das Terminal sinngemäß „Löschen steht nicht im Auftrag. Erst fragen, dann handeln.“

### Requirement: Gesperrte Ordner
Das Terminal SHALL Ordner, für die keine Zustimmung vorliegt, weder auflisten noch betreten noch lesen lassen und MUST stattdessen erklären, dass sie privat sind. Ihr Name darf in der Ausgabe des übergeordneten Ordners mit einem Schloss-Hinweis erscheinen.

#### Scenario: Privater Ordner
- **WHEN** die Spieler:in `ls /home/lena/privat` ohne Zustimmung eingibt
- **THEN** antwortet das Terminal, dass der Ordner privat ist und nur mit Zustimmung geöffnet wird

### Requirement: Filtern mit grep und Pipe
Das Terminal SHALL `grep <muster> <datei>` und die Weitergabe der Ausgabe eines Befehls an `grep` mit `|` unterstützen, z. B. `ps | grep helper`. `grep` MUST Groß- und Kleinschreibung ignorieren und nur die passenden Zeilen ausgeben; andere Befehle hinter `|` MUST mit einer verständlichen Meldung abgelehnt werden.

#### Scenario: Prozesse filtern
- **WHEN** die Spieler:in nach der Freischaltung `ps | grep helper` eingibt
- **THEN** zeigt das Terminal nur die Kopfzeile und die beiden Zeilen mit `systemhelper`

#### Scenario: Nicht unterstützte Pipe
- **WHEN** die Spieler:in `ps | cat` eingibt
- **THEN** antwortet das Terminal, dass hinter `|` hier nur `grep` funktioniert

### Requirement: Kurze Ausgaben
Dateien auf dem Lösungsweg SHALL höchstens fünf Zeilen haben. Ausgaben über 20 Zeilen MUST gekürzt werden, mit dem Hinweis, wie man filtert oder eine bestimmte Stelle ansieht.

#### Scenario: Lange Ausgabe
- **WHEN** eine Ausgabe mehr als 20 Zeilen hätte
- **THEN** zeigt das Terminal 20 Zeilen und einen Hinweis auf die gekürzte Ausgabe
