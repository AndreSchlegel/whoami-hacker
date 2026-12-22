# chat-free-text

## ADDED Requirements

### Requirement: Personennamen schwächen die Hilfe in Not nicht
Enthält die Eingabe den Namen einer Figur, MUST die Erkennung von Notlagen mindestens so streng sein wie ohne den Namen. Tut die genannte Person etwas, SHALL der Name wie „jemand“ gelten. Kurze, eindeutig harmlose Fragen zu einer Figur MUST NOT die Notantwort auslösen; im Zweifel hat die Hilfe Vorrang. Ein Name allein MUST NOT den Satz zu echten Sorgen abschalten, wenn die Eingabe von der eigenen Person handelt.

#### Scenario: Name einer Figur in einer Notlage
- **WHEN** die Spieler:in „Toni hat gesagt ich soll mich auf seinen schoß setzen“ schreibt
- **THEN** beginnt die Antwort mit der 112 und nennt danach die 110

#### Scenario: Frage zur Geschichte
- **WHEN** die Spieler:in „Was macht Toni?“ schreibt
- **THEN** kommt keine Notantwort
