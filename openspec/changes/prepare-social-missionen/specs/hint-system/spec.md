# Spec Delta

## ADDED Requirements

### Requirement: Keine Leistungsmessung in heiklen Missionen
In einer heiklen Mission nach `sensitive-missions` MUST NOT ein Fehlversuch gezählt, Hilfe wegen Untätigkeit angeboten oder ein Wechsel des Spielstils vorgeschlagen werden. Tipps SHALL über den Knopf „Hilfe“ weiter abrufbar sein.

#### Scenario: Langsam oder unsicher
- **WHEN** die Spieler:in in einer heiklen Mission lange wartet oder mehrmals anders wählt
- **THEN** erscheint kein Hilfe-Angebot und kein Vorschlag, und es wird kein Versuch gezählt

## MODIFIED Requirements

### Requirement: Proaktive Hilfe
Nyx SHALL von sich aus Hilfe anbieten, wenn eine Spieler:in an einem Rätsel hängt: im Stil user nach 2 Fehlversuchen oder 60 Sekunden ohne Fortschritt, im Stil admin nach 3 Fehlversuchen oder 120 Sekunden. Im Stil root MUST Hilfe nur auf Anfrage erscheinen, in einer heiklen Mission nach `sensitive-missions` in jedem Stil.

#### Scenario: Angebot nach Fehlversuchen
- **WHEN** eine Spieler:in im Stil admin dreimal ein falsches Passwort eingibt
- **THEN** erscheint neben dem Hilfe-Knopf eine Sprechblase von Nyx mit einem Hilfe-Angebot, das man annehmen oder ignorieren kann

### Requirement: Einmaliger Stilwechsel-Vorschlag
Das Spiel SHALL einen Wechsel des Spielstils einmalig anbieten, wenn jemand festhängt: im Stil root zu admin nach 5 Fehlversuchen im selben Rätsel, im Stil admin zu user nach 5 Fehlversuchen im selben Rätsel oder wenn alle drei Hinweisstufen genutzt wurden. Das Angebot MUST neutral formuliert sein (der Stil ist eine Vorliebe, keine Prüfung), MUST ablehnbar sein und MUST pro Stil höchstens einmal pro Spielstand erscheinen. Im Stil user und in heiklen Missionen MUST kein Wechsel angeboten werden.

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
