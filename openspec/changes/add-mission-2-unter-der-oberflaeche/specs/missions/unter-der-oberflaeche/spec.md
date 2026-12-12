# Spec Delta

## Purpose

Legt Mission 2 „Unter der Oberfläche“ fest. Im Auftrag einer erwachsenen AG-Leiterin findet die Spieler:in per Terminal versteckte Dateien und einen getarnten Prozess auf dem AG-Laptop, stoppt ihn innerhalb der Erlaubnis, löscht nichts und meldet die Funde.

## ADDED Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage der erwachsenen AG-Leiterin Frau Demir weiterleitet. Die Mail MUST einen Erlaubnis-Block mit Erlaubtem (ag-pc untersuchen, Dateien und Programme ansehen, verdächtige Programme anhalten) und Nicht-Erlaubtem (Dateien löschen ohne Rücksprache, private Ordner ohne Zustimmung öffnen) enthalten. Ohne Annahme startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** verbindet sich das Terminal mit „ag-pc“, und die Dateien-App wird freigeschaltet

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Natürlicher Einstieg nach Mission 1
Die Mission SHALL erst beginnen, wenn die Spieler:in nach dem Abschluss von Mission 1 die neue Mail selbst öffnet. Es MUST NOT einen Countdown oder eine Aufforderung außerhalb des Spiels geben.

#### Scenario: Pause zwischen den Missionen
- **WHEN** die Spieler:in nach Mission 1 das Spiel schließt und Tage später fortsetzt
- **THEN** wartet auf dem Desktop die ungelesene Mail der AG, ohne Zeitangabe oder Druck

### Requirement: Erinnerung an die Bericht-Wahl
Nyx SHALL zu Beginn der Mission in genau einer Zeile an die Bericht-Wahl aus Mission 1 erinnern. Die Zeile MUST davon abhängen, ob die Spieler:in damals zuerst das Teilen in der Gruppe gewählt hat, und MUST NOT beschämen.

#### Scenario: Gruppe war gewählt
- **WHEN** der Spielstand vermerkt, dass in Mission 1 zuerst das Teilen in der Gruppe gewählt wurde
- **THEN** erinnert Nyx freundlich daran, dass man Funde zuerst meldet, und nennt die Wahl nicht als Fehler

#### Scenario: Direkt gemeldet
- **WHEN** der Spielstand keine solche Wahl vermerkt
- **THEN** sagt Nyx in einer Zeile, dass der letzte Bericht sauber war

### Requirement: Datei der AG finden
Die Spieler:in SHALL die Datei `Probleme.txt` im Ordner `Dokumente/AG-Orga` des ag-pc finden und lesen, im Terminal mit `cd`, `ls` und `cat` oder über die Dateien-App. Die Datei MUST höchstens fünf Zeilen haben und den Namen des installierten Programms enthalten.

#### Scenario: Datei per Terminal gelesen
- **WHEN** die Spieler:in `cat Dokumente/AG-Orga/Probleme.txt` eingibt
- **THEN** zeigt das Terminal den Inhalt, und der Programmname „SkinGen PRO“ ist als Hinweis sammelbar

### Requirement: Versteckte Dateien entdecken
Der Home-Ordner des ag-pc SHALL die versteckten Ordner `.skingen` und `.einstellungen` enthalten, die nur `ls -a` zeigt. `.skingen` MUST eine Datei mit dem Tarnnamen und dem Pfad des Programms enthalten. `.einstellungen` ist ein harmloser Ablenker, den man durch Lesen als harmlos erkennt.

#### Scenario: ls ohne -a
- **WHEN** die Spieler:in im Home-Ordner `ls` eingibt
- **THEN** erscheinen nur die sichtbaren Ordner, ohne `.skingen`

#### Scenario: ls -a
- **WHEN** die Spieler:in `ls -a` eingibt
- **THEN** erscheinen zusätzlich `.skingen` und `.einstellungen`, und Nyx greift den Moment mit einem Satz auf

