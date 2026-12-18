## ADDED Requirements

### Requirement: Nachschlagen ist sichtbar
Die Begrüßungszeile des Terminals SHALL sagen, dass `help` die Befehle zeigt und `help <befehl>` einen Befehl erklärt. Nach der Liste von `help` ohne Argument MUST genau eine Fußzeile folgen, die `help <befehl>` und die Tab-Vervollständigung nennt. Nach `help <befehl>` MUST NOT diese Fußzeile erscheinen. Begrüßung und Fußzeile MUST NOT eine Option eines Befehls nennen.

#### Scenario: Begrüßung
- **WHEN** die Spieler:in das Terminal zum ersten Mal öffnet
- **THEN** steht dort sinngemäß „help zeigt deine Befehle, help <befehl> erklärt einen.“

#### Scenario: Fußzeile unter der Liste
- **WHEN** die Spieler:in in Mission 2 `help` eingibt
- **THEN** folgt auf die Liste der Befehle die Zeile sinngemäß „Mehr zu einem Befehl: help <befehl> · Tab ergänzt Namen“

#### Scenario: Keine Fußzeile bei help ls
- **WHEN** die Spieler:in `help ls` eingibt
- **THEN** erklärt das Terminal `ls` wie bisher, ohne die Fußzeile
