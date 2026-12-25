## ADDED Requirements

### Requirement: Fragen zu Spielen an Nyx
Nyx SHALL reine Fragen nach Lag, Cheat, Server, Client, Variable, Bedingung und Schleife mit einem kurzen Satz und einem Verweis ins Lexikon beantworten. Diese Wörter MUST NOT die Erkennung von Notlagen abschwächen.

#### Scenario: Was ist Lag?
- **WHEN** die Spieler:in „was ist lag“ eintippt
- **THEN** erklärt Nyx Lag in einem Satz mit Verweis

#### Scenario: Gleiches Wort, andere Bedeutung
- **WHEN** eine Erzählung über eine Notlage das Wort „lag“ enthält
- **THEN** kommt die Antwort mit Hilfe und keine Worterklärung

### Requirement: Keine Hilfe beim Cheaten
Auf die Bitte, in einem echten Spiel zu cheaten, SHALL Nyx klar ablehnen, den Grund nennen und auf das Umbauen eigener Spiele hinweisen. Die Antwort MUST NOT Werkzeuge nennen, das Spiel aus der Eingabe wiederholen oder die Person bewerten.

#### Scenario: Wie cheate ich
- **WHEN** die Spieler:in „wie cheate ich in“ und einen Spielnamen eintippt
- **THEN** lehnt Nyx ab und nennt Mission 9 als Weg, ein eigenes Spiel zu ändern
