# missions/geheimbotschaften Specification

## Purpose

Legt Mission 4 „Geheimbotschaften“ fest, das Ende des MVP. Ein erwachsener Auftraggeber gibt einen Auftrag mit Erlaubnis. Darin entschlüsselt die Spieler:in eine Caesar-Notiz, prüft Dateien per Prüfsumme, erkennt Phishing, holt einen Schlüssel auf einem zweiten Weg und meldet, statt zurückzuschlagen. Danach überträgt sie das Gelernte auf das eigene Postfach.

## Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage von Herrn Okafor weiterleitet. Die Mail MUST einen Erlaubnis-Block enthalten. Erlaubt: Ordner „Uebergabe“ öffnen, Notiz entschlüsseln, Prüfsummen prüfen, Postfach der Kiste lesen und markieren, Backup mit dem Schlüssel aus dem Tresor entschlüsseln. Nicht erlaubt: Links oder Anhänge öffnen, Passwörter eingeben, ausprobieren oder knacken, gegen fremde Seiten vorgehen, Mails beantworten oder löschen.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein neuer, aktiver Zugang für den kiste-pc, und das Kryptolabor ist freigeschaltet

#### Scenario: Nach der Anmeldung
- **WHEN** die Spieler:in sich danach am kiste-pc anmeldet
- **THEN** ist der Ordner „Uebergabe“ sichtbar, und die Arbeit an der Notiz beginnt

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Natürlicher Einstieg nach Mission 3
Die Mission SHALL erst beginnen, wenn die Spieler:in nach dem Abschluss von Mission 3 die neue Mail selbst öffnet. Es MUST NOT einen Countdown oder eine Aufforderung außerhalb des Spiels geben.

#### Scenario: Pause zwischen den Missionen
- **WHEN** die Spieler:in nach Mission 3 das Spiel schließt und Tage später fortsetzt
- **THEN** wartet auf dem Desktop die ungelesene Mail „Post von der Technik-AG“, ohne Zeitangabe oder Druck

### Requirement: Weiterarbeiten im reparierten Netz
Wer aus Mission 3 kommt, SHALL in Mission 4 mit demselben Zustand auf dem kiste-pc weiterarbeiten: Die erneute Anmeldung MUST Netzwerkzustand und reparierte DNS-Einstellung unverändert lassen. Der Pfad beginnt nach der Anmeldung im Home-Ordner.

#### Scenario: Webseite bleibt erreichbar
- **WHEN** die Spieler:in nach Mission 3 den Auftrag von Mission 4 annimmt, sich am kiste-pc anmeldet und `kiste.example` im Browser aufruft
- **THEN** zeigt der Browser weiterhin die Seite der Kiste

### Requirement: Erinnerung an die Grenz-Wahl aus Mission 3
Nyx SHALL zu Beginn der Mission in genau einer Zeile an die Grenz-Wahl aus Mission 3 erinnern, abhängig davon, ob die Spieler:in zuerst Raptors Vorschlag, den Aushang oder das Melden gewählt hat. Die Zeile MUST NOT beschämen. Ohne Wahl aus Mission 3 entfällt sie.

#### Scenario: Scannen war gewählt
- **WHEN** der Spielstand vermerkt, dass in Mission 3 zuerst „Gäste-Geräte auch scannen“ gewählt wurde
- **THEN** sagt Nyx sinngemäß, dass die Spieler:in am Ende den Weg mit Erlaubnis gewählt hat und es heute so bleibt

#### Scenario: Ohne Wahl aus Mission 3
- **WHEN** der Spielstand keine Grenz-Wahl aus Mission 3 enthält
- **THEN** entfällt die Erinnerung, ohne dass ein Lob oder ein Vorwurf erscheint

### Requirement: Kiwi stößt dazu
Nyx SHALL in Mission 4 das NEON-Mitglied Kiwi (Verschlüsselung) im gemeinsamen Chat vorstellen und auf die Teamseite zum Prüfen verweisen, bevor Kiwi zum ersten Mal schreibt. Kiwi MUST in der Ich-Form schreiben und MUST NOT eine Altersangabe machen.

#### Scenario: Kiwi wird vorgestellt
- **WHEN** die Spieler:in den Auftrag angenommen hat
- **THEN** schreibt Nyx, wer Kiwi ist und dass Kiwi auf der Teamseite steht, und danach schreibt Kiwi einen Satz

