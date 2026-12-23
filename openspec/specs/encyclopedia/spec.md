# encyclopedia Specification

## Purpose

Bietet ein jederzeit offenes, kindgerechtes Nachschlagewerk zu den Themen des Spiels, das auch ohne Spielstand (z. B. für Lehrkräfte und Eltern) erreichbar ist und mit klar gekennzeichneten Links zu seriösen Quellen zum Weiterlesen einlädt.

## Requirements

### Requirement: Jederzeit erreichbar
Das Lexikon SHALL vom Startbildschirm aus ohne Spielstand und ohne Stilauswahl erreichbar sein. Im Spiel MUST es ab dem ersten Desktop als eigenes Fenster „Lexikon“ mit eigenem Desktop-Symbol erreichbar sein; das Symbol MUST ohne Freischaltung erscheinen, sobald die Handbuch-App da ist, und MUST nie „Neu“ tragen oder leuchten. Alle Artikel und Begriffe MUST von Anfang an lesbar sein; es gibt kein Freischalten.

#### Scenario: Aufruf ohne Spielstand
- **WHEN** eine Lehrkraft das Spiel zum ersten Mal öffnet und auf dem Startbildschirm „Lexikon“ wählt
- **THEN** zeigt das Spiel die Artikelübersicht mit allen Artikeln
- **AND** es wird kein Spielstand angelegt oder verändert

#### Scenario: Aufruf im Spiel
- **WHEN** die Spieler:in in Mission 1 auf dem Desktop das Symbol „Lexikon“ wählt
- **THEN** öffnet sich das Fenster „Lexikon“ mit der Übersicht, und alle Artikel sind lesbar, auch zu Themen, die im Spiel noch nicht vorkamen

#### Scenario: Symbol ohne Hervorhebung
- **WHEN** der erste Desktop erscheint
- **THEN** trägt das Symbol „Lexikon“ weder „Neu“ noch den Hervorhebungsrahmen

### Requirement: Aufbau eines Artikels
Jeder Artikel SHALL einen Titel, einen Kernsatz, eine Kurzerklärung, eine Vertiefung, einen Abschnitt „Im echten Leben“ und zwei bis vier weiterführende Links haben. Die Kurzerklärung MUST zwischen 80 und 150 Wörtern lang sein und aus kurzen Sätzen bestehen. Ein Artikel MAY einen Abschnitt „Begriffe“ haben; jeder Begriff MUST einen Titel und eine Erklärung von 50 bis 100 Wörtern in kurzen Sätzen haben, MUST immer aufgeklappt sein und MUST als Sprungziel dienen können.

#### Scenario: Artikel öffnen
- **WHEN** die Spieler:in den Artikel „Passwörter und Passphrasen“ öffnet
- **THEN** sieht sie Kernsatz, Kurzerklärung, „Im echten Leben“ und die Liste „Weiterlesen“

#### Scenario: Artikel mit Begriffen
- **WHEN** die Spieler:in den Artikel „IP-Adresse und DNS“ öffnet
- **THEN** steht nach der Vertiefung der Abschnitt „Begriffe“ mit „Ping“, „Traceroute“, „Namen nachschlagen“ und „Eigene Adresse und Gateway“

### Requirement: Textmenge nach Spielstil
Das Lexikon SHALL die Vertiefung je nach Spielstil zeigen: im Stil user und admin aufklappbar und zugeklappt, im Stil root standardmäßig aufgeklappt. Ohne Spielstand MUST sie sich wie im Stil admin verhalten. „Im echten Leben“ und die Links MUST in jedem Stil sichtbar sein.

#### Scenario: Stil root
- **WHEN** eine Spieler:in im Stil root einen Artikel öffnet
- **THEN** ist die Vertiefung bereits aufgeklappt

#### Scenario: Vom Startbildschirm
- **WHEN** ein Artikel vom Startbildschirm aus geöffnet wird
- **THEN** ist die Vertiefung zugeklappt und lässt sich mit „Mehr“ öffnen

### Requirement: Übersicht und Suche
Die Übersicht SHALL die Artikel nach Themenblöcken gruppiert zeigen und ein Suchfeld anbieten, das Titel und Stichwörter der Artikel sowie Titel und Stichwörter der Begriffe ohne Rücksicht auf Groß-/Kleinschreibung und Umlaut-Schreibweise (ä/ae) durchsucht. Ein Treffer über einen Begriff MUST den Begriff nennen und beim Öffnen direkt zu ihm springen. Die Suche MUST vollständig im Browser laufen und nichts speichern. Ohne Treffer MUST ein freundlicher Hinweis erscheinen.

