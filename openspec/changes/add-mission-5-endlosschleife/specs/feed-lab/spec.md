# Spec Delta

## ADDED Requirements

### Requirement: Reiter erscheinen mit der Geschichte
Das Feed-Labor SHALL die Reiter Protokoll, Nachbau, Umbau und Zeitungsseite anbieten, jeden erst ab seinem Story-Schritt. Noch nicht erreichte Reiter MUST NOT gesperrt oder angekündigt erscheinen. Erreichte Reiter MUST erreichbar bleiben.

#### Scenario: Beginn der Mission
- **WHEN** die Spieler:in das Feed-Labor zum ersten Mal öffnet
- **THEN** gibt es nur den Reiter „Protokoll“

### Requirement: Nachvollziehbare Punkte
Das Labor SHALL jeden Beitrag nach der Summe aus Gewicht mal Signal sortieren, bei gleicher Punktzahl den neueren zuerst, und diese Regel sichtbar nennen. Jede Karte MUST mit „Warum hier?“ ihre Anteile in Worten zeigen. Das Labor MUST sagen, dass es vereinfacht ist.

#### Scenario: Warum hier
- **WHEN** die Spieler:in bei „UNFASSBAR!! Der Streit eskaliert total!!“ mit Swyps Regel „Warum hier?“ wählt
- **THEN** stehen dort 9 Punkte für Hinschauen und 4 Punkte für den reißerischen Titel

#### Scenario: Alle Gewichte null
- **WHEN** alle Gewichte auf „zählt nicht“ stehen
- **THEN** stehen die Beiträge nach Alter geordnet, der neueste oben

### Requirement: Feed-Attrappe ohne Sog
Jeder Feed im Labor SHALL höchstens zwölf Karten, die Angabe „Karte x von y“, je Karte Thema, Symbol und Länge und ein sichtbares Ende haben. Er MUST NOT von selbst abspielen, nachladen, Töne machen, Zähler für Likes zeigen oder zufällige Inhalte bringen.

#### Scenario: Ende des Feeds
- **WHEN** die Spieler:in bis zur letzten Karte geht
- **THEN** steht dort „Karte 10 von 10“ und „Ende“, und es kommt nichts nach

### Requirement: Regler für alle bedienbar
Jeder Regler SHALL per Pfeiltasten, über Knöpfe „weniger“ und „mehr“ und mit der Maus bedienbar sein und seinen Wert als Wort nennen. Änderungen MUST erst mit „Neu berechnen“ wirken. Danach MUST eine Live-Region das Ergebnis in genau einem Satz nennen.

#### Scenario: Nur Tastatur und Screenreader
- **WHEN** die Spieler:in „Hinschauen“ per Pfeiltaste auf 3 stellt und „Neu berechnen“ drückt
- **THEN** liest der Screenreader „stark, 3 von 3“ und danach einen Satz zu den passenden Plätzen

#### Scenario: Feste Gewichte
- **WHEN** ein Gewicht im Stil user vorgegeben ist
- **THEN** zeigt das Labor seinen Wert als Text mit dem Hinweis, dass Nyx ihn schon herausgefunden hat

### Requirement: Karten ohne Ziehen ordnen
Die Karten des Erklärkastens SHALL mit Knöpfen in die Kette, nach oben, nach unten und zurück auf den Stapel bewegt werden können. Ziehen mit der Maus MUST NOT nötig sein. Der Fokus MUST auf der bewegten Karte bleiben.

#### Scenario: Karte per Tastatur bewegen
- **WHEN** die Spieler:in eine Karte mit Enter auf „nach oben“ verschiebt
- **THEN** sagt die Live-Region den neuen Platz, und der Fokus bleibt bei dieser Karte

### Requirement: Labor misst das Kind nicht
Das Labor MUST NOT speichern oder anzeigen, wie lange die Spieler:in schaut, was sie öffnet oder wie viele Karten sie ansieht. Der Spielstand SHALL nur angewendete Einstellungen, die Runde, die Zähler für Hilfe-Angebote und die gelegten Karten als Kennungen enthalten.

#### Scenario: Neuladen im Umbau
- **WHEN** die Spieler:in nach „Umbau prüfen“ die Seite neu lädt
- **THEN** stehen Regler und Bremsen wie zuletzt geprüft

#### Scenario: Stilwechsel im Nachbau
- **WHEN** die Spieler:in mitten im Nachbau von root zu user wechselt
- **THEN** zeigt das Labor die Regler und festen Werte des neuen Stils, und das Rätsel bleibt lösbar

#### Scenario: Nach dem Stilwechsel passt schon alles
- **WHEN** die zuletzt berechneten Werte im neuen Stil alle geprüften Plätze oder Wünsche treffen, das Rätsel aber noch offen ist
- **THEN** sagt die Live-Region, dass alles passt und die Spieler:in noch einmal berechnen oder prüfen soll
