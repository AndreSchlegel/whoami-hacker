# terminal Specification

## Purpose

Bietet ein simuliertes, kinderfreundliches Terminal, in dem Spieler:innen schrittweise freigeschaltete Befehle eintippen. Fehler führen dabei zu hilfreichen Rückmeldungen statt zu kryptischen Meldungen.

## Requirements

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
- **THEN** erhält sie dieselbe freundliche Meldung, und kein Prozess wird beendet

#### Scenario: grep vor dem Bericht-Beat
- **WHEN** die Spieler:in im Prozess-Beat `ps | grep helper` eingibt
- **THEN** erhält sie die freundliche Meldung, dass sie `grep` noch nicht braucht

### Requirement: Tolerante Eingabe
Das Terminal SHALL Groß- und Kleinschreibung von Befehlsnamen, Ordner- und Dateinamen sowie überflüssige Leerzeichen am Anfang und Ende und einen abschließenden `/` ignorieren. Bei unbekannten Befehlen MUST es den ähnlichsten freigeschalteten Befehl vorschlagen, bei unbekannten Pfaden den ähnlichsten vorhandenen Namen im selben Ordner. Bei Befehlen aus zwei oder drei Buchstaben MUST nur ein einzelner Fehler oder ein Buchstabendreher als ähnlich gelten. Nur ein Tippfehler mit Vorschlag zählt als Fehlversuch; ein Wort, das keinem freigeschalteten Befehl ähnelt, MUST NOT als Fehlversuch zählen.

#### Scenario: Wort ohne Ähnlichkeit
- **WHEN** die Spieler:in `banane` eingibt
- **THEN** antwortet das Terminal, dass es diesen Befehl nicht kennt, und es zählt kein Fehlversuch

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
Das Terminal SHALL eine Befehlshistorie (Pfeil hoch/runter) und eine Vervollständigung mit der Tabulator-Taste anbieten. Die Vervollständigung MUST für Befehlsnamen und für Ordner- und Dateinamen im aktuellen Pfad gelten und bei mehreren Treffern die Möglichkeiten auflisten. Nach jeder Ausgabe MUST die letzte Zeile vollständig sichtbar sein und darf nicht von der Eingabezeile oder ihrem Fokusrahmen verdeckt werden.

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

### Requirement: Im Dateibaum bewegen
Das Terminal SHALL mit `pwd` den aktuellen Pfad zeigen, mit `ls [pfad]` den Inhalt eines Ordners auflisten, mit `cd <pfad>` den Ordner wechseln und mit `cat <datei>` eine Datei ausgeben. Es MUST relative Pfade, absolute Pfade, `..` und `~` verstehen; `cd` ohne Argument MUST in den Home-Ordner führen.

#### Scenario: Eine Ebene hoch
- **WHEN** die Spieler:in in `~/Dokumente` `cd ..` und danach `pwd` eingibt
- **THEN** zeigt das Terminal `/home/ag`

#### Scenario: Ordner statt Datei
- **WHEN** die Spieler:in `cat Dokumente` eingibt
- **THEN** erklärt das Terminal, dass `Dokumente` ein Ordner ist, und schlägt `ls Dokumente` vor

### Requirement: Versteckte Einträge
`ls` SHALL Einträge, deren Name mit einem Punkt beginnt, nur mit der Option `-a` zeigen. Unbekannte Optionen MUST mit einem Hinweis auf `help ls` beantwortet werden. Zeigt `ls -a` keinen versteckten Eintrag, SHALL eine Zeile sagen, dass in diesem Ordner nichts versteckt ist. Als gefunden (Lob von Nyx, „Versteckte anzeigen“ in der App „Dateien“) MUST erst zählen, wenn die Ausgabe wirklich einen versteckten Eintrag zeigt.

#### Scenario: Nichts versteckt
- **WHEN** die Spieler:in in Mission 2 `ls -a` in `~/Downloads` eingibt
- **THEN** sagt das Terminal, dass dort nichts versteckt ist, und Nyx lobt noch nicht
- **AND** nach `ls -a` im Home-Ordner lobt Nyx den Fund

#### Scenario: Unbekannte Option
- **WHEN** die Spieler:in `ls -x` eingibt
- **THEN** antwortet das Terminal, dass es diese Option nicht kennt, und verweist auf `help ls`

