# Delta: handbook

## MODIFIED Requirements

### Requirement: Nachschlagen wird gebraucht
Ab Mission 2 SHALL jede Mission mindestens ein Rätsel enthalten, dessen Lösung eine Information aus einem zuvor freigeschalteten Handbuch-Eintrag nutzt. Die erste Hinweisstufe dieses Rätsels MUST auf den Eintrag verweisen. Ausgenommen sind die Schutz-Missionen 7 und 8: Dort MUST alles Wichtige zu Schutz und Hilfe im Pflichtweg stehen und nicht nur im Handbuch.

#### Scenario: Prozess-Rätsel
- **WHEN** das Prozess-Rätsel in Mission 2 beginnt
- **THEN** ist der Eintrag „Prozesse“ freigeschaltet und erklärt die Spalten PID, CPU und Pfad
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

#### Scenario: Schutz-Mission ohne Handbuch
- **WHEN** die Spieler:in Mission 7 spielt, ohne das Handbuch zu öffnen
- **THEN** hat sie die Hilfewege und die Regel zu intimen Bildern trotzdem gelesen

## ADDED Requirements

### Requirement: Eintrag Mobbing in Gruppen
Das Handbuch SHALL mit Mission 7 den Eintrag „Mobbing in Gruppen“ freischalten, auch nach dem Lesen oder Überspringen. Er MUST mehrere mögliche Vertrauenspersonen, einen Satz zum Ansprechen, die Ausnahme für intime Bilder im gemeinsamen Wortlaut und die 116 111 mit Zeiten samt einem Angebot rund um die Uhr enthalten.

#### Scenario: Nach dem Überspringen
- **WHEN** die Spieler:in Mission 7 aus der Auftragsmappe heraus überspringt und das Handbuch öffnet
- **THEN** ist der Eintrag vollständig lesbar, und nichts sagt, dass die Mission übersprungen wurde

### Requirement: Definition schließt niemanden aus
Der Eintrag „Mobbing in Gruppen“ SHALL Mobbing auch dann so nennen, wenn es von einer einzelnen Person ausgeht oder das betroffene Kind mitlacht oder sich wehrt. Wer unsicher ist, MUST trotzdem zum Hilfeholen ermutigt werden.

#### Scenario: Nur eine Person ist gemein
- **WHEN** ein Kind nachliest, das immer wieder von einer einzelnen Person geärgert wird
- **THEN** findet es seine Lage in der Beschreibung wieder und den Rat, Hilfe zu holen
