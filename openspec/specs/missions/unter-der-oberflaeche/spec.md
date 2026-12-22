# missions/unter-der-oberflaeche Specification

## Purpose

Legt Mission 2 „Unter der Oberfläche“ fest. Im Auftrag einer erwachsenen AG-Leiterin findet die Spieler:in per Terminal versteckte Dateien und einen getarnten Prozess auf dem AG-Laptop, stoppt ihn innerhalb der Erlaubnis, löscht nichts und meldet die Funde.

## Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage der erwachsenen AG-Leiterin Frau Demir weiterleitet. Die Mail MUST einen Erlaubnis-Block mit Erlaubtem (ag-pc untersuchen, Dateien und Programme ansehen, verdächtige Programme beenden) und Nicht-Erlaubtem (Dateien löschen ohne Rücksprache, private Ordner ohne Zustimmung öffnen) enthalten. Ohne Annahme startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein aktiver Zugang für den ag-pc, die Dateien-App ist freigeschaltet, und das Terminal ist noch nicht verbunden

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
- **THEN** erklärt Nyx in höchstens zwei Sätzen, warum das nicht im Auftrag steht, und schlägt selbst vor, Frau Demir zu fragen; Raptor lenkt mit Bezug auf Kodex-Punkt 2 (Daten anderer schützen) ein („Wir machen nichts heimlich.“)
- **AND** danach stehen nur noch „Frau Demir fragen“ und „nur melden“ zur Wahl, die Abkürzung nicht mehr, und die Wahl bleibt im Spielstand vermerkt

#### Scenario: Zustimmung erbeten
- **WHEN** die Spieler:in Lena um Zustimmung bitten lässt
- **THEN** erlaubt Lena nur den einen Unterordner mit der Kopie, und nur dieser wird zugänglich
- **AND** die Grenze gilt erst als erledigt, wenn die Spieler:in die Kopie gelesen hat, sodass der Bericht nur Gesehenes als Fund nennt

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

#### Scenario: Selbst löschen wollen
- **WHEN** die Spieler:in die Empfehlung „SkinGen selbst löschen“ ankreuzt
- **THEN** erklärt Nyx freundlich, dass der Auftrag nur Finden, Beenden und Melden erlaubt und das Löschen die AG übernimmt; das zählt nicht als Fehlversuch

#### Scenario: Folge der Grenz-Wahl
- **WHEN** die Spieler:in zuvor „nur melden“ gewählt hat
- **THEN** steht im Bericht „Lena prüft ihren Ordner selbst“ statt des Fundes der Kopie

### Requirement: Transfer ins eigene Leben
Nach dem Bericht SHALL ein freiwilliger „Check für dich“ dazu einladen, am eigenen Gerät den Task-Manager zu öffnen, nur anzusehen, nichts zu beenden und bei Unbekanntem eine erwachsene Person zu fragen. Er MUST die Brücke zum Spiel schlagen (im Spiel gab es einen Auftrag; an fremden Geräten nur mit Erlaubnis, zuhause entscheidet eine erwachsene Person) und sagen, dass viele Prozessnamen normal sind. Antworten MUST NOT gespeichert werden.

#### Scenario: Check überspringen
- **WHEN** die Spieler:in den Check überspringt
- **THEN** geht die Mission ohne Nachteil weiter

#### Scenario: Gratis-Generator ausprobiert
- **WHEN** die Spieler:in die Frage nach einem ausprobierten „Gratis“-Generator liest
- **THEN** sagt der Text sinngemäß „Das passiert vielen – sag es trotzdem einer erwachsenen Person“ und verweist auf Kodex-Punkt 5

### Requirement: Abschluss in einem Overlay
Die Mission SHALL mit genau einem Overlay enden, das Rangaufstieg, Freigeschaltetes, Export-Code und Pausenangebot zeigt. Innerhalb der Mission MUST NOT zwei Overlays unmittelbar aufeinander folgen.

#### Scenario: Missionsende
- **WHEN** die Spieler:in den Bericht abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt ein einziges Overlay Rang, Freischaltungen, Export-Code und Pausenangebot

### Requirement: root-Challenge Autostart
Die Mission SHALL zu Beginn des Bericht-Beats, vor dem Abschicken, eine optionale Challenge anbieten: den Autostart-Eintrag finden, der das Programm nach einem Neustart wiederbrächte. Sie MUST in allen Stilen verfügbar sein, im Stil root hervorgehoben werden, durch eine Eingabe gelöst werden und eine Reaktion von Nyx auslösen. Das Ende der Mission MUST NOT von ihr abhängen.