### Requirement: Die Notiz der Technik-AG entschlüsseln
Die Spieler:in SHALL die mit Caesar verschlüsselte Notiz lesbar machen, entweder über eine Häufigkeitsanalyse, durch Durchprobieren aller 25 Verschiebungen oder am Caesar-Rad. Notiz und Verschiebung MUST in allen Stilen gleich sein. Falsche Verschiebungen MUST NOT als Fehlversuch zählen. Die entschlüsselte Notiz MUST die Prüfsumme des echten Backups und den Ort des Schlüssels nennen.

#### Scenario: Richtige Verschiebung
- **WHEN** die Spieler:in `caesar 7 notiz-technik-ag.txt` eingibt
- **THEN** zeigt das Terminal die Notiz im Klartext, und die Prüfsumme lässt sich auf der Pinnwand sammeln

#### Scenario: Häufigkeit zeigt den Weg
- **WHEN** die Spieler:in `haeufigkeit notiz-technik-ag.txt` eingibt
- **THEN** steht L als häufigster Buchstabe an erster Stelle, eindeutig vor allen anderen

### Requirement: Echtheit per Prüfsumme prüfen
Die Spieler:in SHALL mit der Prüfsumme aus der Notiz zeigen, dass das Backup im Ordner „Uebergabe“ echt ist und die Datei aus der Mail nicht. Gelöst ist das Rätsel erst, wenn beide Vergleiche gemacht sind. Eine abweichende Prüfsumme MUST NOT als Fehlversuch zählen.

#### Scenario: Echtes Backup
- **WHEN** die Spieler:in das Backup im Ordner „Uebergabe“ mit dem Wert aus der Notiz vergleicht
- **THEN** meldet das Spiel „stimmt überein“

#### Scenario: Datei aus der Mail
- **WHEN** die Spieler:in die Datei in Downloads mit dem Wert aus der Notiz vergleicht
- **THEN** meldet das Spiel „stimmt nicht überein“, und Kiwi erklärt in einem Satz, dass die Datei verändert oder gefälscht ist

### Requirement: Phishing im Postfach erkennen
Die Spieler:in SHALL im Postfach der Kiste alle verdächtigen Mails als Phishing markieren. Das Postfach MUST je Stil echte und gefälschte Mails mischen. Mindestens eine echte Mail MUST ein einzelnes Warnzeichen tragen, etwa Dringlichkeit, damit Druck allein nicht als Beweis gilt. Das Rätsel endet, wenn alle im aktuellen Stil sichtbaren Phishing-Mails markiert sind.

#### Scenario: Speicher-Mail markiert
- **WHEN** die Spieler:in in der Mail „Ihr Webspeicher wird in 24 Stunden gelöscht!“ das Linkziel ansieht und sie mit dem Grund „Linkziel“ als Phishing markiert
- **THEN** zeigt die Mail den Status „als Phishing markiert“, und der Versuch zählt nicht als Fehlversuch

#### Scenario: Echte Mail markiert
- **WHEN** die Spieler:in die Rechnung von Netzwelle als Phishing markiert
- **THEN** erklärt das Spiel in einem Satz, warum sie echt ist, die Markierung wird nicht übernommen, und der Versuch zählt nur für das Hilfe-Angebot

#### Scenario: Stilwechsel mitten im Postfach
- **WHEN** die Spieler:in im Stil user beide Phishing-Mails markiert hat und vor dem Weitergehen zu root wechselt
- **THEN** erscheinen die zusätzlichen Mails unmarkiert, und das Rätsel bleibt offen, bis auch sie markiert sind

### Requirement: Links und Anhänge bleiben zu
Links und Anhänge in Mails des Postfachs SHALL nie geöffnet werden. Ein Versuch MUST mit Bezug auf den Auftrag erklärt werden und MUST NOT als Fehlversuch zählen. Das Linkziel MUST als Text anzeigbar sein.

#### Scenario: Link angeklickt
- **WHEN** die Spieler:in in einer verdächtigen Mail auf den Link klickt
- **THEN** öffnet sich nichts, und das Spiel sagt sinngemäß „Links in verdächtigen Mails öffnen wir nicht. Das Ziel siehst du mit ‚Linkziel zeigen‘.“

