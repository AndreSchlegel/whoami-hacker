# Spec Delta

## ADDED Requirements

### Requirement: Begriffsfragen an Nyx
Fragt die Spieler:in Nyx im Freitext nach einem Begriff, zu dem es einen Lexikon-Begriff oder -Artikel gibt (etwa „Was ist ein Ping?“), SHALL Nyx mit einem festen, kurzen Satz und einem Lexikon-Verweis antworten, sofern der Begriff freigeschaltet ist. Ist er noch nicht freigeschaltet, MUST Nyx freundlich und ohne Verweis antworten, ohne etwas über kommende Missionen zu verraten. Die Antwort MUST NOT gespeichert werden.

#### Scenario: Frage nach Ping
- **WHEN** die Spieler:in in Mission 3 nach dem Freischalten von „IP-Adressen und Router“ Nyx fragt „Was macht ping?“
- **THEN** antwortet Nyx mit einem Satz und dem Lexikon-Verweis „Ping“

#### Scenario: Begriff noch nicht freigeschaltet
- **WHEN** die Spieler:in in Mission 1 Nyx fragt „Was ist ein Portscan?“
- **THEN** antwortet Nyx ohne Verweis sinngemäß „Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.“

### Requirement: Schutzantworten vor Begriffsantworten
Die Schutzantworten bei persönlichen Daten und bei Fragen nach Treffen, Telefon, Foto oder Alter SHALL Vorrang vor der Begriffsantwort haben.

#### Scenario: Schutz geht vor
- **WHEN** die Spieler:in schreibt „Was ist ping? Meine Nummer ist 0151 2345678“
- **THEN** antwortet Nyx mit der Schutzantwort zu persönlichen Daten und nicht mit der Begriffsantwort
