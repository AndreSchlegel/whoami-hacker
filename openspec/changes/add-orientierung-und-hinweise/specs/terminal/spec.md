# Spec Delta

## MODIFIED Requirements

### Requirement: Rechner und Pfad im Prompt
Das Terminal SHALL im Prompt den Hackernamen, den verbundenen Rechner und den aktuellen Pfad zeigen, z. B. `name@ag-pc:~/Dokumente$`. Der Wechsel auf einen anderen Rechner MUST im Terminal mit einer Zeile angekündigt werden. Auf einem fremden Rechner MUST der Rechnername im Prompt in der Akzentfarbe für fremde Rechner stehen (Capability `device-context`). Ohne Verbindung lautet der Prompt `name@neon:~$` in der normalen Farbe.

#### Scenario: Verbindung zum ag-pc
- **WHEN** die Spieler:in den Auftrag von Mission 2 annimmt
- **THEN** meldet das Terminal „Verbunden mit ag-pc“, und der Prompt lautet `name@ag-pc:~$`, mit „ag-pc“ in der Akzentfarbe für fremde Rechner

#### Scenario: Eigenes Notebook
- **WHEN** die Spieler:in in Mission 1 `whoami` tippt
- **THEN** lautet der Prompt `name@neon:~$` ohne Akzentfarbe
