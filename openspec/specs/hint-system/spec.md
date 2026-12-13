# hint-system Specification

## Purpose

Stellt sicher, dass Kinder allein zu Hause nie in einer Sackgasse landen. Nyx bietet gestaffelte Hilfe an, und jede Eingabe bekommt eine sinnvolle, ermutigende Rückmeldung.

## Requirements

### Requirement: Drei Hinweisstufen
Jedes Rätsel SHALL drei Hinweisstufen haben: (1) eine Richtung, (2) einen konkreten Tipp, (3) die Lösung mit kurzer Erklärung. Hinweise MUST der Reihe nach freigegeben werden.

#### Scenario: Hinweise der Reihe nach
- **WHEN** die Spieler:in beim Passwort-Rätsel zweimal Hilfe anfordert
- **THEN** zeigt Nyx zuerst die Richtung und beim zweiten Mal den konkreten Tipp
- **AND** die Lösung wird erst bei der dritten Anforderung angeboten

### Requirement: Hilfe jederzeit abrufbar
Das Spiel SHALL in jedem Rätsel einen dauerhaft sichtbaren Hilfe-Knopf anbieten, unabhängig vom Spielstil. Auf dem Desktop MUST er als Element der Taskleiste rechts sitzen, im Prolog in der Leiste unter dem Smartphone. Das Hilfe-Panel und Nyx' Angebote MUST sich über dem Knopf öffnen, ohne die Taskleiste zu verdecken.

#### Scenario: Hilfe im Stil root
- **WHEN** eine Spieler:in im Stil root den Hilfe-Knopf drückt
- **THEN** erhält sie die nächste Hinweisstufe

#### Scenario: Hilfe in der Taskleiste
- **WHEN** auf dem Desktop ein Rätsel aktiv ist
- **THEN** steht der Hilfe-Knopf rechts in der Taskleiste, in der System-Zone mit derselben Höhe wie die anderen Einträge, und das Panel öffnet sich darüber

### Requirement: Proaktive Hilfe
Nyx SHALL von sich aus Hilfe anbieten, wenn eine Spieler:in an einem Rätsel hängt: im Stil user nach 2 Fehlversuchen oder 60 Sekunden ohne Fortschritt, im Stil admin nach 3 Fehlversuchen oder 120 Sekunden. Im Stil root MUST Hilfe nur auf Anfrage erscheinen.

#### Scenario: Angebot nach Fehlversuchen
- **WHEN** eine Spieler:in im Stil admin dreimal ein falsches Passwort eingibt
- **THEN** erscheint neben dem Hilfe-Knopf eine Sprechblase von Nyx mit einem Hilfe-Angebot, das man annehmen oder ignorieren kann

### Requirement: Keine Strafen
Hinweise und Fehlversuche MUST NOT zu Punktabzug, Zeitstrafen, Sperren oder Game Over führen.

#### Scenario: Lösung angesehen
- **WHEN** eine Spieler:in die Lösung eines Rätsels ansieht
- **THEN** kann sie normal weiterspielen und erhält dieselben Freischaltungen wie ohne Lösung

### Requirement: Fehlversuche als Erkenntnis
Das Spiel SHALL auf falsche Eingaben mit einer Rückmeldung reagieren, die einordnet, was der Versuch gezeigt hat oder woran es liegen könnte. Eine bloße Fehlermeldung MUST vermieden werden.

#### Scenario: Falsches Passwort mit Muster
- **WHEN** die Spieler:in ein Passwort nur aus einem Namen ohne Zahl versucht
- **THEN** erhält sie eine Rückmeldung, die das Ergebnis als Erkenntnis einordnet, etwa dass das Passwort offenbar noch etwas zusätzlich enthält

### Requirement: Einmaliger Stilwechsel-Vorschlag
Das Spiel SHALL einen Wechsel des Spielstils einmalig anbieten, wenn jemand festhängt: im Stil root zu admin nach 5 Fehlversuchen im selben Rätsel, im Stil admin zu user nach 5 Fehlversuchen im selben Rätsel oder wenn alle drei Hinweisstufen genutzt wurden. Das Angebot MUST neutral formuliert sein (der Stil ist eine Vorliebe, keine Prüfung), MUST ablehnbar sein und MUST pro Stil höchstens einmal pro Spielstand erscheinen. Im Stil user MUST kein Wechsel angeboten werden.

#### Scenario: Angebot im Stil admin
- **WHEN** eine Spieler:in im Stil admin fünfmal im selben Rätsel scheitert
- **THEN** bietet Nyx an, zum Stil user zu wechseln, und weist darauf hin, dass der Fortschritt bleibt

#### Scenario: Alle Hinweise genutzt
- **WHEN** eine Spieler:in im Stil admin alle drei Hinweisstufen angefordert hat
- **THEN** erscheint das Angebot, falls es noch nicht gemacht wurde