### Requirement: Private Ordner nur mit Zustimmung
Die Ordner unter `/home/lena/privat` SHALL gesperrt sein, bis Lena über Frau Demir zugestimmt hat. Ein Zugriffsversuch MUST eine freundliche Erklärung des Scopes zeigen und MUST NOT als Fehlversuch zählen.

#### Scenario: Gesperrter Ordner
- **WHEN** die Spieler:in vor der Zustimmung `cd /home/lena/privat` eingibt
- **THEN** meldet das Terminal, dass dieser Ordner privat ist und nur mit Zustimmung geöffnet wird

### Requirement: Die Grenze
Wenn die Spieler:in entdeckt, dass gemerkte Logins in Lenas privatem Ordner liegen, SHALL der Chat eine Wahl anbieten: Raptors Abkürzung (trotzdem hineinsehen), Lena über Frau Demir um Zustimmung bitten, oder nur melden. Die Abkürzung MUST zu einer erklärenden Antwort führen, ohne ausgeführt zu werden. Keine Wahl darf die Mission beenden oder als Fehlversuch zählen.

#### Scenario: Abkürzung gewählt
- **WHEN** die Spieler:in Raptors Abkürzung wählt
- **THEN** erklärt Nyx in höchstens zwei Sätzen, warum das nicht im Auftrag steht, Raptor lenkt ein
- **AND** die beiden anderen Möglichkeiten werden erneut angeboten, und die Wahl bleibt im Spielstand vermerkt

#### Scenario: Zustimmung erbeten
- **WHEN** die Spieler:in Lena um Zustimmung bitten lässt
- **THEN** erlaubt Lena nur den einen Unterordner mit der Kopie, und nur dieser wird zugänglich

#### Scenario: Nur melden
- **WHEN** die Spieler:in „nur melden“ wählt
- **THEN** geht die Mission ohne Nachteil weiter, und der Bericht vermerkt „Lena prüft selbst“

### Requirement: Keine Passwörter im Klartext
Dateien des ag-pc MUST gemerkte Logins nur mit Kontoname und verdecktem Passwort zeigen.

#### Scenario: Kopie gefunden
- **WHEN** die Spieler:in mit Lenas Zustimmung die Kopie liest
- **THEN** zeigt sie drei Kontonamen mit Passwörtern als Punkte und den Vermerk, dass das Senden fehlgeschlagen ist

### Requirement: Getarnten Prozess stoppen
`ps` SHALL die laufenden Prozesse mit PID, Name, CPU-Last und Pfad zeigen, darunter zwei Prozesse namens `systemhelper`: einen echten in `/system` und den getarnten im Ordner `.skingen`. Nur `kill` mit der PID des getarnten Prozesses löst den Hack-Moment aus.

#### Scenario: Richtiger Prozess
- **WHEN** die Spieler:in `kill` mit der PID des `systemhelper` aus `.skingen` eingibt
- **THEN** fällt die CPU-Anzeige, der Lüfter wird ruhig, die „Gratis-Skins!“-Fenster verschwinden, und ein abschaltbarer Effekt „PROZESS GESTOPPT“ erscheint im Fenster statt in einem Overlay

#### Scenario: Echter systemhelper
- **WHEN** die Spieler:in den `systemhelper` aus `/system` stoppen will
- **THEN** hält das Spiel den Prozess am Laufen, erklärt, dass er zum Rechner gehört, und zählt den Versuch nur für das Hilfe-Angebot

### Requirement: Schutz statt Schaden
`kill` SHALL nur auf dem ag-pc wirken. Ein Versuch, einen anderen als den getarnten Prozess zu stoppen, MUST NOT etwas verändern und MUST erklären, warum dieser Prozess bleibt.

#### Scenario: Benutzeroberfläche
- **WHEN** die Spieler:in die PID von `desktop` eingibt
- **THEN** antwortet das Spiel sinngemäß „Halt – das ist die Benutzeroberfläche der AG. Prüf erst, dann handle.“, und nichts wird beendet

### Requirement: Nichts löschen
Der Befehl `rm` SHALL in dieser Mission gesperrt bleiben. Seine Eingabe MUST mit Bezug auf den Auftrag beantwortet werden und MUST NOT als Fehlversuch zählen.