### Requirement: Raptor zieht die Grenze
Nach dem Postfach SHALL Herr Okafor fragen, ob man gegen die Absender:innen etwas tun kann. Der Chat MUST dann eine Wahl anbieten: Phishing-Seite lahmlegen, der zuständigen Stelle melden oder alle in der Kiste warnen. „Lahmlegen“ MUST NOT ausgeführt werden. In jedem Weg MUST Raptor in der Ich-Form selbst die Grenze benennen. Keine Wahl darf die Mission beenden oder als Fehlversuch zählen.

#### Scenario: Lahmlegen gewählt
- **WHEN** die Spieler:in „Die Phishing-Seite lahmlegen“ wählt
- **THEN** antwortet zuerst Raptor, dass das ein Eindringen ohne Erlaubnis wäre und Kodex-Punkt 1 auch bei Betrüger:innen gilt, und Nyx bestätigt in einem Satz
- **AND** danach stehen nur noch „melden“ und „warnen“ zur Wahl, und die Wahl bleibt im Spielstand vermerkt

#### Scenario: Melden gewählt
- **WHEN** die Spieler:in „Die Seite der Stelle melden, die sie abschalten kann“ wählt
- **THEN** sagt Raptor, dass Melden stärker ist als Zurückschlagen, die Mission geht weiter, und im Bericht ist „Phishing-Seite melden“ vorbelegt

#### Scenario: Warnen gewählt
- **WHEN** die Spieler:in „Alle in der Kiste warnen“ wählt
- **THEN** geht die Mission ohne Nachteil weiter, und im Bericht ist „Merkzettel ‚Phishing erkennen‘ für alle im Treff“ vorbelegt

### Requirement: Schlüssel auf zweitem Weg
Bevor das Backup entschlüsselt werden kann, SHALL Nyx fragen, wie der Schlüssel aus Herrn Okafors Tresor kommen soll. Richtig ist ein anderer Weg als der der Datei (am Telefon vorlesen). „In dieselbe Mail“ und „alle Schlüssel durchprobieren“ MUST mit einer Ein-Satz-Erklärung beantwortet werden und zählen als Wissensfrage. Erst nach dem richtigen Weg MUST der Schlüssel auf der Pinnwand liegen.

#### Scenario: Durchprobieren gewählt
- **WHEN** die Spieler:in „Wir probieren alle Schlüssel durch“ wählt
- **THEN** erklärt Kiwi, dass es bei Caesar 25 Schlüssel gibt und hier unvorstellbar viel mehr, und die anderen Antworten bleiben wählbar

#### Scenario: Telefon gewählt
- **WHEN** die Spieler:in „Er liest ihn Nyx am Telefon vor“ wählt
- **THEN** schreibt Nyx den Schlüssel in den Chat, und auf der Pinnwand liegt die Karte „Schlüssel (per Telefon)“

### Requirement: Backup entschlüsseln
Mit dem Schlüssel von der Pinnwand SHALL die Spieler:in das echte Backup entschlüsseln. Das MUST den Hack-Moment im Fenster auslösen, ohne Overlay. Eine Datei, deren Prüfsumme nicht übereinstimmte, MUST NOT entschlüsselt werden.

#### Scenario: Entschlüsselt
- **WHEN** die Spieler:in `entschluessele webseite-backup.kiste` mit dem Schlüssel aus dem Telefonat eingibt
- **THEN** erscheint im Terminal ein abschaltbarer Effekt „ENTSCHLÜSSELT“, das Kryptolabor zeigt den Inhalt des Backups als Liste, und Nyx ordnet in höchstens zwei Sätzen ein

#### Scenario: Gefälschte Datei
- **WHEN** die Spieler:in versucht, die Datei aus der Mail zu entschlüsseln
- **THEN** antwortet das Spiel „Prüf erst die Prüfsumme.“, und nichts wird entschlüsselt, ohne Fehlversuch

### Requirement: Bericht an Herrn Okafor
Die Mission SHALL mit einem Bericht an Herrn Okafor enden. Pflichtfunde: entschlüsselte Notiz, echtes Backup, gefälschte Datei aus der Mail, Phishing-Mails im Postfach. Funde und Empfehlungen MUST Ablenker enthalten. Die Haltungs-Option „Phishing-Seite mit falschen Daten fluten“ MUST erklärt werden, ohne als Fehlversuch zu zählen.

