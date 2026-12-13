# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