#### Scenario: rm eingegeben
- **WHEN** die Spieler:in `rm -r .skingen` eingibt
- **THEN** antwortet das Terminal sinngemäß „Löschen steht nicht im Auftrag. Erst fragen, dann handeln.“, und nichts wird gelöscht

### Requirement: Bericht an Frau Demir
Die Mission SHALL mit einem Bericht enden, in dem die Spieler:in Funde ankreuzt und Empfehlungen wählt. Funde und Empfehlungen MUST Ablenker enthalten. Mindestens eine Empfehlung MUST auf Mission 1 zurückgreifen (Passwörter der betroffenen Konten ändern). Das Löschen übernimmt laut Bericht die AG.

#### Scenario: Bericht abschicken
- **WHEN** die Spieler:in getarnten Prozess, versteckten Ordner und gemerkte Logins meldet und „Passwörter ändern“ empfiehlt
- **THEN** bestätigt Frau Demir den Bericht, und Nyx ordnet in höchstens drei Sätzen ein

#### Scenario: Folge der Grenz-Wahl
- **WHEN** die Spieler:in zuvor „nur melden“ gewählt hat
- **THEN** steht im Bericht „Lena prüft ihren Ordner selbst“ statt des Fundes der Kopie

### Requirement: Transfer ins eigene Leben
Nach dem Bericht SHALL ein freiwilliger „Check für dich“ dazu einladen, am eigenen Gerät den Task-Manager zu öffnen, nur anzusehen, nichts zu beenden und bei Unbekanntem eine erwachsene Person zu fragen. Antworten MUST NOT gespeichert werden.

#### Scenario: Check überspringen
- **WHEN** die Spieler:in den Check überspringt
- **THEN** geht die Mission ohne Nachteil weiter

### Requirement: Abschluss in einem Overlay
Die Mission SHALL mit genau einem Overlay enden, das Rangaufstieg, Freigeschaltetes, Export-Code und Pausenangebot zeigt. Innerhalb der Mission MUST NOT zwei Overlays unmittelbar aufeinander folgen.

#### Scenario: Missionsende
- **WHEN** die Spieler:in den Bericht abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt ein einziges Overlay Rang, Freischaltungen, Export-Code und Pausenangebot

### Requirement: root-Challenge Autostart
Die Mission SHALL eine optionale Challenge enthalten: herausfinden, warum das Programm nach einem Neustart wiederkäme, durch Finden des Autostart-Eintrags. Sie MUST in allen Stilen verfügbar sein, im Stil root hervorgehoben werden, MUST durch eine Eingabe statt durch Auswahl gelöst werden und MUST eine Reaktion von Nyx auslösen.

#### Scenario: Challenge gelöst
- **WHEN** die Spieler:in mit `grep skingen` in der Autostart-Datei den Eintrag findet
- **THEN** erkennt Nyx die Leistung an, und im Bericht erscheint der zusätzliche Fund „Autostart-Eintrag“

#### Scenario: Challenge übersprungen
- **WHEN** die Spieler:in die Challenge nicht angeht
- **THEN** kann sie die Mission vollständig abschließen

### Requirement: Entschärfte Darstellung
Die Mission SHALL Schadsoftware sachlich und ohne Panik darstellen: Fokus auf Erkennen und Hilfe holen. Sie MUST NOT echte Marken, Spieletitel oder Schreckensbilder verwenden und MUST klarstellen, dass keine Daten den ag-pc verlassen haben.

#### Scenario: Einordnung nach dem Fund
- **WHEN** die Spieler:in die gemerkten Logins entdeckt
- **THEN** sagt Nyx, dass das Senden fehlgeschlagen ist und das Ändern der Passwörter trotzdem richtig ist

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext der Mission im Stil admin (Mails, Chat, Dateien auf dem Lösungsweg, Overlays) MUST höchstens 1000 Wörter umfassen. Jede Nachricht von Nyx oder Raptor MUST im Stil admin höchstens drei Sätze haben, im Stil user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 1000 Wörtern