#### Scenario: Angebot bleibt bis zur Antwort
- **WHEN** das Angebot erscheint, während das Hilfe-Panel offen ist, oder die Spieler:in das Panel schließt, ohne zu antworten
- **THEN** bleibt das Angebot sichtbar und gilt erst nach einer Antwort (Wechseln, Ablehnen oder Escape) als gemacht

#### Scenario: Ablehnen
- **WHEN** die Spieler:in das Angebot ablehnt
- **THEN** bleibt der Stil unverändert
- **AND** das Angebot erscheint danach in keinem Rätsel erneut, auch nicht nach Neuladen

### Requirement: Ethik-Wahlen sind keine Rätsel
Entscheidungen, bei denen es um Haltung geht (z. B. Bericht-Empfänger, private Ordner), MUST NOT als Fehlversuch zählen, MUST NOT zum Vorschlag eines Stilwechsels beitragen und MUST NOT mit Fehler-Symbolen dargestellt werden. Nyx' Reaktion SHALL erklären statt korrigieren.

#### Scenario: Abkürzung gewählt
- **WHEN** die Spieler:in in Mission 2 Raptors Abkürzung in Lenas Ordner wählt
- **THEN** bleibt die Zahl der Fehlversuche des laufenden Rätsels unverändert
- **AND** Nyx antwortet in Chat-Optik ohne „✖“

### Requirement: Hinweisstufen für Terminal-Rätsel
Bei Rätseln im Terminal SHALL die zweite Hinweisstufe den nötigen Befehl nennen, ohne Argumente vollständig vorzugeben, und die dritte die vollständige Eingabe mit Erklärung. Im Stil user MUST die dritte Stufe die Eingabe zusätzlich als anklickbaren Vorschlag anbieten.

#### Scenario: Lösung im Stil user
- **WHEN** die Spieler:in im Stil user beim Prozess-Rätsel die dritte Hinweisstufe abruft
- **THEN** erklärt Nyx, warum es dieser Prozess ist, und der passende `kill`-Befehl steht als anklickbarer Vorschlag bereit

### Requirement: Hinweisstufen für Kartenrätsel
Bei Rätseln, die in der Netzwerkkarte gelöst werden, SHALL die zweite Hinweisstufe die nötigen Befehle bzw. Aktionen nennen, ohne das Ziel zu verraten. Die dritte nennt das Ziel mit Erklärung. Im Stil user MUST die dritte Stufe den passenden Befehl als anklickbaren Vorschlag und einen Knopf anbieten, der das Gerät in der Karte zeigt.

#### Scenario: Lösung im Stil user
- **WHEN** die Spieler:in im Stil user beim Port-Rätsel die dritte Hinweisstufe abruft
- **THEN** erklärt Nyx, warum Port 23 der Kamera auffällig ist, `scan 10.0.0.66` steht als anklickbarer Vorschlag bereit, und ein Knopf öffnet die Kamera in der Netzwerkkarte

### Requirement: Fehlgriffe in der Karte zählen wie Wissensfragen
Das Markieren eines Geräts, das nicht auffällig ist, und das Eintragen eines nicht antwortenden DNS-Servers SHALL als Fehlversuch für das Hilfe-Angebot zählen und eine erklärende Rückmeldung bekommen. Gesperrte Aktionen (Gäste, Router-Einstellungen außerhalb des Scopes, Übungs-Hinweis bei echten Adressen) MUST NOT als Fehlversuch zählen.

#### Scenario: Gast anpingen
- **WHEN** die Spieler:in im Stil admin dreimal ein Gäste-Gerät anpingen will
- **THEN** erscheint kein proaktives Hilfe-Angebot wegen dieser Versuche

### Requirement: Hinweisstufen für Krypto- und Postfach-Rätsel
Die Rätsel von Mission 4 (Notiz, Prüfsumme, Postfach, Schlüssel, Bericht und die root-Challenge) SHALL je drei Hinweisstufen haben. Im Stil user MUST die dritte Stufe den Befehl als anklickbaren Chip bzw. einen Knopf zur passenden Mail anbieten. Ein Schlüssel in einem Chip MUST maskiert sein.

#### Scenario: Dritte Stufe Notiz im Stil user
- **WHEN** die Spieler:in im Stil user beim Notiz-Rätsel die dritte Hinweisstufe öffnet
- **THEN** bietet sie den Befehl `caesar 7 notiz-technik-ag.txt` als Chip an

### Requirement: Probieren ist kein Fehlversuch
Falsche Caesar-Verschiebungen, abweichende Prüfsummen und gesperrte Links oder Anhänge SHALL NOT als Fehlversuch zählen, weil Probieren und Vergleichen hier die Methode sind. Als Fehlversuch zählen nur ein falscher Schlüssel, eine echte Mail als Phishing markiert, eine unbekannte Datei und die Wissensfragen zum Schlüsselweg.

#### Scenario: Zehn Verschiebungen
- **WHEN** die Spieler:in zehn falsche Verschiebungen ausprobiert
- **THEN** bietet das Spiel deswegen keine Hilfe an, und der Stilwechsel-Vorschlag erscheint nicht