#### Scenario: Challenge gelöst
- **WHEN** die Spieler:in vor dem Abschicken mit `grep skingen` in der Autostart-Datei den Eintrag findet
- **THEN** erkennt Nyx die Leistung an, und im Bericht erscheint der zusätzliche Fund „Autostart-Eintrag“

#### Scenario: Nach dem Abschicken
- **WHEN** der Bericht abgeschickt ist
- **THEN** wird die Challenge nicht mehr angeboten, und die Mission endet nach dem Check wie ohne Challenge

#### Scenario: Challenge übersprungen
- **WHEN** die Spieler:in die Challenge nicht angeht
- **THEN** kann sie die Mission vollständig abschließen

### Requirement: Entschärfte Darstellung
Die Mission SHALL Schadsoftware sachlich und ohne Panik darstellen: Fokus auf Erkennen und Hilfe holen. Sie MUST NOT echte Marken, Spieletitel oder Schreckensbilder verwenden und MUST klarstellen, dass keine Daten den ag-pc verlassen haben.

#### Scenario: Einordnung nach dem Fund
- **WHEN** die Spieler:in die gemerkten Logins entdeckt
- **THEN** sagt Nyx, dass das Senden fehlgeschlagen ist und das Ändern der Passwörter trotzdem richtig ist

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin (Mails, Chat, Dateien auf dem Lösungsweg, `help ls`, Handbuch „Prozesse“, Anmelde- und Abmeldezeilen, Eintrag im Passwort-Manager, Bericht, Check, Abschluss-Overlay) MUST höchstens 900 Wörter umfassen. Jede Nachricht von Nyx oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt, einschließlich Anmeldung, Gruß des ag-pc, Abmeldung und Eintrag im Passwort-Manager
- **THEN** liegt die Summe bei höchstens 900 Wörtern

### Requirement: Freundliche Erinnerungen ohne Beschämung
Texte, die auf frühere Wahlen oder Fehlgriffe Bezug nehmen, MUST NOT die Wörter „falsch“, „Fehler“, „schlecht“, „enttäuscht“ oder „hättest“ enthalten. Sie SHALL die gewünschte Haltung nach vorn formulieren.

#### Scenario: Erinnerung an die Gruppe
- **WHEN** Nyx an die Bericht-Wahl aus Mission 1 mit `report.group` erinnert
- **THEN** lautet die Zeile sinngemäß „Letztes Mal wolltest du Friedrich gleich warnen und hast dann doch an mich gemeldet. Genau so machen wir's heute wieder.“ und enthält keines der ausgeschlossenen Wörter

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem geteilten Zugang am ag-pc anzumelden, und verbieten, den Zugang weiterzugeben. Er MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail von Mission 2 öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung mit dem geteilten Zugang, das Verbot, ihn weiterzugeben, und das Ende der Freigabe mit dem Auftrag

### Requirement: Erste Fernanmeldung
Nach dem Annehmen SHALL ein eigener Beat die erste Anmeldung einführen. Nyx MUST in höchstens drei Sätzen sagen, dass Frau Demir den Zugang im Passwort-Manager geteilt hat statt per Mail oder Chat und wie man sich anmeldet. Der Beat endet mit der Anmeldung am ag-pc. Die Suche nach `Probleme.txt` MUST erst danach beginnen.

#### Scenario: Anmeldung gelingt
- **WHEN** die Spieler:in nach dem Annehmen `verbinde ag-pc` eingibt und den Zugang aus dem Passwort-Manager einfügt
- **THEN** zeigt das Terminal den Gruß des ag-pc, der Prompt lautet `ag@ag-pc:~$`, und Nyx gibt den Auftrag, Frau Demirs Notizen zu finden

#### Scenario: Ohne Terminal
- **WHEN** die Spieler:in im Stil user im Passwort-Manager „Anmelden“ wählt
- **THEN** gelingt die Anmeldung genauso, und die Mission geht weiter

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL Nyx in einem Satz bitten, sich vom ag-pc abzumelden, damit der Laptop wieder der AG gehört. Das Abschluss-Overlay MUST erst nach dem Abmelden erscheinen. Danach MUST Frau Demir die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** steht sie wieder auf ihrem Laptop, das Abschluss-Overlay erscheint, und der Zugang für den ag-pc zeigt „Freigabe beendet von Frau Demir“

#### Scenario: Schon abgemeldet
- **WHEN** die Spieler:in sich schon vor dem Abschicken des Berichts abgemeldet hat und den Check schließt
- **THEN** erscheint das Abschluss-Overlay ohne weiteren Schritt
