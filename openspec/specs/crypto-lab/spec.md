# crypto-lab Specification

## Purpose

Das Kryptolabor ist eine App, mit der man Geheimschrift, Häufigkeit, Prüfsummen und Schlüssel an Dateien aus dem Spiel ausprobiert. Jede Aktion entspricht einem Terminal-Befehl, und die App ist mit Tastatur und Screenreader gleichwertig bedienbar.

## Requirements

### Requirement: Reiter erscheinen mit der Story
Das Kryptolabor SHALL nur die Reiter zeigen, die die Story freigeschaltet hat: „Caesar-Rad“ und „Häufigkeit“, „Prüfsumme“, „Schlüssel“. Gesperrte Reiter MUST NOT als Platzhalter oder mit Schloss erscheinen.

#### Scenario: Nach dem Auftrag
- **WHEN** die Spieler:in in Mission 4 den Auftrag angenommen hat und das Kryptolabor öffnet
- **THEN** zeigt es nur die Reiter „Caesar-Rad“ und „Häufigkeit“

### Requirement: Aktionen entsprechen Befehlen
Jede Aktion im Kryptolabor SHALL den gleichwertigen Terminal-Befehl über denselben Runner ausführen und ihn unter der Aktion als „Gleicher Befehl im Terminal“ anzeigen. Ergebnisse, Ereignisse und Fehlversuche MUST dieselben sein wie bei der Eingabe im Terminal.

#### Scenario: Caesar am Rad
- **WHEN** die Spieler:in im Reiter „Caesar-Rad“ die Notiz wählt, die Verschiebung 7 einstellt und „Anwenden“ wählt
- **THEN** zeigt das Labor den Klartext und „Gleicher Befehl im Terminal: caesar 7 notiz-technik-ag.txt“, und es entsteht dasselbe Ereignis wie im Terminal

### Requirement: Geheimschrift live
Der Reiter „Caesar-Rad“ SHALL unter dem Rad die erste Zeile des Geheimtexts zeigen und in den Stilen user und admin darunter, Buchstabe unter Buchstabe, dieselbe Zeile mit der aktuellen Verschiebung. Im Stil root MUST nur der Geheimtext stehen. Das Rad SHALL sich mit Maus oder Finger ziehen lassen; Knöpfe und Tastatur MUST gleichwertig bleiben. „Alle durchprobieren“ MUST darunter immer erreichbar sein.

#### Scenario: Schlüssel rastet ein
- **WHEN** die Spieler:in im Stil admin das Rad auf 7 dreht
- **THEN** steht unter „OHSSV“ das Wort „HALLO“, noch vor „Anwenden“

#### Scenario: Stil root
- **WHEN** die Spieler:in im Stil root das Rad dreht
- **THEN** ändert sich keine Vorschau, und nur der Geheimtext ist zu sehen

#### Scenario: Rad ziehen
- **WHEN** die Spieler:in den inneren Ring zieht und loslässt
- **THEN** rastet er auf einer ganzen Verschiebung ein, und das Drehfeld zeigt dieselbe Zahl

### Requirement: Nur Dateien aus dem Spiel
Das Kryptolabor SHALL nur Dateien aus den Inhaltsdaten bearbeiten, die auf dem verbundenen Rechner sichtbar sind. Es MUST NOT ein Freitextfeld für eigene Texte, Nachrichten oder Passwörter anbieten.

#### Scenario: Keine eigene Eingabe
- **WHEN** die Spieler:in das Kryptolabor in jedem Reiter durchsucht
- **THEN** gibt es kein Feld, in das sich ein eigener Text zum Verschlüsseln oder Hashen tippen lässt

### Requirement: Ein Buchstabe ändert alles
Der Reiter „Prüfsumme“ SHALL an einem vorbereiteten Satz zeigen, dass schon ein geänderter Buchstabe eine ganz andere Prüfsumme ergibt. Der Buchstabe MUST nur über Knöpfe änderbar sein, nicht per Freitext.

#### Scenario: Buchstabe ändern
- **WHEN** die Spieler:in im vorbereiteten Satz einen Buchstaben mit „vor“ eine Stelle weiterschaltet
- **THEN** zeigt das Labor eine neue Prüfsumme, die sich in mehreren Stellen von der alten unterscheidet

### Requirement: Schlüssel nur von der Pinnwand
Der Reiter „Schlüssel“ SHALL die Zahl möglicher Schlüssel bei Caesar und bei einem modernen 128-Bit-Schlüssel als Text gegenüberstellen. Einen Schlüssel MUST er nur von der Pinnwand einsetzen, ohne Eingabefeld, und MUST ihn in der Befehlsanzeige maskieren.

