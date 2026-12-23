# handbook Specification

## Purpose

Sammelt das im Spiel Gelernte als Hacker-Handbuch zum Nachschlagen. Kurze Kerntexte, optionale Vertiefung und Freischalten durch Spielen sorgen dafür, dass es als Werkzeug genutzt wird und nicht als Pflichtlektüre.

## Requirements

### Requirement: Einträge durch Spielen freischalten
Handbuch-Einträge SHALL durch Story-Ereignisse freigeschaltet werden. Ein neuer Eintrag MUST mit einer kurzen Meldung angekündigt werden und in der Übersicht mit der Markierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight` erscheinen, bis er geöffnet wurde.

#### Scenario: Eintrag nach dem ersten Hack
- **WHEN** die Spieler:in in Mission 1 erfolgreich in das Testkonto einloggt
- **THEN** wird der Eintrag „Passwörter“ freigeschaltet und eine Meldung „Neu im Handbuch“ erscheint

#### Scenario: Neuer Eintrag in der Übersicht
- **WHEN** die Spieler:in nach dem Freischalten das Handbuch öffnet
- **THEN** trägt der Eintrag „Passwörter“ die Markierung „Neu“ und den Hervorhebungsrahmen
- **AND** nach dem Öffnen des Eintrags verschwinden beide

### Requirement: Kurz- und Langfassung
Jeder Eintrag SHALL einen Kernsatz und eine Kurzerklärung von höchstens fünf Sätzen haben, sowie eine aufklappbare Vertiefung. Im Spielstil root MUST die Vertiefung standardmäßig aufgeklappt sein.

#### Scenario: Vertiefung öffnen
- **WHEN** die Spieler:in im Stil admin bei einem Eintrag „Mehr“ wählt
- **THEN** wird die Vertiefung unter der Kurzerklärung angezeigt

### Requirement: Übersicht mit Fortschritt
Das Handbuch SHALL alle freigeschalteten Einträge auflisten und anzeigen, wie viele Einträge im bisherigen Spiel freischaltbar sind, ohne gesperrte Inhalte zu verraten. Liste und Text MUST getrennt scrollen: Wer einen Eintrag wählt, sieht dessen Anfang, auch wenn der Eintrag weit unten in der Liste steht, das Fenster klein oder die Schrift „Sehr groß“ ist.

#### Scenario: Unterster Eintrag
- **WHEN** die Spieler:in die Liste nach unten scrollt und den letzten Eintrag wählt
- **THEN** ist der Anfang seines Textes sofort sichtbar, und der Eintrag bleibt in der Liste zu sehen

#### Scenario: Teilweise freigeschaltet
- **WHEN** die Spieler:in zwei von vier Einträgen des Prototyps freigeschaltet hat
- **THEN** zeigt das Handbuch die zwei Einträge und den Hinweis „2 von 4 entdeckt“

### Requirement: Echtes Leben
Einträge mit Bezug zur eigenen Sicherheit SHALL einen klar gekennzeichneten Abschnitt „Im echten Leben“ mit konkreten, ungefährlichen Handlungstipps enthalten.

#### Scenario: Eintrag Passwörter
- **WHEN** die Spieler:in den Eintrag „Passwörter“ öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit Tipps zu Passphrasen und unterschiedlichen Passwörtern

### Requirement: Brücke zum Lexikon
Ein Handbuch-Eintrag mit passendem Lexikon-Artikel SHALL einen Verweis „Mehr dazu im Lexikon“ zeigen, der das Lexikon-Fenster öffnet und den Artikel zeigt, bei einem zugeordneten Begriff direkt diesen Begriff. Die Handbuch-App MUST keinen eigenen Reiter „Lexikon“ mehr haben. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Handbuch-Einträge beziehen.

#### Scenario: Vom Eintrag zum Artikel
- **WHEN** die Spieler:in im Handbuch den Eintrag „Passwörter“ liest und „Mehr dazu im Lexikon“ wählt
- **THEN** öffnet sich das Lexikon-Fenster mit dem Artikel „Passwörter und Passphrasen“, und das Handbuch-Fenster bleibt offen

#### Scenario: Vom Eintrag zum Begriff
- **WHEN** die Spieler:in im Eintrag „Scannen nur mit Erlaubnis“ „Mehr dazu im Lexikon“ wählt
- **THEN** springt das Lexikon-Fenster zum Begriff „Portscan“

#### Scenario: Zählung bleibt
- **WHEN** die Spieler:in zwei von vier Handbuch-Einträgen freigeschaltet hat und das Lexikon deutlich mehr Artikel enthält
- **THEN** zeigt das Handbuch weiterhin „2 von 4 entdeckt“

### Requirement: Nachschlagen wird gebraucht
Ab Mission 2 SHALL jede Mission mindestens ein Rätsel enthalten, dessen Lösung eine Information aus einem zuvor freigeschalteten Handbuch-Eintrag nutzt. Die erste Hinweisstufe dieses Rätsels MUST auf den Eintrag verweisen.

#### Scenario: Prozess-Rätsel
- **WHEN** das Prozess-Rätsel in Mission 2 beginnt
- **THEN** ist der Eintrag „Prozesse“ freigeschaltet und erklärt die Spalten PID, CPU und Pfad
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Einträge zu Mission 2
Mission 2 SHALL die Einträge „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“ und „Gratis-Cheats als Falle“ freischalten. „Gratis-Cheats als Falle“ MUST einen Abschnitt „Im echten Leben“ enthalten, der rät, nichts dergleichen zu installieren und bei Verdacht eine erwachsene Person zu fragen.

#### Scenario: Eintrag Gratis-Cheats
- **WHEN** die Spieler:in den Eintrag „Gratis-Cheats als Falle“ öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, eine erwachsene Person zu fragen

### Requirement: Einträge zu Mission 3
Mission 3 SHALL die Einträge „IP-Adressen und Router“, „Ports“, „DNS“ und „Scannen nur mit Erlaubnis“ freischalten. „Ports“ MUST vor dem Port-Rätsel freigeschaltet sein und für die Ports 22, 23, 53, 80, 443, 445 und 631 sagen, wofür die Tür da ist. Dabei MUST er Port 23 als alten, unverschlüsselten Fernzugang kennzeichnen, der aus sein sollte. Die erste Hinweisstufe des Port-Rätsels MUST auf diesen Eintrag verweisen.

#### Scenario: Port-Rätsel
- **WHEN** das Port-Rätsel in Mission 3 beginnt
- **THEN** ist der Eintrag „Ports“ freigeschaltet und unterscheidet Port 22 (verschlüsselt) und Port 23 (unverschlüsselt)
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Scannen nur mit Erlaubnis
Der Eintrag „Scannen nur mit Erlaubnis“ SHALL spätestens zusammen mit `scan` freigeschaltet werden. Er MUST in kindgerechter Sprache § 202a StGB (unbefugter Zugang) und § 202c StGB (Vorbereiten, Werkzeuge beschaffen oder weitergeben) nennen. Er MUST sagen, dass echte Scan-Werkzeuge nur in eigenen Übungsumgebungen und mit Erlaubnis benutzt werden und dass `scan` im Spiel simuliert ist.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in nach der Freischaltung von `scan` das Handbuch öffnet
- **THEN** steht dort „Scannen nur mit Erlaubnis“ mit § 202a und § 202c und dem Satz, dass `scan` nur im Spiel wirkt

### Requirement: Scannen im echten Leben
Der Eintrag „Scannen nur mit Erlaubnis“ SHALL einen Abschnitt „Im echten Leben“ enthalten, der rät, keine Scan-Apps zu installieren, fremde Netze nie zu scannen und bei Fragen eine erwachsene Person einzubeziehen.

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, keine Scan-Apps zu installieren

### Requirement: Einträge zu Mission 4
Mission 4 SHALL die Einträge „Caesar und Häufigkeit“, „Prüfsummen und Hashes“, „Schlüssel statt Geheimverfahren“ und „Phishing erkennen“ freischalten, jeden zu Beginn des Beats, der ihn braucht. Inhalte, die schon in „Passwörter“ oder „Fake-Kontakte erkennen“ stehen, MUST NOT wiederholt, sondern verlinkt werden.

#### Scenario: Caesar-Eintrag
- **WHEN** die Spieler:in nach der Annahme des Auftrags „Caesar und Häufigkeit“ öffnet
- **THEN** erklärt der Eintrag die Verschiebung, die 25 möglichen Schlüssel und dass im Deutschen E der häufigste Buchstabe ist

### Requirement: Hashes als Einbahnstraße
Der Eintrag „Prüfsummen und Hashes“ SHALL erklären, dass eine Prüfsumme ein Fingerabdruck ist, dass gute Dienste Passwörter nur als Hash speichern und dass man einen Hash nicht zurückrechnen, sondern nur raten kann. Er MUST NOT eine Anleitung zum Raten oder Knacken enthalten und MUST sagen, dass die Prüfsumme im Spiel vereinfacht ist.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** steht dort, dass ein echter Dienst dein Passwort selbst nicht kennt und deshalb nie per Mail danach fragt

### Requirement: Schlüssel statt Geheimverfahren
Der Eintrag „Schlüssel statt Geheimverfahren“ SHALL erklären, dass bei moderner Verschlüsselung das Verfahren öffentlich und nur der Schlüssel geheim ist, dass Durchprobieren aussichtslos ist und dass der Schlüssel auf einem anderen Weg kommen soll als die verschlüsselte Datei.

#### Scenario: Zweiter Weg
- **WHEN** die Spieler:in den Eintrag im Schlüssel-Beat öffnet
- **THEN** steht dort, dass Datei und Schlüssel nicht in derselben Nachricht reisen

### Requirement: Phishing erkennen wird gebraucht
Der Eintrag „Phishing erkennen“ SHALL vor dem Postfach-Rätsel freigeschaltet sein und vier Warnzeichen nennen: Absenderadresse passt nicht, Linkziel passt nicht zum Linktext, Druck oder Geschenk, Frage nach Passwort, Code oder Geld. Er MUST sagen, dass Druck allein noch nichts beweist, dass aber eine falsche Adresse, ein falsches Linkziel oder die Frage nach Passwort, Code oder Geld schon einzeln reicht, um nicht zu klicken und auf anderem Weg nachzufragen. Die erste Hinweisstufe des Postfach-Rätsels MUST auf ihn verweisen.

#### Scenario: Postfach-Rätsel
- **WHEN** das Postfach-Rätsel in Mission 4 beginnt
- **THEN** ist der Eintrag „Phishing erkennen“ freigeschaltet und nennt die vier Warnzeichen
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Phishing im echten Leben
Der Eintrag „Phishing erkennen“ SHALL einen Abschnitt „Im echten Leben“ enthalten: nicht klicken, sondern die Seite selbst aufrufen; nach einem Klick oder einer Eingabe sofort eine erwachsene Person einbeziehen und das Passwort ändern. Die Vertiefung MUST sagen, dass Zurückschlagen auch gegen Betrüger:innen verboten ist (§ 202a, § 303b StGB).

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, nach einem Klick eine erwachsene Person einzubeziehen

### Requirement: Eintrag Passwort-Manager und geteilte Zugänge
Das Handbuch SHALL den Eintrag „Passwort-Manager und geteilte Zugänge“ bei der Einrichtung des Passwort-Managers in Mission 1 freischalten. Er MUST erklären: Ein Passwort-Manager merkt sich starke Passwörter, Zugänge kommen sicher geteilt statt per Mail oder Chat, sie gelten nur für einen Auftrag, und geteilt heißt einfügen, nicht ansehen. Inhalte aus „Passwörter“ MUST verlinkt statt wiederholt werden.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in nach der Einrichtung in Mission 1 den Eintrag öffnet
- **THEN** steht dort, dass man Zugänge im Passwort-Manager teilt, weil Passwörter in Mails und Chats mitgelesen oder weitergeleitet werden können, und er nennt keinen Lösungsmarker aus Mission 1

#### Scenario: Erste Hinweisstufe
- **WHEN** die Spieler:in bei der ersten Fernanmeldung die erste Hinweisstufe abruft
- **THEN** verweist sie auf diesen Eintrag

### Requirement: Passwort-Manager im echten Leben
Der Eintrag SHALL einen Abschnitt „Im echten Leben“ enthalten. Darin steht: einen Passwort-Manager mit einer erwachsenen Person aussuchen und einrichten, ein langes Hauptpasswort nur dafür, Zwei-Faktor einschalten, Passwörter nie per Chat oder Mail schicken. Außerdem: Fremde bekommen nie Fernzugriff auf das eigene Gerät, auch nicht bei angeblichen Support-Anrufen; dann auflegen und eine erwachsene Person holen.

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er den Rat, einen Passwort-Manager gemeinsam mit einer erwachsenen Person einzurichten, und die Warnung vor Fernzugriff für Fremde

#### Scenario: Keine Marken
- **WHEN** der automatische Test den Eintrag prüft
- **THEN** nennt er keinen echten Passwort-Manager und keine echte Firma

### Requirement: Kopfbild unter dem Kernsatz
Ein Eintrag MAY direkt unter dem Kernsatz ein ruhiges Bild zeigen: ein Standbild aus den Erklärvideos oder eine eigene Zeichnung. Der Platz MUST schon vor dem Laden frei sein, damit der Text nicht springt, und die Höhe MUST begrenzt sein. Das Bild MUST eine Beschreibung für Screenreader haben, den Bildern aus der gemeinsamen Bilderliste entsprechen und keine Rätsellösung zeigen. „Fake-Kontakte erkennen“, „Mobbing in Gruppen“ und „Wenn jemand dein Vertrauen ausnutzt“ MUST ohne Bild bleiben.

#### Scenario: Eintrag Prozesse
- **WHEN** die Spieler:in den Eintrag „Prozesse“ öffnet
- **THEN** zeigt das Bild zwei Programme mit gleichem Namen an zwei Orten
- **AND** weder Namen noch Orte aus Mission 2 kommen darin vor

#### Scenario: Große Schrift
- **WHEN** die Schrift „Sehr groß“ ist und das Fenster 1024 × 768 misst
- **THEN** ist unter dem Bild der Anfang der Kurzerklärung zu sehen

### Requirement: Ports als Tabelle
Der Eintrag „Ports“ SHALL die Portnummern in einer Tabelle mit den Spalten Port, Wofür und Verschlüsselt zeigen statt als Aufzählung im Fließtext. Die Wörter der Tabelle MUST im Lesebudget von Mission 3 mitzählen.

#### Scenario: Port nachschlagen
- **WHEN** die Spieler:in Port 23 nachschlägt
- **THEN** sagt eine Zeile, dass es ein alter, unverschlüsselter Fernzugang ist, der aus sein sollte