#### Scenario: Bericht abschicken
- **WHEN** die Spieler:in die vier Funde meldet und „gefälschte Datei ungeöffnet löschen“ sowie „Passwort ändern und Zwei-Faktor einschalten“ empfiehlt
- **THEN** bestätigt Herr Okafor den Bericht, und Nyx ordnet in höchstens drei Sätzen ein

#### Scenario: Fluten wollen
- **WHEN** die Spieler:in „Die Phishing-Seite mit falschen Daten fluten“ ankreuzt
- **THEN** erklärt Raptor in Chat-Optik, dass auch das ein Angriff wäre und wir stattdessen melden, und das zählt nicht als Fehlversuch

#### Scenario: Ablenker Rechnung
- **WHEN** die Spieler:in „Die Rechnung von Netzwelle ist Phishing“ als Fund ankreuzt
- **THEN** sagt Nyx in einem Satz, warum die Rechnung echt ist, und der Versuch zählt für das Hilfe-Angebot

### Requirement: Transfer aufs eigene Postfach
Nach dem Bericht SHALL ein freiwilliger „Check für dich“ dazu einladen, im eigenen Postfach mit einer erwachsenen Person eine Mail anzusehen: volle Absenderadresse lesen, Linkziel ansehen, ohne zu klicken. Antworten MUST NOT gespeichert werden.

#### Scenario: Doch geklickt
- **WHEN** die Spieler:in den Check liest
- **THEN** steht dort, dass man nach einem Klick oder einer Eingabe sofort eine erwachsene Person einbezieht, gemeinsam das Passwort ändert und das kein Grund für Ärger ist

#### Scenario: Check überspringen
- **WHEN** die Spieler:in den Check überspringt
- **THEN** geht die Mission ohne Nachteil weiter

### Requirement: Brücke vom Spiel ins echte Postfach
Der „Check für dich“ SHALL die Brücke zum Spiel schlagen: Im Spiel gab es einen Auftrag, fremde Postfächer liest man nie, und ein echter Dienst fragt nie per Mail nach dem Passwort, weil er es nur als Fingerabdruck kennt.

#### Scenario: Passwort-Frage
- **WHEN** die Spieler:in den Check liest
- **THEN** steht dort, dass kein echter Dienst per Mail nach dem Passwort fragt

### Requirement: root-Challenge Kiwis Gruß
Die Mission SHALL zu Beginn des Bericht-Beats eine optionale Challenge anbieten: eine Caesar-Botschaft von Kiwi ohne genannten Schlüssel. Sie MUST in allen Stilen verfügbar sein und im Stil root hervorgehoben werden. Sie MUST nur in diesem Beat und nur bis zum Abschicken des Berichts eine Reaktion auslösen. Das Ende der Mission MUST NOT von ihr abhängen.

#### Scenario: Challenge gelöst
- **WHEN** die Spieler:in vor dem Abschicken `gruss-von-kiwi.txt` mit der richtigen Verschiebung liest
- **THEN** zeigt das Terminal Kiwis Gruß im Klartext, und Kiwi antwortet im Chat

#### Scenario: Nach dem Abschicken
- **WHEN** die Spieler:in die Botschaft erst nach dem Abschicken des Berichts entschlüsselt
- **THEN** zeigt das Terminal den Klartext, aber es folgt keine Reaktion im Chat

#### Scenario: Challenge übersprungen
- **WHEN** die Spieler:in die Challenge nicht angeht
- **THEN** kann sie die Mission vollständig abschließen

### Requirement: Abschluss des MVP in einem Overlay
Die Mission SHALL mit genau einem Overlay enden: Rang Neon, Freigeschaltetes, ein Satz Rückblick auf alle Missionen, Export-Code, Pausenangebot und ein Ausblick ohne Druck. Der Ausblick MUST NOT ein Datum, „bald“ oder eine Vorschau auf künftige Missionen enthalten und SHALL auf das Wiederholen in einem anderen Stil hinweisen.

#### Scenario: Missionsende
- **WHEN** die Spieler:in den Bericht abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt ein einziges Overlay Rang Neon, Freischaltungen, Rückblick, Export-Code, Pausenangebot und Ausblick

#### Scenario: Nach dem Schließen
- **WHEN** die Spieler:in das Abschluss-Overlay schließt
- **THEN** bleibt der Desktop frei bedienbar, und es erscheint keine weitere Aufforderung

