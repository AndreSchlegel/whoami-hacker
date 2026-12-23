# remote-login Specification

## Purpose

Legt fest, wie sich die Spieler:in an einem fremden Gerät an- und wieder abmeldet: nur mit einem Zugang aus dem Auftrag, eingefügt aus dem Passwort-Manager, mit einem spürbaren Wechsel auf das fremde Gerät und zurück auf den eigenen Laptop.

## Requirements

### Requirement: Annehmen verbindet nicht
„Auftrag annehmen“ SHALL die Spieler:in nicht mit einem fremden Gerät verbinden. Der Auftrag MUST stattdessen einen geteilten Zugang für genau dieses Gerät in den Passwort-Manager legen. Bis zur Anmeldung arbeitet die Spieler:in auf ihrem eigenen Laptop.

#### Scenario: Nach dem Annehmen in Mission 2
- **WHEN** die Spieler:in in Mission 2 „Auftrag annehmen“ wählt
- **THEN** lautet der Prompt weiter `name@neon:~$`, und im Passwort-Manager liegt ein aktiver Zugang für ag-pc

### Requirement: Anmelden im Terminal
`verbinde <gerät>` SHALL eine Anmeldung an einem Gerät beginnen, für das ein aktiver Zugang im Passwort-Manager liegt. Das Terminal MUST das Gerät und das Konto aus dem Zugang nennen und dann auf den Zugang warten. Gültig wird der Zugang nur durch Einfügen aus dem Passwort-Manager.

#### Scenario: Anmeldung beginnt
- **WHEN** die Spieler:in mit aktivem Zugang für ag-pc `verbinde ag-pc` eingibt
- **THEN** zeigt das Terminal „Verbinde mit ag-pc …“ und „Konto: ag“ und wartet mit der Zeile „Zugang:“ auf den Zugang aus dem Passwort-Manager

#### Scenario: Zugang einfügen
- **WHEN** das Terminal auf den Zugang für ag-pc wartet und die Spieler:in im Passwort-Manager beim Zugang „Anmelden“ wählt
- **THEN** zeigt das Terminal „Zugang: •••••••• (aus dem Passwort-Manager)“, und die Anmeldung gelingt

### Requirement: Anmelden aus dem Passwort-Manager
Der Passwort-Manager SHALL bei jedem aktiven Zugang den Knopf „Anmelden“ anbieten. Er MUST dieselbe Anmeldung auslösen wie `verbinde <gerät>` mit eingefügtem Zugang, das Terminal-Fenster öffnen und dort den gleichwertigen Befehl zeigen.

#### Scenario: Ohne Terminal anmelden
- **WHEN** die Spieler:in im Stil user im Passwort-Manager beim Zugang für kiste-pc „Anmelden“ wählt
- **THEN** öffnet sich das Terminal mit `verbinde kiste-pc`, den Anmeldezeilen und dem Gruß des kiste-pc

### Requirement: Spürbarer Wechsel auf das fremde Gerät
Nach einer gelungenen Anmeldung SHALL das Terminal einen Gruß des Geräts in höchstens zwei Zeilen zeigen: Gerät, Besitzer:in und wer die Fernwartung erlaubt hat. Danach MUST der Prompt das Konto des Geräts statt des Hackernamens zeigen, z. B. `ag@ag-pc:~$`.

#### Scenario: Gruß des ag-pc
- **WHEN** die Anmeldung am ag-pc gelingt
- **THEN** zeigt das Terminal sinngemäß „Angemeldet auf ag-pc, dem Laptop der Schülerzeitungs-AG. Fernwartung durch NEON, erlaubt von Frau Demir.“, und der Prompt lautet `ag@ag-pc:~$`

### Requirement: whoami auf dem fremden Gerät
`whoami` SHALL auf einem fremden Gerät das Konto des Geräts nennen und in einem Satz sagen, dass man auf dem eigenen Laptop der eigene Hackername ist. Auf dem eigenen Laptop MUST `whoami` unverändert den Hackernamen ausgeben.

#### Scenario: whoami auf dem kiste-pc
- **WHEN** die Spieler:in angemeldet auf dem kiste-pc `whoami` eingibt
- **THEN** antwortet das Terminal mit `kiste` und dem Satz, dass sie auf ihrem Laptop `name` ist

### Requirement: Abmelden
`trennen` SHALL die Sitzung auf dem fremden Gerät beenden und zur Zeile „Abgemeldet von <gerät>. Du bist wieder auf deinem Laptop.“ führen. Danach MUST der Prompt wieder `name@neon:~$` lauten. `exit`, `logout` und `abmelden` MUST dasselbe tun. Abmelden ist jederzeit erlaubt und zählt nie als Fehlversuch.

#### Scenario: Abmelden vom ag-pc
- **WHEN** die Spieler:in angemeldet auf dem ag-pc `exit` eingibt
- **THEN** meldet das Terminal „Abgemeldet von ag-pc. Du bist wieder auf deinem Laptop.“, und der Prompt lautet `name@neon:~$`

