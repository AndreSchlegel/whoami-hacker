## ADDED Requirements

### Requirement: Artikel zu Online-Spielen und Programmieren
Das Lexikon SHALL die Artikel „Online-Spiele“ (Begriffe Server, Client, Lag, Prüfen, ob etwas möglich ist) und „Programmieren“ (Begriffe Variable, Bedingung, Schleife) enthalten. Sie MUST NOT echte Spiele, Cheat-Programme, Tricks für echte Spiele oder eine Lösung aus Mission 9 nennen.

#### Scenario: Begriff nachschlagen
- **WHEN** die Spieler:in im Lexikon „Lag“ sucht
- **THEN** führt die Suche zum Begriff in „Online-Spiele“

#### Scenario: Spät ist nicht gelogen
- **WHEN** jemand den Begriff „Lag“ liest
- **THEN** steht dort, dass verspätete Züge kein Beweis für einen Cheat sind

### Requirement: Ein Bild für Server und Variable
Alle Erklärtexte SHALL den Server als Spielleitung am Brettspieltisch und die Variable als Zettel mit Namen beschreiben und kein zweites Bild dafür verwenden.

#### Scenario: Neuer Wert
- **WHEN** jemand den Begriff „Variable“ liest
- **THEN** ersetzt der neue Wert den alten auf demselben Zettel