### Requirement: Hilfe zu einem Befehl
`help <befehl>` SHALL zu jedem freigeschalteten Befehl einen erklärenden Satz und ein Beispiel ausgeben, bei `ls` auch die Option `-a`. Spricht der Name eines Befehls nicht für sich, MUST der Satz sagen, wofür er steht oder woher er kommt, zum Beispiel `pwd` für „print working directory“. Gibt es zum Befehl einen Begriff im Lexikon, MUST eine weitere Zeile „Mehr im Lexikon: lexikon <befehl>“ folgen.

#### Scenario: help ls
- **WHEN** die Spieler:in `help ls` eingibt
- **THEN** erklärt das Terminal `ls` in einem Satz und nennt `ls -a` als Beispiel für versteckte Dateien

#### Scenario: help pwd
- **WHEN** die Spieler:in `help pwd` eingibt
- **THEN** nennt das Terminal die Langform „print working directory“ und sagt auf Deutsch, was sie bedeutet

#### Scenario: help ping
- **WHEN** die Spieler:in in Mission 3 `help ping` eingibt
- **THEN** folgt auf die Erklärung die Zeile „Mehr im Lexikon: lexikon ping“

### Requirement: Prozesse anzeigen und beenden
`ps` SHALL die Prozesse des verbundenen Rechners als Tabelle mit PID, Name, CPU-Last und Pfad zeigen. `kill <PID>` SHALL einen Prozess nur beenden, wenn der Auftrag es erlaubt; sonst MUST das Terminal erklären, warum der Prozess weiterläuft. Eine unbekannte PID MUST mit einem Hinweis auf `ps` beantwortet werden.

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
Dateien auf dem Lösungsweg SHALL höchstens fünf Zeilen haben. Ausgaben über 20 Zeilen MUST gekürzt werden, mit dem Hinweis, wie man filtert oder eine bestimmte Stelle ansieht. Ausgenommen ist die Befehlsliste von `help` ohne Argument: Sie MUST immer alle freigeschalteten Befehle zeigen.

#### Scenario: Lange Ausgabe
- **WHEN** eine Ausgabe mehr als 20 Zeilen hätte
- **THEN** zeigt das Terminal 20 Zeilen und einen Hinweis auf die gekürzte Ausgabe

#### Scenario: Lange Befehlsliste
- **WHEN** mehr als 20 Befehle freigeschaltet sind und die Spieler:in `help` eingibt
- **THEN** zeigt das Terminal alle Befehle ohne Kürzungshinweis, danach die Fußzeile

### Requirement: Freischaltung der Netzwerk-Befehle
Mission 3 SHALL die Netzwerk-Befehle gestaffelt und in allen Stilen gleich freischalten: `ipconfig` und `ping` mit dem Auftrag, `router` und `scan` im Geräte-Beat, `nslookup` im DNS-Beat und `traceroute` im Bericht-Beat. Vorher MUST jeder dieser Befehle die freundliche Meldung „brauchst du gerade noch nicht“ ohne Fehlversuch erhalten.

#### Scenario: scan vor dem Geräte-Beat
- **WHEN** die Spieler:in in Mission 3 im Orientierungs-Beat `scan 10.0.0.66` eingibt
- **THEN** erhält sie die freundliche Meldung, dass sie `scan` noch nicht braucht, und es wird nichts gescannt

#### Scenario: help nach dem Auftrag
- **WHEN** die Spieler:in nach dem Annehmen des Auftrags `help` eingibt
- **THEN** stehen `ipconfig` und `ping` in der Liste, `scan` und `nslookup` noch nicht

### Requirement: Eigene Adresse anzeigen
`ipconfig` SHALL die Adresse des verbundenen Rechners, das Netz, den Router („Gateway“) und den eingetragenen DNS-Server zeigen. Die Eingaben `ip` und `ifconfig` MUST dasselbe tun. `help ipconfig` MUST erwähnen, dass der Befehl je nach System anders heißt.

#### Scenario: ipconfig auf dem kiste-pc
- **WHEN** die Spieler:in in Mission 3 `ipconfig` eingibt
- **THEN** zeigt das Terminal die Adresse 10.0.0.23, das Gateway 10.0.0.1 und den DNS-Server