#### Scenario: Suche mit Umschreibung
- **WHEN** die Spieler:in „verschluesselung“ in das Suchfeld tippt
- **THEN** zeigt die Übersicht den Artikel „Verschlüsselung“

#### Scenario: Suche nach einem Begriff
- **WHEN** die Spieler:in „ping“ in das Suchfeld tippt und den Treffer öffnet
- **THEN** nennt der Treffer „Begriff: Ping“ beim Artikel „IP-Adresse und DNS“, und das Lexikon springt zum Begriff „Ping“

#### Scenario: Keine Treffer
- **WHEN** die Suche keinen Artikel findet
- **THEN** zeigt die Übersicht „Dazu gibt es noch keinen Artikel“ und alle Themenblöcke bleiben über „Suche leeren“ erreichbar

### Requirement: Externe Links nur nach Hinweis
Jeder Klick auf einen externen Link SHALL zuerst einen Hinweis „Du verlässt das Spiel“ zeigen, der die Zieladresse (Domain) und die Quelle nennt; beim Öffnen MUST der Fokus auf „Abbrechen“ liegen. Erst ein Link im Hinweis MUST die Seite in einem neuen Tab öffnen, mit `target="_blank"` und `rel="noopener noreferrer"`. Das Spiel MUST keine fremden Inhalte laden oder einbetten (keine Vorschaubilder, Favicons, Frames oder Abrufe), und die Content-Security-Policy MUST unverändert bleiben.

#### Scenario: Link anklicken
- **WHEN** die Spieler:in im Artikel „Passwörter und Passphrasen“ den Link zum Internet-ABC wählt
- **THEN** erscheint der Hinweis mit „Du verlässt das Spiel“ und der Adresse „www.internet-abc.de“
- **AND** der Fokus liegt auf „Abbrechen“
- **AND** erst „Seite öffnen“ öffnet die Seite in einem neuen Tab, während das Spiel offen bleibt

#### Scenario: Abbrechen
- **WHEN** die Spieler:in im Hinweis „Abbrechen“ wählt oder Escape drückt
- **THEN** schließt der Hinweis, es wird nichts geöffnet und der Fokus liegt wieder auf dem Link

### Requirement: Nur geprüfte Quellen
Jeder Link SHALL `https` verwenden, auf eine Domain der festen Whitelist zeigen (Klexikon, Internet-ABC, klicksafe, BSI, Planet Wissen, Planet Schule, Wikipedia deutsch, Gesetze im Internet) und ein Prüfdatum sowie eine Zielgruppen-Angabe tragen. Links MUST neutral bleiben: keine Shops, keine Werbung, keine Anleitungen zum Eindringen in fremde Systeme.

#### Scenario: Link außerhalb der Whitelist
- **WHEN** ein Artikel einen Link auf eine Domain außerhalb der Whitelist oder mit `http` enthält
- **THEN** schlägt der Inhaltstest fehl

### Requirement: Keine Spoiler und keine Angriffsanleitungen
Artikel SHALL keine Lösungen, Passwörter, Codes, Dateipfade oder Befehlsfolgen aus Missionen enthalten und MUST keine Schritt-für-Schritt-Anleitungen für Angriffe auf echte Systeme geben. Wo es um Hacking geht, MUST der Artikel auf die Erlaubnis und § 202a StGB hinweisen. Verweise auf Handbuch-Einträge MUST nur erscheinen, wenn der Eintrag im aktuellen Spielstand freigeschaltet ist.

#### Scenario: Lösungswort im Artikel
- **WHEN** ein Artikeltext ein Lösungswort einer Mission enthält (z. B. das Passwort des Testkontos aus Mission 1)
- **THEN** schlägt der Spoiler-Test fehl

#### Scenario: Handbuch-Verweis vor Freischaltung
- **WHEN** die Spieler:in den Artikel „Prozesse“ liest, bevor der Handbuch-Eintrag „Prozesse“ freigeschaltet ist
- **THEN** zeigt der Artikel keinen Verweis auf diesen Handbuch-Eintrag

