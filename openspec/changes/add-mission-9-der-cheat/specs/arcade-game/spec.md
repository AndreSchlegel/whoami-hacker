## Purpose

Das Mini-Spiel „Dachkatze“: ein zugweises Spiel ohne Zeitdruck, dessen Regeln Kinder verändern können.

## ADDED Requirements

### Requirement: Zugweises Spiel ohne Zeitdruck
Das Spiel SHALL sich nur bewegen, wenn die Spieler:in einen Zug macht. Es MUST NOT Leben, Countdown, Bestwert oder Rangliste zeigen.

#### Scenario: Nichts drücken
- **WHEN** niemand eine Taste oder einen Knopf drückt
- **THEN** bewegen sich weder Katze noch Drohnen

#### Scenario: Drohne berührt
- **WHEN** eine Drohne die Katze berührt
- **THEN** beginnt die Katze am Start, und gesammelte Funken bleiben

### Requirement: Wiederholbares Ergebnis
Gleiche Regeln und gleiche Züge SHALL immer dasselbe Ergebnis haben.

#### Scenario: Nachspielen
- **WHEN** dieselben Züge mit denselben Regeln zweimal gerechnet werden
- **THEN** stimmen Funken, Ort und Ausgang überein

### Requirement: Bedienung für alle
Das Spiel SHALL vollständig mit Tastatur, Knöpfen und Screenreader spielbar sein. Eine Vorführung MUST genauso zählen wie eine selbst gespielte Runde.

#### Scenario: Umschauen
- **WHEN** jemand „Umschauen“ auslöst
- **THEN** beschreibt ein kurzer Text Wand, nächste Drohne, nächsten Funken und Ausgang

#### Scenario: Vorspielen
- **WHEN** jemand in Mission 9 „Vorspielen lassen“ wählt
- **THEN** ist der Schritt danach geschafft

### Requirement: Spielwerkstatt
Die Spielwerkstatt SHALL vier Werte als Regler und als Codezeile zeigen und eine Wenn-dann-Karte anbieten. Sie MUST NOT Freitext, Teilen oder Punkte haben.

#### Scenario: Regler ändern
- **WHEN** jemand die Sprungkraft auf 5 stellt
- **THEN** zeigt die Codezeile `sprungkraft = 5`, und der nächste Sprung ist höher