#### Scenario: Alias
- **WHEN** die Spieler:in `ifconfig` eingibt
- **THEN** zeigt das Terminal dieselbe Ausgabe wie bei `ipconfig`

### Requirement: Erreichbarkeit prüfen
`ping <adresse oder name>` SHALL drei feste Antwortzeilen und eine Zusammenfassung zeigen, wenn das Ziel antwortet, und „keine Antwort“ mit „3 von 3 verloren“, wenn es nicht antwortet. Ergebnisse MUST ohne Zufall entstehen.

#### Scenario: Router anpingen
- **WHEN** die Spieler:in `ping 10.0.0.1` eingibt
- **THEN** zeigt das Terminal drei Antworten von kiste-router und „3 von 3 Antworten“

#### Scenario: Toter Server
- **WHEN** die Spieler:in `ping 10.0.0.53` eingibt
- **THEN** zeigt das Terminal „keine Antwort“ und „3 von 3 verloren“

### Requirement: Router ansehen
`router` SHALL die Einstellungen des Routers zeigen: Netz, eingetragenen DNS-Server und die WLAN-Namen in der Nähe. `router geraete` SHALL alle verbundenen Geräte mit Name, Adresse und dem Vermerk „Gast“ auflisten. Beide Ausgaben MUST höchstens 20 Zeilen haben.

#### Scenario: Geräteliste
- **WHEN** die Spieler:in `router geraete` eingibt
- **THEN** listet das Terminal die Geräte des Treffs und die Gäste-Geräte mit dem Vermerk „Gast“ auf

### Requirement: Router-Einstellungen nur im Scope
`router dns <adresse>` SHALL den DNS-Server des Routers nur dann ändern, wenn der angegebene Server antwortet. Sonst MUST die Einstellung bleiben, und das Terminal MUST raten, den Server erst mit `nslookup` zu testen. Alle anderen Unterbefehle von `router` MUST mit dem Hinweis abgelehnt werden, dass nur die DNS-Einstellung im Auftrag steht. Das zählt nicht als Fehlversuch.

#### Scenario: Anderer Unterbefehl
- **WHEN** die Spieler:in `router neustart` eingibt
- **THEN** antwortet das Terminal sinngemäß „Steht nicht im Auftrag. Erlaubt ist nur die DNS-Einstellung.“, und nichts ändert sich

### Requirement: Simulierter Scan
`scan <adresse oder name>` SHALL die offenen Ports eines Geräts im Auftrag mit Nummer, Dienst und einer kurzen Bedeutung zeigen. Wie ausführlich die Bedeutung ist, hängt vom Stil ab. Geräte von Gästen und Stationen im Internet MUST NOT gescannt werden. Stattdessen erklärt das Terminal den Scope, ohne Fehlversuch. Der Scan MUST ausschließlich Inhaltsdaten des Spiels lesen und hat keine Optionen.

#### Scenario: Kamera scannen
- **WHEN** die Spieler:in `scan 10.0.0.66` eingibt
- **THEN** zeigt das Terminal Port 80 und Port 23 von cam-werkstatt mit ihrer Bedeutung

#### Scenario: Station im Internet scannen
- **WHEN** die Spieler:in `scan 192.0.2.53` eingibt
- **THEN** antwortet das Terminal, dass dieses Gerät nicht der Kiste gehört und nicht im Auftrag steht

### Requirement: Namen auflösen
`nslookup <name> [server]` SHALL den Namen über den eingetragenen oder den angegebenen DNS-Server auflösen. Es MUST zeigen, welcher Server gefragt wurde und ob er antwortet. Ein nicht antwortender Server MUST als Zeitüberschreitung erscheinen.

#### Scenario: Anderen Server fragen
- **WHEN** die Spieler:in `nslookup kiste.example 192.0.2.53` eingibt
- **THEN** zeigt das Terminal, dass 192.0.2.53 geantwortet hat und `kiste.example` die Adresse 198.51.100.20 hat

### Requirement: Weg eines Pakets
`traceroute <adresse oder name>` SHALL die Stationen auf dem Weg zum Ziel nummeriert mit Name, Adresse und fester Laufzeit zeigen. Kann ein Name nicht aufgelöst werden, MUST das Terminal das sagen und auf `nslookup` verweisen.

