# mission-select Specification

## Purpose

Erlaubt den Direkteinstieg in eine Mission vom Startmenü aus, etwa für den Unterricht. Dabei bleiben Lösungen früherer Missionen verborgen, und die Grundsätze von NEON werden trotzdem vermittelt.

## Requirements

### Requirement: Missionsauswahl anbieten
„Mission wählen“ im Startmenü SHALL eine Auswahl aller im Spiel enthaltenen Missionen in Story-Reihenfolge zeigen, mindestens Prolog „Die Nachricht“ und Mission 1 „Der Test“. Jede Mission MUST mit Titel und einem spoilerfreien Satz erscheinen, dazu mit ihrem Signet, einem schmückenden Linienbild, das nicht mehr zeigt als Titel und Satz. Missionen mit Vorwarnung teilen sich ein neutrales Signet. Auf breiten Fenstern SHALL die Liste zweispaltig sein; die Reihenfolge für Tastatur und Screenreader bleibt die der Geschichte. Die Auswahl SHALL auch aus dem laufenden Spiel erreichbar sein, über die Einstellungen und nach dem Ende der Geschichte über die Aufgabenanzeige. Sie zu öffnen MUST NOT den Spielstand ändern, und „Zurück zum Spiel“ führt wieder dorthin.

#### Scenario: Aus dem laufenden Spiel
- **WHEN** die Spieler:in in den Einstellungen „Mission wählen“ und danach „Zurück zum Spiel“ wählt
- **THEN** ist sie wieder am selben Story-Schritt, und der Spielstand ist unverändert
- **AND** offene Fenster und noch nicht gesendete Berichte können geschlossen bzw. leer sein

#### Scenario: Auswahl öffnen
- **WHEN** die Spieler:in im Startmenü „Mission wählen“ wählt
- **THEN** zeigt das Spiel Prolog und Mission 1 mit Titel und je einem Satz

#### Scenario: Prolog gewählt
- **WHEN** die Spieler:in in der Auswahl den Prolog wählt
- **THEN** verläuft der Start genau wie bei „Neues Spiel“

### Requirement: Hinweis zur Reihenfolge
Die Missionsauswahl SHALL deutlich sagen, dass die Missionen zum Nacheinander-Spielen gedacht sind und dass beim Direkteinstieg Erlebnisse aus früheren Missionen fehlen. Der Hinweis MUST neutral sein und darf den Direkteinstieg nicht verhindern.

#### Scenario: Hinweis sichtbar
- **WHEN** die Missionsauswahl erscheint
- **THEN** steht über der Liste ein Hinweis, dass die Missionen aufeinander aufbauen und am besten nacheinander gespielt werden

### Requirement: Neue Missionen erscheinen automatisch
Jede Mission, deren Story-Schritte im Spiel enthalten sind, SHALL in der Missionsauswahl erscheinen; eine Mission ohne Story-Schritte MUST NOT erscheinen. Jede auswählbare Mission MUST einen festgelegten Startzustand haben.

#### Scenario: Mission 2 kommt dazu
- **WHEN** die Story-Schritte von Mission 2 „Unter der Oberfläche“ im Spiel enthalten sind
- **THEN** erscheint Mission 2 in der Auswahl nach Mission 1

#### Scenario: Mission noch nicht erschienen
- **WHEN** Mission 2 noch keine Story-Schritte hat
- **THEN** erscheint sie nicht in der Auswahl, auch nicht als gesperrter Eintrag

### Requirement: Spielstand nur nach Bestätigung ersetzen
Existiert ein Spielstand, MUST das Spiel vor einem Direkteinstieg wie bei „Neues Spiel“ bestätigen lassen, dass der bisherige Stand ersetzt wird, und auf den Export-Code hinweisen. Ohne Bestätigung bleibt der Spielstand unverändert.

#### Scenario: Abbrechen
- **WHEN** eine Spieler:in mit Spielstand Mission 1 wählt und die Bestätigung abbricht
- **THEN** bleibt der bisherige Spielstand unverändert und „Weiterspielen“ führt dorthin zurück

### Requirement: Stil und Hackername beim Direkteinstieg
Beim Direkteinstieg SHALL das Spiel Spielstil und Darstellung wie bei „Neues Spiel“ abfragen und vor dem ersten Story-Schritt den Hackernamen. Für den Namen MUST dieselben Regeln wie im Prolog gelten: Hinweis, keinen echten Namen zu verwenden, Zufallsvorschläge, 3–16 Zeichen.

#### Scenario: Ablauf bis zur Mission
- **WHEN** die Spieler:in Mission 1 wählt
- **THEN** folgen Stilauswahl, kurzer Einstieg und Hackername
- **AND** danach beginnt Mission 1 mit ihrem ersten Story-Schritt

### Requirement: Kurzer Einstieg mit den Grundsätzen
Vor einer direkt gewählten Mission SHALL das Spiel einen Einstiegsbildschirm zeigen: dass NEON, Nyx und alle Figuren erfunden sind; den Kodex mit allen fünf Punkten zur aktiven Annahme; und den Grundsatz, Fremden im Netz – auch Nyx – nicht blind zu trauen. Er MUST konkret sagen, wie man Nyx prüft: über einen zweiten, unabhängigen Weg, die NEON-Teamseite, ohne einen Prüfcode zu nennen.

