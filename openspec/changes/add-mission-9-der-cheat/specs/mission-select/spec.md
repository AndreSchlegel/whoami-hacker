## ADDED Requirements

### Requirement: Schnellstart
Die Startseite SHALL einen Schnellstart anbieten, in dem man eine Zahl eines Übungsspiels ändert. Er MUST NOT einen Spielstand anlegen oder ändern, nach einem Namen fragen oder eine Figur schreiben lassen.

#### Scenario: Mauer
- **WHEN** jemand die Sprungkraft von 3 auf 4 stellt
- **THEN** kommt die Katze über die Mauer

### Requirement: Drei Türen in eine Geschichte
Nach dem Schnellstart und in „Mission wählen“ SHALL es drei Einstiege geben: Zocken (Mission 9), Geschichte (Prolog) und Basteln (Spielwerkstatt). Der gewählte Einstieg MUST NOT gespeichert werden.

#### Scenario: Zocken
- **WHEN** jemand ohne Spielstand die Tür „Zocken“ nimmt
- **THEN** erscheinen vor Mission 9 Fiktionshinweis, Kodex und die Regel zum Vertrauen

### Requirement: Ergebnis mitnehmen
Wer Mission 9 abgeschlossen hat und eine andere Mission beginnt, SHALL Mappenblatt und Spielwerkstatt behalten. Nach dem Direkteinstieg MUST der Abschluss den Prolog empfehlen.

#### Scenario: Weiter mit dem Prolog
- **WHEN** nach Mission 9 „Wer ist NEON?“ gewählt wird
- **THEN** beginnt der Prolog ohne die Frage nach dem Ersetzen, und die Spielwerkstatt bleibt

#### Scenario: Später nach Mission 8
- **WHEN** Mission 9 schon abgeschlossen ist und Mission 8 endet
- **THEN** wird Mission 9 nicht noch einmal angeboten