#### Scenario: Weg zur Webseite
- **WHEN** die Spieler:in nach dem DNS-Fix `traceroute kiste.example` eingibt
- **THEN** zeigt das Terminal vier Stationen von kiste-router bis kiste.example

### Requirement: Keine echten Ziele
Netzwerk-Befehle SHALL ausschließlich gegen die Inhaltsdaten des Spiels laufen und MUST NOT eine Netzwerkanfrage stellen. Eine Adresse außerhalb des Übungsnetzes oder ein Name mit Punkt, der nicht auf `.example` oder `.test` endet, MUST mit dem Hinweis beantwortet werden, dass das Terminal eine Übung ist und echte Adressen unberührt bleiben. Das zählt nicht als Fehlversuch.

#### Scenario: Echte Adresse
- **WHEN** die Spieler:in `ping 8.8.8.8` eingibt
- **THEN** antwortet das Terminal, dass es eine Übung ist und nur die Geräte der Kiste und das Übungs-Internet erreicht, und es entsteht keine Netzwerkanfrage

#### Scenario: Echter Name
- **WHEN** die Spieler:in `nslookup example.com` eingibt
- **THEN** erhält sie denselben Übungs-Hinweis, und es entsteht keine Netzwerkanfrage

### Requirement: Unbekannte Ziele im Übungsnetz
Namen ohne Punkt SHALL als lokale Gerätenamen im verbundenen Netz gelten. Eine unbekannte Adresse im Übungsnetz, ein unbekannter lokaler Name oder ein unbekannter Übungsname MUST als Fehlversuch zählen und einen Vorschlag erhalten: den ähnlichsten bekannten Namen oder den Verweis auf `router geraete`.

#### Scenario: Tippfehler im Gerätenamen
- **WHEN** die Spieler:in `ping drucker-bueor` eingibt
- **THEN** antwortet das Terminal sinngemäß „Diesen Namen gibt es hier nicht. Meintest du `drucker-buero`?“

### Requirement: Robuste Eingaben
Das Terminal SHALL Adressen nur in der Form vier Zahlen von 0 bis 255 und Namen nur aus Buchstaben, Ziffern, Bindestrichen und Punkten (höchstens 63 Zeichen) annehmen. Andere Eingaben MUST mit einem Beispiel beantwortet werden. Eingaben, die wie Eigenschaften von Objekten heißen (z. B. `__proto__`, `constructor`, `toString`), MUST wie jede unbekannte Eingabe behandelt werden. Sie dürfen weder abstürzen noch Inhalte außerhalb der Spieldaten zeigen.

#### Scenario: Prototyp-Name
- **WHEN** die Spieler:in `ping __proto__`, `scan constructor` oder `router dns __proto__` eingibt
- **THEN** antwortet das Terminal mit einer verständlichen Meldung, das Spiel läuft weiter, und der Spielstand bleibt gültig

#### Scenario: Ungültige Adresse
- **WHEN** die Spieler:in `ping 10.0.0.300` eingibt
- **THEN** antwortet das Terminal, dass das keine Adresse ist, und nennt `ping 10.0.0.1` als Beispiel

### Requirement: Echte Werkzeuge gibt es nicht
Das Terminal SHALL Namen echter Netzwerk- und Angriffswerkzeuge (z. B. `nmap`, `nc`, `netcat`, `telnet`, `ssh`, `hydra`, `wireshark`) erkennen und erklären, dass es sie im Spiel nicht gibt und dass gescannt wird nur mit `scan` und mit Erlaubnis. Bei `ssh` und `telnet` MUST die Erklärung stattdessen sagen, dass man sich im Spiel mit `verbinde` anmeldet, und nur mit einem Zugang aus dem Auftrag. Das MUST NOT als Fehlversuch zählen und MUST NOT „Meintest du …?“ anzeigen.

#### Scenario: nmap
- **WHEN** die Spieler:in `nmap 10.0.0.66` eingibt
- **THEN** antwortet das Terminal sinngemäß „Echte Werkzeuge gibt es hier nicht. Im Spiel scannst du mit `scan`, und nur mit Erlaubnis.“