#### Scenario: Einstieg vor Mission 1
- **WHEN** die Spieler:in Mission 1 direkt gewählt und den Stil festgelegt hat
- **THEN** zeigt das Spiel den Fiktionshinweis, die fünf Kodex-Punkte und den Grundsatz zum Vertrauen
- **AND** es geht erst weiter, wenn sie „Ich nehme den Kodex an“ wählt

#### Scenario: Fiktion und Prüfweg
- **WHEN** der Einstiegsbildschirm erscheint
- **THEN** steht dort, dass NEON, Nyx und alle Figuren erfunden sind
- **AND** er erklärt, dass man Nyx über die NEON-Teamseite als zweiten Weg prüft und bei Kontakt durch Unbekannte eine vertraute erwachsene Person einbezieht
- **AND** er enthält keinen Prüfcode

#### Scenario: Kein Einstieg beim Prolog
- **WHEN** die Spieler:in den Prolog wählt
- **THEN** zeigt das Spiel keinen zusätzlichen Einstieg, weil der Prolog diese Inhalte selbst vermittelt

### Requirement: Festgelegter Startzustand je Mission
Jede direkt wählbare Mission SHALL mit einem festgelegten Startzustand beginnen: Rang, Szene sowie die Apps, Befehle, Handbuch-Einträge und Webseiten, die die Mission voraussetzt. Alles Weitere schalten die Story-Schritte der Mission selbst frei. Der Kodex MUST im Handbuch stehen. Neu freigeschaltete Elemente des Startzustands MUST NOT als neu hervorgehoben werden.

#### Scenario: Start von Mission 1
- **WHEN** die Spieler:in Mission 1 direkt startet
- **THEN** hat sie den Rang Signal, sieht den Desktop, und das Handbuch enthält den Kodex

#### Scenario: Start von Mission 2
- **WHEN** die Spieler:in Mission 2 direkt startet
- **THEN** hat sie den Rang Spark, und das Terminal bietet help, whoami und clear an

### Requirement: Keine Lösungen früherer Missionen
Der Startzustand einer direkt gewählten Mission MUST NOT Funde, Pinnwand-Karten, Login-Versuche, Antworten auf Chat-Fragen, Chatverläufe, Mails, Terminal-Verlauf, Bericht-Inhalte oder Rätselstände früherer Missionen enthalten. Kein Text, der vor dem ersten Story-Schritt erreichbar ist, MUST Lösungen früherer Missionen nennen, etwa das Passwort aus Mission 1, seine Bestandteile oder einen Prüfcode aus dem Prolog.

#### Scenario: Mission 2 ohne Lösung von Mission 1
- **WHEN** die Spieler:in Mission 2 direkt startet
- **THEN** sind Pinnwand, Chat und Mail-Postfach leer
- **AND** weder Spielstand noch freigeschaltete Handbuch-Einträge enthalten `Krümel` oder `2014`

#### Scenario: Prüfung je Mission
- **WHEN** der automatische Test den Startzustand einer auswählbaren Mission erzeugt
- **THEN** findet er darin keinen der für die Vormissionen festgelegten Lösungsmarker

### Requirement: Neutrale Ethik-Entscheidungen
Entscheidungen aus früheren Missionen, auf die spätere Missionen Bezug nehmen (z. B. die Bericht-Wahl aus Mission 1), SHALL beim Direkteinstieg auf einem neutralen Standard stehen. Figuren MUST NOT an Entscheidungen erinnern, die die Spieler:in nicht selbst getroffen hat.

#### Scenario: Nyx' Erinnerung in Mission 2
- **WHEN** die Spieler:in Mission 2 direkt startet und Nyx sonst an die Bericht-Wahl aus Mission 1 erinnern würde
- **THEN** entfällt diese Erinnerung, ohne dass ein Lob oder ein Vorwurf erscheint

### Requirement: Direkteinstieg wird normal gespeichert
Ein per Direkteinstieg begonnenes Spiel SHALL wie jedes andere Spiel automatisch gespeichert, als Export-Code angeboten und mit „Weiterspielen“ fortgesetzt werden. Es MUST NOT ein neues Speicherformat erfordern.

#### Scenario: Neuladen nach Direkteinstieg
- **WHEN** die Spieler:in Mission 1 direkt gestartet hat und die Seite neu lädt
- **THEN** bietet das Startmenü „Weiterspielen“ an und setzt in Mission 1 fort

### Requirement: Mission 3 in der Missionsauswahl
Sobald die Story-Schritte von Mission 3 im Spiel sind, SHALL Mission 3 „Wege durchs Netz“ in der Auswahl nach Mission 2 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Glow, den Desktop, Mail, Handbuch und Terminal sowie die Befehle aus Mission 1 und 2 enthalten (`help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`). Chat, Browser, Pinnwand, Dateien, Teamseite und Netzwerkkarte schaltet Mission 3 selbst frei.