### Requirement: Barrierefrei bedienbar
Das Lexikon SHALL vollständig per Tastatur bedienbar sein, Überschriften und Landmarken korrekt auszeichnen, mit der eingestellten Schriftgröße skalieren und WCAG-AA-Kontrast einhalten. Externe Links MUST für Screenreader als „öffnet neuen Tab außerhalb des Spiels“ erkennbar und optisch von Links innerhalb des Spiels unterscheidbar sein.

#### Scenario: Nur Tastatur
- **WHEN** eine Spieler:in nur die Tastatur benutzt
- **THEN** kann sie suchen, einen Artikel öffnen, die Vertiefung aufklappen, den Link-Hinweis bestätigen oder abbrechen und zur Übersicht zurückkehren

### Requirement: Kein Speichern, kein Tracking
Das Lexikon SHALL nichts im Spielstand oder im Export-Code speichern (keine gelesenen Artikel, keine Suchbegriffe) und MUST keine Netzwerkanfragen stellen.

#### Scenario: Artikel lesen und speichern
- **WHEN** die Spieler:in drei Artikel liest und danach den Export-Code erzeugt
- **THEN** ist der Export-Code identisch mit dem vor dem Lesen

### Requirement: Artikel zu Netzen aus Mission 3
Das Lexikon SHALL die Artikel „Ports und Dienste“ und „WLAN und Heimnetz“ im Themenblock zu Netzen enthalten. „WLAN und Heimnetz“ MUST erklären, was WLAN-Namen und Gerätenamen über Menschen verraten, wozu ein getrenntes Gästenetz gut ist und dass Einstellungen am Router zuhause eine erwachsene Person vornimmt. Der Artikel „IP-Adresse und DNS“ SHALL in der Vertiefung `ping` und `traceroute` als Begriffe erklären, ohne Befehlsfolgen aus Missionen.

#### Scenario: Suche nach WLAN
- **WHEN** die Spieler:in „wlan“ in das Suchfeld tippt
- **THEN** zeigt die Übersicht den Artikel „WLAN und Heimnetz“

### Requirement: Scans im Lexikon nur mit Rechtshinweis
Jeder Artikel, der Scannen oder Ports als Angriffsfläche erwähnt, SHALL auf die Erlaubnis sowie auf § 202a und § 202c StGB hinweisen. Er MUST NOT echte Scan-Werkzeuge mit Aufrufen oder Optionen zeigen.

#### Scenario: Artikel Ports
- **WHEN** die Spieler:in den Artikel „Ports und Dienste“ öffnet
- **THEN** steht darin, dass man fremde Geräte nur mit Erlaubnis scannt, mit Verweis auf § 202a und § 202c

### Requirement: Beispieladressen nur aus reservierten Bereichen
Beispiel-Adressen und -Namen in Artikeln SHALL aus reservierten Bereichen stammen (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, private Bereiche, `.example`, `.test`). Sie MUST NOT Lösungen aus Missionen sein (z. B. die DNS-Adresse oder Gerätenamen aus Mission 3). Links MUST weiter nur auf Hosts der Whitelist zeigen.

#### Scenario: Lösungsadresse im Artikel
- **WHEN** ein Artikeltext eine Lösungsadresse aus Mission 3 enthält
- **THEN** schlägt der Spoiler-Test fehl

### Requirement: Artikel zu Hashes aus Mission 4
Das Lexikon SHALL einen Artikel „Hashes und Prüfsummen“ im Themenblock Passwörter und Kryptografie enthalten: Fingerabdruck einer Datei, Prüfsumme beim Download, gehashte Passwörter, Einbahnstraße. Er MUST NOT Werkzeugnamen oder Anleitungen zum Knacken enthalten und MUST NOT Inhalte des Artikels „Passwörter und Passphrasen“ wiederholen, sondern darauf verweisen.

#### Scenario: Artikel öffnen
- **WHEN** die Spieler:in im Lexikon „Hashes und Prüfsummen“ öffnet
- **THEN** erklärt die Kurzfassung in 80 bis 150 Wörtern, was eine Prüfsumme ist und warum man einen Hash nicht zurückrechnen kann