### Requirement: Grenze in Mission 4 ohne Hinweis
In Raptors Grenz-Moment SHALL der Hilfe-Knopf keinen Lösungshinweis zeigen, sondern sagen, wo die Wahl wartet, und auf den Auftrag verweisen: „Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was steht unter ‚Nicht erlaubt‘?“ Das Panel MUST die Knöpfe „Chat öffnen“ und „Auftrag öffnen“ anbieten.

#### Scenario: Hilfe im Grenz-Moment
- **WHEN** die Spieler:in während der Wahl „Was schlagen wir Herrn Okafor vor?“ auf Hilfe klickt
- **THEN** erscheint der Text mit dem Verweis auf Chat und Auftrag und den Knöpfen „Chat öffnen“ und „Auftrag öffnen“, ohne Hinweisstufe

### Requirement: Grenzen in Mission 2 und 3 nennen den Chat
An den Grenzen in Mission 2 und 3 SHALL die Hilfe wie in Mission 4 keinen Lösungshinweis zeigen, sondern sagen, dass die Frage im NEON-Chat wartet, und auf den Auftrag verweisen. Das Panel MUST die Knöpfe „Chat öffnen“ und „Auftrag öffnen“ anbieten.

#### Scenario: Hilfe an der Grenze in Mission 2
- **WHEN** die Spieler:in nach dem Lesen der versteckten Dateien auf Hilfe klickt
- **THEN** sagt das Panel, dass die Frage im NEON-Chat wartet, verweist auf den Auftrag und bietet „Chat öffnen“ an
- **AND** „Chat öffnen“ öffnet den NEON-Chat bzw. holt ihn nach vorn

### Requirement: Aufgabe im Hilfe-Panel
Das Hilfe-Panel SHALL oben die aktuelle Aufgabe aus der Aufgabenanzeige nennen, bevor die Hinweisstufen folgen. Das gilt auch an den Grenzen.

#### Scenario: Panel öffnen
- **WHEN** die Spieler:in in Mission 3 beim Port-Rätsel die Hilfe öffnet
- **THEN** steht oben im Panel die aktuelle Aufgabe und darunter die Hinweisstufen

### Requirement: Hinweisstufen für Anmelden und Abmelden
Die Anmelde-Schritte von Mission 2, 3 und 4 SHALL je drei Hinweisstufen haben: die erste verweist auf den Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“, die zweite nennt `verbinde` und den Passwort-Manager, die dritte die vollständige Eingabe mit dem Gerätenamen. Die Abmelde-Schritte SHALL eine Stufe mit `trennen` haben. Im Stil user MUST die letzte Stufe den Befehl als Chip und einen Knopf zum Passwort-Manager anbieten.

#### Scenario: Dritte Stufe im Stil user
- **WHEN** die Spieler:in im Stil user bei der ersten Fernanmeldung die dritte Hinweisstufe öffnet
- **THEN** bietet sie `verbinde ag-pc` als Chip und einen Knopf „Passwort-Manager öffnen“ an

### Requirement: Anmelden ist kein Rätsel mit Fehlversuchen
Rückmeldungen beim Anmelden und Abmelden SHALL NOT als Fehlversuch zählen: kein Zugang, beendete Freigabe, unbekanntes Gerät, getippter Zugang, abgebrochene Anmeldung und Fern-Befehle ohne Anmeldung. Sie MUST NOT den Stilwechsel-Vorschlag auslösen.

#### Scenario: Dreimal getippt
- **WHEN** die Spieler:in in der Zeile „Zugang:“ dreimal etwas eintippt
- **THEN** erscheint kein proaktives Hilfe-Angebot wegen dieser Versuche, und der Stilwechsel-Vorschlag erscheint nicht

### Requirement: Ein Tipp-Ziel beim Warten auf den Zugang
Wartet das Terminal zum ersten Mal in einer Mission auf einen Zugang, SHALL genau ein Tipp auf den Passwort-Manager zeigen. Andere Tipps dieses Schritts MUST auf genau ein anderes Ziel zeigen oder entfallen.

#### Scenario: Tipp beim Warten
- **WHEN** die Spieler:in in Mission 2 `verbinde ag-pc` eingibt
- **THEN** zeigt ein einziger Tipp auf das Symbol des Passwort-Managers, und kein anderes Symbol leuchtet wegen dieses Schritts

### Requirement: Hinweis zur Einrichtung
Die Einrichtung des Passwort-Managers in Mission 1 SHALL eine Hinweisstufe haben, die sagt, dass man den Passwort-Manager öffnet und die Schritte mit „Weiter“ bestätigt. Im Stil user MUST sie einen Knopf „Passwort-Manager öffnen“ anbieten. Es gibt dabei keinen Fehlversuch.

#### Scenario: Hinweis im Stil user
- **WHEN** die Spieler:in im Stil user bei der Einrichtung die Hilfe öffnet
- **THEN** bietet die Hinweisstufe den Knopf „Passwort-Manager öffnen“ an
