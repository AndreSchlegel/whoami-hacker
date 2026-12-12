## ADDED Requirements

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