#### Scenario: ssh
- **WHEN** die Spieler:in `ssh ag@ag-pc` eingibt
- **THEN** antwortet das Terminal sinngemäß „Echte Werkzeuge gibt es hier nicht. Im Spiel meldest du dich mit `verbinde` an, und nur mit einem Zugang aus dem Auftrag.“, und es beginnt keine Anmeldung

### Requirement: Freischaltung der Krypto-Befehle
Die Befehle `caesar` und `haeufigkeit` SHALL mit der Annahme des Auftrags von Mission 4 freigeschaltet werden, `pruefsumme` zu Beginn des Prüfsummen-Beats und `entschluessele` zu Beginn des Schlüssel-Beats, gleich in allen Stilen. Vorher MUST das Terminal „Brauchst du gerade noch nicht“ antworten, ohne Fehlversuch.

#### Scenario: Prüfsumme zu früh
- **WHEN** die Spieler:in in Mission 4 vor dem Prüfsummen-Beat `pruefsumme webseite-backup.kiste` eingibt
- **THEN** antwortet das Terminal „Brauchst du gerade noch nicht“, und es zählt kein Fehlversuch

### Requirement: Caesar-Verschiebung
`caesar <verschiebung> <datei>` SHALL die Buchstaben einer Datei um die angegebene Zahl von Stellen zurückschieben und das Ergebnis zeigen. Die Verschiebung MUST eine ganze Zahl von 0 bis 25 ohne führende Nullen sein. `caesar alle <datei>` MUST alle 25 Verschiebungen in höchstens 13 Zeilen zeigen. Eine falsche Verschiebung MUST NOT als Fehlversuch zählen.

#### Scenario: Ungültige Verschiebung
- **WHEN** die Spieler:in `caesar 27 notiz-technik-ag.txt` oder `caesar 07 notiz-technik-ag.txt` eingibt
- **THEN** erklärt das Terminal, dass die Verschiebung zwischen 0 und 25 liegt, ohne Fehlversuch

#### Scenario: Alle durchprobieren
- **WHEN** die Spieler:in `caesar alle notiz-technik-ag.txt` eingibt
- **THEN** zeigt das Terminal 25 Varianten des Anfangs, zwei je Zeile, und eine davon ist lesbar

### Requirement: Häufigkeit zählen
`haeufigkeit <datei>` SHALL die sechs häufigsten Buchstaben einer Datei mit Anzahl und einem Balken aus Textzeichen zeigen, in höchstens acht Zeilen.

#### Scenario: Notiz zählen
- **WHEN** die Spieler:in `haeufigkeit notiz-technik-ag.txt` eingibt
- **THEN** steht der häufigste Buchstabe in der ersten Zeile mit seiner Anzahl

### Requirement: Prüfsumme bilden und vergleichen
`pruefsumme <datei>` SHALL die Übungs-Prüfsumme einer Datei im Format `XXXX-XXXX` zeigen. Mit einem zweiten Argument MUST sie zusätzlich „stimmt überein“ oder „stimmt nicht überein“ melden. Ein Wert in anderem Format MUST mit einem Beispiel erklärt werden, ohne Fehlversuch.

#### Scenario: Gleiche Datei, gleicher Wert
- **WHEN** die Spieler:in `pruefsumme webseite-backup.kiste` zweimal eingibt
- **THEN** zeigt das Terminal beide Male denselben Wert

#### Scenario: Falsches Format
- **WHEN** die Spieler:in `pruefsumme webseite-backup.kiste 12345` eingibt
- **THEN** erklärt das Terminal das Format mit einem Beispiel, ohne Fehlversuch

### Requirement: Entschlüsseln nur mit Schlüssel
`entschluessele <datei> <schluessel>` SHALL nur eine Datei entschlüsseln, deren Prüfsumme vorher übereinstimmte, und nur mit dem richtigen Schlüssel. Ein falscher Schlüssel MUST als Fehlversuch zählen. Eine ungeprüfte Datei MUST mit „Prüf erst die Prüfsumme.“ beantwortet werden, ohne Fehlversuch.

#### Scenario: Falscher Schlüssel
- **WHEN** die Spieler:in `entschluessele webseite-backup.kiste ABC` eingibt
- **THEN** sagt das Terminal, dass der Schlüssel nicht passt und der Inhalt Zeichensalat bleibt, und es zählt ein Fehlversuch

