# Spec Delta

## ADDED Requirements

### Requirement: Direkteinstieg mit Vorwarnung
Wählt jemand eine heikle Mission in der Missionsauswahl, SHALL nach Stil, Einstieg und Hackername zuerst die Vorwarnung nach `sensitive-missions` erscheinen. Die Auswahl MUST bei dieser Mission das Thema in einem sachlichen Satz nennen, ohne Reizwort und ohne Altersangabe.

#### Scenario: Direkt in eine heikle Mission
- **WHEN** die Spieler:in eine heikle Mission direkt startet
- **THEN** erscheint die Vorwarnung mit allen drei Wegen, bevor Inhalt der Mission sichtbar ist

### Requirement: Startzustand der Missionen nach Neon
Der Startzustand jeder Mission ab Mission 5 SHALL den Rang Neon haben. Er MUST NOT Blätter in der Auftragsmappe, Markierungen oder Reglerwerte früherer Missionen enthalten.

#### Scenario: Direkteinstieg ab Mission 5
- **WHEN** die Spieler:in eine Mission ab Mission 5 direkt startet
- **THEN** steht in der Taskleiste „Rang: Neon“, und die Auftragsmappe enthält keine Blätter

## MODIFIED Requirements

### Requirement: Spielstand nur nach Bestätigung ersetzen
Existiert ein Spielstand, MUST das Spiel vor einem Direkteinstieg wie bei „Neues Spiel“ bestätigen lassen, dass der bisherige Stand ersetzt wird, und auf den Export-Code hinweisen. Ohne Bestätigung bleibt der Spielstand unverändert. Bei einer heiklen Mission MUST er erst ersetzt werden, wenn die Spieler:in in der Vorwarnung „Spielen“ wählt.

#### Scenario: Abbrechen
- **WHEN** eine Spieler:in mit Spielstand Mission 1 wählt und die Bestätigung abbricht
- **THEN** bleibt der bisherige Spielstand unverändert und „Weiterspielen“ führt dorthin zurück

#### Scenario: Heikle Mission in der Vorwarnung verlassen
- **WHEN** eine Spieler:in mit Spielstand eine heikle Mission direkt wählt, bestätigt und in der Vorwarnung liest oder überspringt
- **THEN** führt das Spiel danach ins Startmenü, und der bisherige Spielstand ist unverändert

### Requirement: Direkteinstieg wird normal gespeichert
Ein per Direkteinstieg begonnenes Spiel SHALL wie jedes andere Spiel automatisch gespeichert, als Export-Code angeboten und mit „Weiterspielen“ fortgesetzt werden. Es MUST NOT ein neues Speicherformat erfordern. Für heikle Missionen gilt der eingefrorene Stand nach `sensitive-missions`, und der Spielstand MUST NOT kennzeichnen, welche Mission direkt gewählt wurde.

#### Scenario: Neuladen nach Direkteinstieg
- **WHEN** die Spieler:in Mission 1 direkt gestartet hat und die Seite neu lädt
- **THEN** bietet das Startmenü „Weiterspielen“ an und setzt in Mission 1 fort