#### Scenario: Schon auf dem eigenen Laptop
- **WHEN** die Spieler:in ohne Anmeldung `trennen` eingibt
- **THEN** antwortet das Terminal, dass sie schon auf ihrem Laptop ist, ohne Fehlversuch

### Requirement: Stand je Gerät bleibt erhalten
Beim Abmelden SHALL der Stand auf dem Gerät erhalten bleiben: Pfad, gestoppte Prozesse, Zustimmungen und Netzwerkzustand. Eine erneute Anmeldung am selben Gerät MUST an diesem Stand weitermachen.

#### Scenario: Abmelden mitten in Mission 2
- **WHEN** die Spieler:in nach dem Stoppen des getarnten Prozesses `trennen` und danach wieder `verbinde ag-pc` eingibt
- **THEN** ist der Prozess weiterhin gestoppt, und der Pfad ist derselbe wie vor dem Abmelden

#### Scenario: Repariertes Netz nach Mission 3
- **WHEN** die Spieler:in sich am Ende von Mission 3 abmeldet und sich in Mission 4 wieder am kiste-pc anmeldet
- **THEN** ist die DNS-Einstellung weiterhin repariert, und `kiste.example` bleibt im Browser erreichbar

### Requirement: Zugang wird nie getippt
Solange das Terminal auf einen Zugang wartet, SHALL es Eingaben maskiert als Punkte zeigen. Mit Enter abgeschickte Eingaben MUST es verwerfen, ohne sie zu prüfen, und mit „Zugänge tippen wir nicht ab. Füge ihn aus dem Passwort-Manager ein.“ beantworten. Solche Eingaben MUST NOT in Zeilen, Verlauf, Spielstand oder Export-Code landen und zählen nicht als Fehlversuch.

#### Scenario: Passwort eingetippt
- **WHEN** die Spieler:in in der Zeile „Zugang:“ `geheim123` tippt und Enter drückt
- **THEN** zeigt das Terminal während des Tippens nur Punkte, antwortet mit dem Hinweis auf den Passwort-Manager, und weder Verlauf noch Spielstand enthalten `geheim123`

### Requirement: Anmeldung abbrechen
Eine wartende Anmeldung SHALL sich mit Escape, Strg+C oder dem Knopf „Abbrechen“ beenden lassen. Das Terminal MUST dann „Anmeldung abgebrochen.“ melden und auf dem eigenen Laptop bleiben. Nach dem Neuladen MUST keine Anmeldung mehr warten.

#### Scenario: Escape
- **WHEN** das Terminal auf den Zugang wartet und die Spieler:in Escape drückt
- **THEN** meldet das Terminal „Anmeldung abgebrochen.“, und der Prompt lautet `name@neon:~$`

### Requirement: Nur mit Zugang aus dem Auftrag
Ohne aktiven Zugang für ein Gerät SHALL `verbinde` keine Anmeldung beginnen. Das Terminal MUST erklären, dass es Zugänge nur mit einem Auftrag gibt und dass Raten oder Ausprobieren ein Eindringen ohne Erlaubnis wäre (Kodex-Punkt 1). Das MUST NOT als Fehlversuch zählen.

#### Scenario: Gerät ohne Zugang
- **WHEN** die Spieler:in in Mission 3 vor dem Annehmen des Auftrags `verbinde kiste-pc` eingibt
- **THEN** antwortet das Terminal, dass es für kiste-pc keinen Zugang gibt und Zugänge nur mit einem Auftrag kommen, und es entsteht keine Sitzung

#### Scenario: Beendete Freigabe
- **WHEN** die Spieler:in nach dem Ende von Mission 2 `verbinde ag-pc` eingibt
- **THEN** antwortet das Terminal, dass Frau Demir die Freigabe beendet hat und man sich ohne neuen Auftrag nicht anmeldet

### Requirement: Nur Geräte aus dem Spiel
`verbinde` SHALL nur Gerätenamen aus den Inhaltsdaten des Spiels kennen. Unbekannte Namen MUST mit „Dieses Gerät kennt die Fernwartung nicht.“ beantwortet werden. Echte Adressen oder Namen außerhalb von `.example` und `.test` MUST den Übungs-Hinweis des Terminals erhalten. Adressen im Übungsnetz MUST auf den Gerätenamen aus dem Auftrag verweisen. Nichts davon zählt als Fehlversuch.

#### Scenario: Gerät eines Gasts
- **WHEN** die Spieler:in in Mission 3 `verbinde handy-von-mia` eingibt
- **THEN** antwortet das Terminal, dass die Fernwartung dieses Gerät nicht kennt, ohne Fehlversuch

#### Scenario: Echte Adresse
- **WHEN** die Spieler:in `verbinde 8.8.8.8` eingibt
- **THEN** erhält sie den Übungs-Hinweis, und es entsteht keine Netzwerkanfrage

