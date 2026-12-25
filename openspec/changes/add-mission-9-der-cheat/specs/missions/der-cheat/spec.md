## Purpose

Mission 9 „Der Cheat“: Warum ein Server nicht glauben darf, was ein Rechner behauptet, und wann Ändern Basteln oder Cheaten ist.

## ADDED Requirements

### Requirement: Fälschen nur mit Erlaubnis
Mission 9 SHALL vor der ersten Fälschung eine Erlaubnis zeigen, die nur Raptors Kopie und den Übungsserver nennt.

#### Scenario: Auftrag annehmen
- **WHEN** die Mail noch nicht angenommen ist
- **THEN** gibt es die App „Dachkatze“ noch nicht

### Requirement: Prüfung am richtigen Ort
Eine Prüfung im Spiel SHALL die Fälschung nicht aufhalten, eine auf dem Server schon. Der falsche Ort MUST NOT als Fehlversuch zählen.

#### Scenario: Prüfung im Spiel
- **WHEN** die Prüfung ins Spiel eingebaut ist
- **THEN** kommt die Fälschung trotzdem an, und der Auftrag geht weiter

### Requirement: Grenze mit zwei Fehlerarten
Der Schritt „Grenze“ SHALL erst enden, wenn jemand einen abgewiesenen ehrlichen und einen durchgelassenen gefälschten Zettel gesehen hat.

#### Scenario: Nur streng
- **WHEN** nur die Grenze 5 geprüft wurde
- **THEN** ist der Schritt noch offen

### Requirement: Der Server rechnet nach
Nach dem Umschalten SHALL der Server die Züge mit seinen eigenen Regeln nachspielen. Die Mission MUST sagen, dass er nicht sieht, wer gespielt hat.

#### Scenario: Gegenprobe
- **WHEN** eine Runde mit Sprungkraft 4 abgeschickt wird
- **THEN** zählt der Server weniger Funken als das eigene Spiel

### Requirement: Niemand wird bloßgestellt
Mission 9 MUST NOT verraten oder suchen lassen, wer gefälscht hat, niemanden „Cheater“ nennen und nicht mit dem Gesetz drohen.

#### Scenario: Abgelehnter Zettel
- **WHEN** der Server einen Zettel ablehnt
- **THEN** sagt er nur, dass sich die Runde nicht nachrechnen ließ