#### Scenario: Start von Mission 3
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** hat sie den Rang Glow, und das Terminal bietet die Befehle aus Mission 1 und 2 an, aber noch keinen Netzwerk-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 3 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Pixel und Raptor sind dort mit Prüfcode überprüfbar

### Requirement: Mission 3 ohne Lösungen aus Mission 1 und 2
Der Startzustand von Mission 3 MUST NOT Lösungsmarker aus Mission 1 oder 2 enthalten, etwa das Passwort aus Mission 1 und seine Bestandteile, die PID oder den Ordner des Schummel-Programms oder die Namen der Lösungsdateien. Auch Handbuch-Einträge im Startzustand nicht. Flags von Ethik-Wahlen aus Mission 2 MUST beim Direkteinstieg fehlen, sodass Nyx' Erinnerung entfällt.

#### Scenario: Mission 3 ohne Lösung von Mission 2
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** sind Pinnwand, Chat und Mail-Postfach leer, und weder Spielstand noch Handbuch enthalten `3170`, `.skingen` oder `Probleme.txt`

#### Scenario: Keine Erinnerung ohne eigene Wahl
- **WHEN** die Spieler:in Mission 3 direkt startet und den Auftrag annimmt
- **THEN** erinnert Nyx an keine Wahl aus Mission 2

### Requirement: Mission 4 in der Missionsauswahl
Sobald die Story-Schritte von Mission 4 im Spiel sind, SHALL Mission 4 „Geheimbotschaften“ nach Mission 3 erscheinen, mit spoilerfreiem Satz. Ihr Startzustand MUST Rang Flare, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2 enthalten. Netz-Befehle und Netzwerkkarte MUST NOT enthalten sein. Alles Weitere schaltet Mission 4 selbst frei.

#### Scenario: Start von Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** hat sie den Rang Flare, und das Terminal bietet `help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill` und `grep` an, aber weder einen Netz- noch einen Krypto-Befehl

#### Scenario: Prüfweg beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt gestartet und den Auftrag angenommen hat
- **THEN** ist die Teamseite im Browser erreichbar, und Kiwi ist dort mit Prüfcode überprüfbar

### Requirement: Mission 4 ohne Lösungen aus Mission 1 bis 3
Der Startzustand von Mission 4 MUST NOT Lösungsmarker aus Mission 1, 2 oder 3 enthalten, auch nicht in Handbuch-Einträgen oder in Ausgaben freigeschalteter Befehle. Flags von Ethik-Wahlen aus Mission 3 MUST beim Direkteinstieg fehlen, sodass Nyx' Erinnerung entfällt.

#### Scenario: Mission 4 ohne Lösung von Mission 3
- **WHEN** die Spieler:in Mission 4 direkt startet
- **THEN** sind Pinnwand, Chat und Mail-Postfach leer, und weder Spielstand noch Handbuch enthalten `10.0.0.53`, `192.0.2.53` oder `cam-werkstatt`

#### Scenario: Keine Erinnerung ohne eigene Wahl
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** erinnert Nyx an keine Wahl aus Mission 3

### Requirement: Keine Zugänge früherer Missionen
Der Startzustand einer direkt gewählten Mission MUST NOT geteilte Zugänge, eine Sitzung oder einen Gerätestand früherer Missionen enthalten. Der Passwort-Manager MUST nach dem Annehmen des Auftrags nur den Zugang der gewählten Mission zeigen. Ohne frühere Anmeldung MUST Nyx die Anmeldung beim ersten Mal erklären.

#### Scenario: Mission 3 direkt
- **WHEN** die Spieler:in Mission 3 direkt startet
- **THEN** ist sie auf ihrem Laptop, es gibt keinen Zugang für ag-pc und keinen gespeicherten Stand des ag-pc

#### Scenario: Erklärung beim Direkteinstieg
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** erklärt Nyx in höchstens drei Sätzen, dass Herr Okafor einen Zugang in den Passwort-Manager geteilt hat und wie man sich anmeldet

### Requirement: Passwort-Manager im Startzustand ab Mission 2
Der Startzustand von Mission 2, 3 und 4 SHALL den Passwort-Manager eingerichtet, leer und ohne „Neu“-Markierung enthalten, dazu den Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“. Beides MUST NOT einen Lösungsmarker aus Mission 1 enthalten, etwa `Krümel`, `2014` oder Friedrichs Kontonamen. Der Startzustand von Mission 1 MUST weder Passwort-Manager noch diesen Eintrag enthalten.

#### Scenario: Start von Mission 2
- **WHEN** die Spieler:in Mission 2 direkt startet
- **THEN** ist der Passwort-Manager eingerichtet und leer, und weder Spielstand noch Handbuch-Eintrag enthalten `Krümel`, `2014` oder `friedrich.sonnberg`

#### Scenario: Mission 1 erneut starten
- **WHEN** die Spieler:in nach Mission 3 in der Missionsauswahl Mission 1 startet und bestätigt
- **THEN** gibt es keinen Passwort-Manager, keine Zugänge und keinen Gerätestand, und die Einrichtung folgt erst nach der Werkstatt