### Requirement: Robuste Anmelde-Eingaben
`verbinde` SHALL sein Argument auf 63 Zeichen kürzen und Geräte und Zugänge nur über eigene Schlüssel der Inhaltsdaten nachschlagen. Eingaben wie `__proto__`, `constructor`, `toString` oder `hasOwnProperty` MUST als unbekanntes Gerät beantwortet werden, ohne Absturz und ohne Änderung des Spielstands.

#### Scenario: Prototyp-Name
- **WHEN** die Spieler:in `verbinde __proto__` oder `verbinde constructor` eingibt
- **THEN** antwortet das Terminal mit „Dieses Gerät kennt die Fernwartung nicht.“, und der Spielstand bleibt gültig

### Requirement: Eine Sitzung zur Zeit
Ist die Spieler:in schon an einem Gerät angemeldet, SHALL `verbinde` mit einem anderen Gerät auf `trennen` verweisen. `verbinde` mit demselben Gerät MUST sagen, dass sie schon dort ist. Beides zählt nicht als Fehlversuch.

#### Scenario: Schon angemeldet
- **WHEN** die Spieler:in angemeldet auf dem kiste-pc `verbinde kiste-pc` eingibt
- **THEN** antwortet das Terminal, dass sie schon auf kiste-pc angemeldet ist

### Requirement: Fern-Befehle nur mit Anmeldung
Befehle und Apps, die auf einem fremden Gerät arbeiten (Dateibefehle, Prozesse, Netz- und Krypto-Befehle, Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige), SHALL ohne Anmeldung nichts ausführen. Sie MUST stattdessen sagen, dass man auf dem eigenen Laptop ist, und `verbinde <gerät>` mit dem Gerät des laufenden Auftrags nennen, ohne Fehlversuch. Ohne laufenden Auftrag MUST der Hinweis stattdessen den Weg zur Übungskiste nennen, wenn sie offen ist (Capability `terminal`); nur dort lesen Datei- und Krypto-Befehle ohne Anmeldung. Prozess- und Netzbefehle bleiben gesperrt.

#### Scenario: ps ohne Auftrag
- **WHEN** die Spieler:in nach Mission 2 ohne laufenden Auftrag `ps` eingibt
- **THEN** sagt das Terminal, dass gerade kein Auftrag läuft und in der Übungskiste etwas zum Knobeln liegt, und nennt `cd uebungskiste`

#### Scenario: ls ohne Anmeldung
- **WHEN** die Spieler:in in Mission 2 nach dem Annehmen, aber vor der Anmeldung `ls` eingibt
- **THEN** antwortet das Terminal, dass sie auf ihrem Laptop ist und sich mit `verbinde ag-pc` anmeldet

#### Scenario: Dateien ohne Anmeldung
- **WHEN** die Spieler:in nach dem Abmelden die Dateien-App öffnet
- **THEN** zeigt die App einen Hinweis zum Anmelden statt eines Dateibaums

### Requirement: Gerätekennung folgt der Sitzung
Die Gerätekennung der Capability `device-context` SHALL erst nach gelungener Anmeldung das fremde Gerät zeigen und nach dem Abmelden wieder das eigene Notebook. Während das Terminal auf den Zugang wartet, MUST sie „Anmeldung an <gerät> …“ zeigen. Je Anmeldung und Abmeldung MUST die Live-Region genau eine kurze Ansage machen.

#### Scenario: Ansage beim Anmelden
- **WHEN** die Anmeldung am ag-pc gelingt
- **THEN** sagt die Live-Region einmal „Angemeldet auf ag-pc (Fernwartung)“ an, und die Taskleiste zeigt ag-pc

#### Scenario: Ansage beim Abmelden
- **WHEN** die Spieler:in sich vom ag-pc abmeldet
- **THEN** sagt die Live-Region einmal „Zurück auf deinem Notebook“ an

### Requirement: Anmelden wirkt nur im eigenen Beat
Ein Anmelde- oder Abmelde-Schritt der Story SHALL nur durch eine Anmeldung bzw. Abmeldung erledigt werden, die in diesem Beat geschieht oder dort schon besteht. Anmeldungen und Abmeldungen aus früheren Beats oder Missionen MUST NOT einen späteren Schritt vorab erledigen.

#### Scenario: Abmelden zwischendurch
- **WHEN** die Spieler:in sich in Mission 2 vor dem Bericht ab- und wieder anmeldet
- **THEN** bleibt der Abmelde-Schritt am Ende von Mission 2 offen, bis sie sich dort abmeldet

#### Scenario: Anmeldung aus Mission 3
- **WHEN** die Spieler:in in Mission 4 den Auftrag annimmt, nachdem sie sich in Mission 3 am kiste-pc angemeldet hatte
- **THEN** wartet Mission 4 auf eine neue Anmeldung mit dem neuen Zugang
