# Spec Delta

## ADDED Requirements

### Requirement: Ethik-Wahlen sind keine Rätsel
Entscheidungen, bei denen es um Haltung geht (z. B. Bericht-Empfänger, private Ordner), MUST NOT als Fehlversuch zählen, MUST NOT zum Vorschlag eines Stilwechsels beitragen und MUST NOT mit Fehler-Symbolen dargestellt werden. Nyx' Reaktion SHALL erklären statt korrigieren.

#### Scenario: Abkürzung gewählt
- **WHEN** die Spieler:in in Mission 2 Raptors Abkürzung in Lenas Ordner wählt
- **THEN** bleibt die Zahl der Fehlversuche des laufenden Rätsels unverändert
- **AND** Nyx antwortet in Chat-Optik ohne „✖“

### Requirement: Hinweisstufen für Terminal-Rätsel
Bei Rätseln im Terminal SHALL die zweite Hinweisstufe den nötigen Befehl nennen, ohne Argumente vollständig vorzugeben, und die dritte die vollständige Eingabe mit Erklärung. Im Stil user MUST die dritte Stufe die Eingabe zusätzlich als anklickbaren Vorschlag anbieten.

#### Scenario: Lösung im Stil user
- **WHEN** die Spieler:in im Stil user beim Prozess-Rätsel die dritte Hinweisstufe abruft
- **THEN** erklärt Nyx, warum es dieser Prozess ist, und der passende `kill`-Befehl steht als anklickbarer Vorschlag bereit