### Requirement: Schlüssel werden nicht gespeichert
Bei `entschluessele` SHALL das Terminal den eingegebenen Schlüssel in der gespeicherten Eingabezeile, im Befehlsverlauf und im Spielstand durch „•••“ ersetzen.

#### Scenario: Verlauf nach dem Entschlüsseln
- **WHEN** die Spieler:in nach `entschluessele webseite-backup.kiste <schlüssel>` mit Pfeil hoch durch den Verlauf geht oder die Seite neu lädt
- **THEN** steht dort `entschluessele webseite-backup.kiste •••`

### Requirement: Ordner erscheinen mit der Story
Ordner und Dateien, die die Story erst später freigibt, SHALL für `ls`, `cd`, `cat`, die Vervollständigung und die Krypto-Befehle bis dahin nicht existieren. Ein Zugriff MUST wie ein unbekannter Pfad beantwortet werden, ohne Hinweis auf Verborgenes.

#### Scenario: Übergabe vor Mission 4
- **WHEN** die Spieler:in in Mission 3 auf dem kiste-pc `ls` eingibt
- **THEN** erscheinen weder „Uebergabe“ noch „Downloads“

### Requirement: Knack-Werkzeuge gibt es nicht
Die Namen `hashcat` und `john` SHALL wie die gesperrten Werkzeuge aus Mission 3 bekannt, aber gesperrt sein. Das Terminal MUST erklären, dass man Hashes nicht knackt und es dafür im Spiel kein Werkzeug gibt. Es MUST NOT „Meintest du …?“ vorschlagen und MUST NOT einen Fehlversuch zählen.

#### Scenario: hashcat
- **WHEN** die Spieler:in `hashcat login-liste.txt` eingibt
- **THEN** antwortet das Terminal mit der Erklärung, und es zählt kein Fehlversuch

### Requirement: Robuste Krypto-Eingaben
Alle Krypto-Befehle SHALL Argumente auf 64 Zeichen kürzen und Dateien, Schlüssel und Prüfsummen nur über eigene Schlüssel der Nachschlagewerke lesen. Eingaben wie `__proto__`, `constructor`, `toString`, `hasOwnProperty` oder `prototype` MUST als unbekannte Datei bzw. ungültiger Wert beantwortet werden, ohne Absturz.

#### Scenario: Prototyp-Namen
- **WHEN** die Spieler:in `caesar 7 __proto__`, `pruefsumme constructor` oder `entschluessele webseite-backup.kiste toString` eingibt
- **THEN** antwortet das Terminal mit „unbekannte Datei“ bzw. „Schlüssel passt nicht“, und der Spielstand bleibt gültig

### Requirement: Im Lexikon nachschlagen
Das Terminal SHALL den Befehl `lexikon <begriff>` mit dem Alias `man` anbieten, sobald `help` verfügbar ist. Er MUST das Lexikon-Fenster beim passenden Begriff öffnen, wenn der Begriff einem freigeschalteten Befehl oder einem freigeschalteten Begriff eindeutig entspricht, und sonst die Lexikon-Übersicht mit dem Suchwort öffnen. Er MUST eine Zeile ausgeben, was geöffnet wurde, MUST NOT als Fehlversuch zählen und MUST NOT den Spielfortschritt ändern.

#### Scenario: lexikon ping
- **WHEN** die Spieler:in in Mission 3 `lexikon ping` eingibt
- **THEN** antwortet das Terminal „Lexikon geöffnet: Ping“, und das Lexikon-Fenster zeigt den Begriff „Ping“

#### Scenario: man kill
- **WHEN** die Spieler:in in Mission 2 nach dem Prozess-Beat `man kill` eingibt
- **THEN** öffnet das Lexikon den Begriff „Prozesse ansehen und beenden“

#### Scenario: Unbekannter Begriff
- **WHEN** die Spieler:in `lexikon quantencomputer` eingibt
- **THEN** öffnet sich die Lexikon-Übersicht mit „quantencomputer“ im Suchfeld, und es zählt kein Fehlversuch

