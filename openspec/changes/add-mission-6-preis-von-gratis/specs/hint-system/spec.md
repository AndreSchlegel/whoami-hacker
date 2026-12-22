# hint-system

## ADDED Requirements

### Requirement: Hinweisstufen für die Rätsel aus Mission 6
Die Frage nach dem Ort, Profil, Irrtum, Herkunft, Geldweg, Schalter und Prüfbogen SHALL je drei Hinweisstufen haben. Stufe 1 MUST die Richtung zeigen, Stufe 2 den Weg, Stufe 3 die Lösung. Der Geldweg MUST im Stil user eigene Hinweise ohne Rechnung haben. Nur ein vollständiges, falsches „Prüfen“ oder eine falsche Antwort auf Pixels Frage zählt als Versuch für das Hilfe-Angebot, ein Probelauf nie.

#### Scenario: Geldweg rechnen
- **WHEN** die Spieler:in im Stil admin beim Geldweg die zweite Stufe öffnet
- **THEN** erklärt sie, dass von je 10 Euro 7 an die App gehen, ohne alle Beträge zu nennen

### Requirement: Empfehlung ohne Lösungshinweis
Die Wahl der Empfehlung in Mission 6 MUST NOT Hinweisstufen haben. Die Hilfe SHALL stattdessen sagen, dass es kein Richtig oder Falsch gibt, und auf die drei Steckbriefe verweisen.

#### Scenario: Hilfe bei der Wahl
- **WHEN** die Spieler:in vor der Empfehlung die Hilfe öffnet
- **THEN** nennt sie keine bevorzugte App, und kein Fehlversuch wird gezählt