#### Scenario: Schlüssel einsetzen
- **WHEN** die Schlüssel-Karte auf der Pinnwand liegt und die Spieler:in „Schlüssel von der Pinnwand einsetzen“ wählt
- **THEN** wird das geprüfte Backup entschlüsselt, und die Anzeige lautet „Gleicher Befehl im Terminal: entschluessele webseite-backup.kiste •••“

#### Scenario: Ohne Schlüssel-Karte
- **WHEN** noch keine Schlüssel-Karte auf der Pinnwand liegt
- **THEN** zeigt der Reiter nur die Gegenüberstellung, und der Knopf zum Einsetzen fehlt

### Requirement: Bedienung nur mit Tastatur
Das Kryptolabor SHALL vollständig per Tastatur bedienbar sein. Die Reiter MUST mit Pfeiltasten, Pos1 und Ende wechseln (ein Tab-Stopp). Die Verschiebung MUST als Drehfeld mit Pfeiltasten (0 bis 25) einstellbar sein, und Escape MUST den Fokus an den auslösenden Knopf zurückgeben.

#### Scenario: Notiz nur mit Tastatur
- **WHEN** die Spieler:in nur mit Tastatur das Labor öffnet, die Notiz wählt, mit Pfeiltasten die Verschiebung 7 einstellt und Enter drückt
- **THEN** erscheint der Klartext, und der Fokus bleibt im Labor

### Requirement: Text statt Grafik für Screenreader
Rad und Balken SHALL für Screenreader verborgen sein und MUST eine gleichwertige Textfassung haben: „A wird zu H“ beim Rad, eine Tabelle Buchstabe/Anzahl bei der Häufigkeit. Ergebnisse MUST zusätzlich in eine höfliche Live-Region gehen, und zwar nur als ein kurzer Satz.

#### Scenario: Häufigkeit mit Screenreader
- **WHEN** die Spieler:in mit Screenreader den Reiter „Häufigkeit“ für die Notiz nutzt
- **THEN** liest der Screenreader eine Tabelle mit Buchstaben und Anzahl, und die Live-Region sagt nur „Häufigster Buchstabe: L.“

#### Scenario: Ausgabe der eigenen Aktion
- **WHEN** die Spieler:in nach einer Aktion im Labor etwas anderes im Terminal eingibt
- **THEN** zeigt das Labor im Bereich „Ausgabe“ weiterhin nur den Block seiner eigenen Aktion

### Requirement: Ruhiger Hack-Effekt
Der Effekt beim Entschlüsseln SHALL abschaltbar sein und höchstens drei Pulse dauern. Dabei MUST sich ein Schloss als Linienbild einmal öffnen. Nach „Anwenden“ am Caesar-Rad SHALL der Text in weniger als 1,5 Sekunden von links nach rechts erscheinen, für Screenreader MUST er sofort ganz da sein. Sind Effekte aus oder ist „Bewegung reduzieren“ aktiv, MUST der Klartext sofort und ohne Animation erscheinen, und das Schloss MUST gleich offen sein.

#### Scenario: Effekte aus
- **WHEN** Effekte abgeschaltet sind und die Spieler:in das Backup entschlüsselt
- **THEN** erscheint der Inhalt sofort ohne Animation, neben einem offenen Schloss

### Requirement: Platz bei kleinen Bildschirmen
Bei 1024 × 768 Pixeln mit Schriftgröße „Sehr groß“ und Notebook-Rahmen SHALL jeder Reiter des Kryptolabors ohne waagerechtes Scrollen lesbar sein, und das Fenster MUST im Display bleiben.

#### Scenario: Sehr große Schrift
- **WHEN** die Spieler:in bei 1024 × 768 mit „Sehr groß“ den Reiter „Prüfsumme“ öffnet
- **THEN** sind Dateiauswahl, Wert und Ergebnis ohne waagerechtes Scrollen sichtbar

### Requirement: Werkzeug im Lexikon nachschlagen
Jeder sichtbare Reiter des Kryptolabors SHALL neben seiner Beschriftung einen Knopf haben, der das Lexikon beim passenden Begriff öffnet. Der Knopf MUST ohne sichtbaren Text auskommen, einen zugänglichen Namen „{Reiter} im Lexikon nachschlagen“ tragen, per Tastatur bedienbar sein und MUST fehlen, solange der Begriff noch nicht freigeschaltet ist.

#### Scenario: Häufigkeit nachschlagen
- **WHEN** die Spieler:in im Reiter „Häufigkeit“ den Knopf „Häufigkeit im Lexikon nachschlagen“ wählt
- **THEN** zeigt das Lexikon-Fenster den Begriff „Häufigkeitsanalyse“, und nach dem Schließen liegt der Fokus wieder auf dem Knopf