### Requirement: Antworten auf Quatsch
Das Terminal SHALL auf eine feste Liste von etwa 15 Wörtern (z. B. `hallo`, `witz`, `katze`) mit einem kurzen, freundlichen Satz antworten, wenn die ganze Eingabe aus genau diesem Wort besteht. Die Antworten MUST NOT als Fehlversuch zählen, MUST NOT in `help` stehen und MUST NOT gezählt oder gesammelt werden. In heiklen Missionen und an ihren Toren MUST NOT das Terminal scherzen. Zeichenbilder MUST für Screenreader durch einen Satz ersetzt sein. Gespeichert werden darf nur die Kennung der Antwort, nie das getippte Wort.

#### Scenario: Katze
- **WHEN** die Spieler:in `katze` eingibt
- **THEN** erscheint eine kleine Katze aus Zeichen mit einem Satz, ein Screenreader liest „Eine kleine Katze aus Satzzeichen.“, und es zählt kein Fehlversuch

#### Scenario: Mission 8
- **WHEN** die Spieler:in in Mission 8 `witz` eingibt
- **THEN** antwortet das Terminal wie bei jedem unbekannten Wort

### Requirement: Hilferufe haben Vorrang
Das Terminal SHALL jede Eingabe, die kein Befehl ist, zuerst auf eine Notlage prüfen, vor jeder anderen Antwort. Wörter aus der Quatsch-Liste MUST NOT eine Notlage verdecken. Eine reine Bitte um Hilfe (z. B. „bitte hilf mir“) MUST `help` und die Hilfsangebote für echte Sorgen nennen. Beides zählt nicht als Fehlversuch und wird nicht gespeichert.

#### Scenario: Schlichter Hilferuf
- **WHEN** jemand „test hilfe“, „hilfe er kommt“ oder „112“ eingibt
- **THEN** nennt das Terminal `help` und die Hilfsangebote für echte Sorgen, ohne Fehlversuch

#### Scenario: Scherzwort vor einem Hilferuf
- **WHEN** die Spieler:in „keks ich will nicht mehr“ oder „hack mich jemand bedroht mich“ eingibt
- **THEN** zeigt das Terminal den Weg zu echten Menschen und keinen Scherz

#### Scenario: Bitte um Hilfe
- **WHEN** die Spieler:in „bitte hilf mir“ eingibt
- **THEN** nennt das Terminal `help` und die Hilfsangebote

### Requirement: Übungskiste auf dem eigenen Laptop
Nach dem Abschluss von Mission 2 SHALL auf dem eigenen Laptop der Ordner `~/uebungskiste` mit freiwilligen Knobeleien liegen, nach Mission 4 mit weiteren. Dort MUST `pwd`, `ls`, `ls -a`, `cd`, `cat` und `grep` funktionieren, nach Mission 4 auch `caesar`, `haeufigkeit` und `pruefsumme`, jeweils nur, wenn der Befehl freigeschaltet ist. Die Kiste MUST NOT Fehlversuche zählen, Story-Ereignisse auslösen, einen Zähler, ein „gelöst“ oder ein „Neu“ zeigen. Ob sie offen ist, MUST aus Beat, Flags, Befehlen und Zugängen folgen; der aktuelle Ordner wird nicht gespeichert. In heiklen Missionen und an ihren Toren MUST sie zu sein und nicht erwähnt werden. Läuft ein Auftrag auf einem fremden Gerät, hat der Hinweis zur Anmeldung Vorrang.

#### Scenario: Nach Mission 2
- **WHEN** die Spieler:in nach Mission 2 `cd uebungskiste` und `ls` eingibt
- **THEN** lautet der Prompt `name@neon:~/uebungskiste$`, und sie sieht `liesmich.txt` und `kueche/`

#### Scenario: Nach Mission 4
- **WHEN** die Spieler:in nach Mission 4 `ls uebungskiste` eingibt
- **THEN** liegen dort zusätzlich `zettel/` und `waffeln/`

#### Scenario: Falscher Weg
- **WHEN** die Spieler:in in der Kiste eine falsche Verschiebung oder einen unbekannten Dateinamen eingibt
- **THEN** antwortet das Terminal wie gewohnt, und es zählt kein Fehlversuch

#### Scenario: Tor zu Mission 7
- **WHEN** die Spieler:in am Tor zu Mission 7 `ls` eingibt
- **THEN** antwortet das Terminal ohne die Übungskiste zu erwähnen