### Requirement: Erweiterungen ohne Wiederholung
Der Artikel „Verschlüsselung“ SHALL in der Vertiefung um „Verfahren öffentlich, Schlüssel geheim“ und „Schlüssel auf einem anderen Weg schicken“ ergänzt werden. „Phishing und Social Engineering“ SHALL um Doppelgänger-Adressen und das Ansehen des Linkziels ergänzt werden. Schon vorhandene Sätze MUST NOT doppelt vorkommen.

#### Scenario: Verschlüsselung vertieft
- **WHEN** die Spieler:in im Artikel „Verschlüsselung“ die Vertiefung öffnet
- **THEN** steht dort, dass das Verfahren jede:r kennen darf und nur der Schlüssel geheim bleibt

### Requirement: Zurückhacken im Rechtshinweis
Der Artikel „Hacker:innen-Ethik und Recht“ SHALL in der Vertiefung sagen, dass auch Angriffe auf Betrüger:innen verboten sind, mit Verweis auf § 303b StGB (Computersabotage).

#### Scenario: Hack-back
- **WHEN** die Spieler:in die Vertiefung des Artikels liest
- **THEN** steht dort, dass Zurückhacken ebenfalls strafbar ist

### Requirement: Beispielnamen nur aus reservierten Domains
Beispiele für Absender und Links im Lexikon SHALL nur Namen auf `.example` oder `.test` verwenden. Sie MUST NOT Lösungen aus Mission 4 enthalten (Prüfsumme, Schlüssel, Dateinamen, Verschiebung der Notiz).

#### Scenario: Spoiler-Prüfung
- **WHEN** der automatische Test die Lexikon-Artikel gegen die Lösungsmarker von Mission 4 prüft
- **THEN** findet er keinen Marker

### Requirement: Artikel Passwort-Manager und Fernzugriff
Das Lexikon SHALL einen Artikel „Passwort-Manager und Fernzugriff“ enthalten, verlinkt aus dem Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“. Er MUST erklären, wie ein Passwort-Manager mit Hauptpasswort arbeitet, wie man Zugänge teilt und wieder entzieht und was Fernwartung ist. Er MUST NOT wiederholen, was im Artikel „Passwörter und Passphrasen“ steht, sondern dorthin verlinken.

#### Scenario: Vom Handbuch ins Lexikon
- **WHEN** die Spieler:in im Eintrag „Passwort-Manager und geteilte Zugänge“ „Mehr dazu im Lexikon“ wählt
- **THEN** zeigt das Lexikon den Artikel „Passwort-Manager und Fernzugriff“

### Requirement: Fernzugriff nur mit Erlaubnis im Lexikon
Der Artikel SHALL sagen, dass Anmelden an fremden Geräten ohne Erlaubnis verboten ist (§ 202a StGB), auch mit erratenen oder gefundenen Zugangsdaten. Er MUST vor Betrug mit angeblichem Support warnen, der Fernzugriff verlangt. Er MUST NOT echte Fernwartungs- oder Passwort-Programme nennen und MUST NOT eine Anleitung zum Umgehen einer Anmeldung enthalten.

#### Scenario: Rechtshinweis
- **WHEN** die Spieler:in die Vertiefung des Artikels öffnet
- **THEN** steht dort, dass schon das Anmelden mit fremden Zugangsdaten ohne Erlaubnis strafbar ist

#### Scenario: Geprüfte Quellen
- **WHEN** der automatische Test die Links des Artikels prüft
- **THEN** stammen sie aus der Liste geprüfter Quellen und öffnen sich erst nach dem Hinweisdialog

### Requirement: Werkzeuge des Spiels erklärt
Das Lexikon SHALL für jedes Werkzeug, das im Spiel bis Mission 4 benutzt wird, einen Begriff oder Artikel enthalten, der kindgerecht erklärt, was das Werkzeug technisch tut und wozu Fachleute es nutzen. Artikel und Begriffe MUST spielunabhängig bleiben und MUST NOT die Befehle des Spiels als Anleitung nennen.

#### Scenario: Was macht ein Ping?
- **WHEN** die Spieler:in den Begriff „Ping“ liest
- **THEN** erfährt sie, dass ein Ping ein kleines Echo-Paket an ein Gerät schickt, auf die Antwort wartet und die Zeit in Millisekunden misst, und dass ausbleibende Antworten nicht immer heißen, dass das Gerät aus ist