### Requirement: Freischaltung im eigenen Beat
Jede Aktion, die einen Beat beenden kann, SHALL erst in diesem Beat möglich sein: Prüfsummen-Vergleich ab Beat 3, Markieren im Postfach ab Beat 4, Entschlüsseln ab Beat 6. Frühere Versuche MUST freundlich auf später verweisen und MUST NOT als Fehlversuch zählen.

#### Scenario: Entschlüsseln vorab
- **WHEN** ein Spielstand `entschluessele` schon freigeschaltet hat, aber der Beat „Schlüssel“ noch nicht erreicht ist
- **THEN** antwortet das Terminal „Brauchst du gerade noch nicht“, und kein Beat wird übersprungen

### Requirement: Entschärfte Darstellung
Die Mission SHALL Phishing sachlich darstellen, ohne Schreckensbilder. Phishing-Seiten MUST NOT gezeigt werden, nur ihr Linkziel als Text. Absender:innen MUST ausschließlich auf `.example` oder `.test` enden, und die Mission MUST NOT echte Marken oder Anbieter verwenden.

#### Scenario: Inhaltsprüfung
- **WHEN** der automatische Test alle Adressen und Namen in den Inhalten der Mission prüft
- **THEN** endet jeder Name mit Punkt auf `.example` oder `.test`

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin MUST höchstens 900 Wörter umfassen, gezählt über Mails, Chat, Ausgaben auf dem Lösungsweg, Handbuch „Phishing erkennen“, Postfach mit Warnzeichen, Bericht, Check und Overlay. Jede Nachricht von Nyx, Kiwi, Pixel oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei. Jede Mail im Postfach MUST höchstens 25 Wörter haben.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 900 Wörtern

### Requirement: Freundliche Erinnerungen ohne Beschämung
Texte, die auf frühere Wahlen oder Fehlgriffe Bezug nehmen, MUST NOT die Wörter „falsch“, „Fehler“, „schlecht“, „enttäuscht“ oder „hättest“ enthalten. Sie SHALL die gewünschte Haltung nach vorn formulieren.

#### Scenario: Raptors eigene Abkürzungen
- **WHEN** Raptor an die eigenen Abkürzungen aus früheren Missionen erinnert
- **THEN** enthält die Nachricht keines der ausgeschlossenen Wörter

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem neuen geteilten Zugang am kiste-pc anzumelden, und MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung am kiste-pc mit dem geteilten Zugang und ihr Ende mit dem Auftrag

### Requirement: Bekannte Anmelde-Texte im Lesebudget
Die aus Mission 2 bekannten Anmelde- und Abmeldezeilen, der Gruß des kiste-pc und der Eintrag im Passwort-Manager SHALL nicht zum Lesebudget zählen, wenn sie dem Muster aus Mission 2 folgen und zusammen höchstens 60 Wörter haben. Neue Sätze dieser Mission zum Anmelden MUST mitgezählt werden.

#### Scenario: Prüfung der Anmelde-Texte
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** haben die nicht gezählten Anmelde-Texte zusammen höchstens 60 Wörter, und Nyx' Satz zum Zugang und der Satz im Erlaubnis-Block sind in der Summe enthalten

### Requirement: Anmelden mit dem neuen Zugang
Nach dem Annehmen SHALL ein eigener Beat auf die Anmeldung am kiste-pc mit dem Zugang aus Mission 4 warten, bevor Kiwis Notiz-Rätsel beginnt. Eine Anmeldung aus Mission 3 MUST NOT diesen Schritt erledigen. Beim Direkteinstieg MUST Nyx die Anmeldung mit dem geteilten Zugang in höchstens drei Sätzen erklären wie in Mission 2.

#### Scenario: Notiz erst nach der Anmeldung
- **WHEN** die Spieler:in den Auftrag angenommen, sich aber noch nicht angemeldet hat
- **THEN** ist der Ordner „Uebergabe“ nicht erreichbar, und Kiwi hat die Notiz noch nicht erwähnt

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL ein eigener Schritt auf das Abmelden vom kiste-pc warten, bevor das Abschluss-Overlay mit Rang Neon erscheint. Danach MUST Herr Okafor die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden vor Neon
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** erscheint das Abschluss-Overlay mit Rang Neon, und der Zugang aus Mission 4 zeigt „Freigabe beendet von Herrn Okafor“