#### Scenario: Jeder Spielbefehl hat ein Ziel
- **WHEN** der automatische Test alle Befehle des Spiels bis Mission 4 durchgeht
- **THEN** ist jedem Befehl ein Begriff oder Artikel zugeordnet, der existiert (`whoami` dem Artikel „Terminal und Kommandozeile“, `verbinde` und `trennen` dem Artikel „Passwort-Manager und Fernzugriff“)

#### Scenario: Was macht ein Portscan?
- **WHEN** die Spieler:in den Begriff „Portscan“ liest
- **THEN** erfährt sie, dass ein Portscan der Reihe nach an die Türen eines Geräts klopft und notiert, welche antworten

### Requirement: Mindestumfang der Begriffe
Das Lexikon SHALL mindestens diese 16 Begriffe enthalten: Ping, Traceroute, Namen nachschlagen, Eigene Adresse und Gateway, Portscan, Router-Verwaltung, Ordner ansehen und Dateien lesen, Versteckte Dateien, Prozesse ansehen und beenden, Suchen und Verketten, Hilfe im Terminal, Autostart, Caesar-Verschiebung, Häufigkeitsanalyse, Entschlüsseln mit Schlüssel, Prüfsumme vergleichen.

#### Scenario: Begriffe vorhanden
- **WHEN** der automatische Test die Begriffe aller Artikel sammelt
- **THEN** sind alle 16 Begriffe vorhanden, jeder mit 50 bis 100 Wörtern

### Requirement: Rechtsrahmen bei Werkzeug-Begriffen
Die Begriffe „Portscan“, „Router-Verwaltung“ und „Ping“ SHALL sagen, dass man sie nur bei eigenen Geräten oder mit Auftrag einsetzt. „Portscan“ MUST auf § 202a und § 202c StGB verweisen. „Ping“ MUST sagen, dass viele Anfragen auf einmal ein Gerät stören können. Kein Begriff MUST Aufrufe oder Optionen von Angriffs- oder Scan-Werkzeugen (Liste `BLOCKED_COMMANDS`) zeigen oder ein Ziel außerhalb reservierter Adressen nennen.

#### Scenario: Portscan mit Rechtshinweis
- **WHEN** die Spieler:in den Begriff „Portscan“ liest
- **THEN** steht dort, dass man fremde Geräte nur mit Erlaubnis scannt, mit Verweis auf § 202a und § 202c StGB

### Requirement: Begriffe ohne Spoiler
Begriffe SHALL denselben Regeln wie Artikel folgen: keine Lösungen, Passwörter, Codes, Dateipfade oder Befehlsfolgen aus Missionen, Beispieladressen nur aus reservierten Bereichen und Namen nur auf `.example` oder `.test`. Der automatische Spoiler-Test MUST auch alle Begriffe prüfen.

#### Scenario: Lösungstoken in einem Begriff
- **WHEN** der Begriff „Prozesse ansehen und beenden“ ein Lösungstoken aus Mission 2 enthält
- **THEN** schlägt der Spoiler-Test fehl

### Requirement: Keine Wiederholung durch Begriffe
Ein Begriff SHALL keinen Satz enthalten, der wörtlich in Kurzerklärung oder Vertiefung desselben Artikels steht. Wird eine Erklärung aus der Vertiefung in einen Begriff verschoben, MUST sie in der Vertiefung entfallen.

#### Scenario: Caesar verschoben
- **WHEN** der Begriff „Caesar-Verschiebung“ die 25 möglichen Verschiebungen erklärt
- **THEN** steht dieser Satz nicht mehr in der Vertiefung von „Verschlüsselung“

### Requirement: Bild und Absätze im Artikel
Ein Artikel MAY unter dem Kernsatz dasselbe Kopfbild zeigen wie der passende Handbuch-Eintrag, mit Beschreibung für Screenreader. „Cybermobbing“ und „Cybergrooming“ MUST ohne Bild bleiben. Die Kurzerklärung der übrigen Artikel MUST in Absätze von höchstens drei Sätzen geteilt sein. In der Übersicht SHALL vor jedem Themenblock ein schmückendes Symbol stehen.

#### Scenario: Artikel Ports und Dienste
- **WHEN** jemand den Artikel „Ports und Dienste“ öffnet
- **THEN** steht unter dem Kernsatz das Haus mit nummerierten Türen, darunter die Kurzerklärung in Absätzen
