## ADDED Requirements

### Requirement: Eintrag Terminal
Das Handbuch SHALL einen Eintrag „Terminal“ enthalten, freigeschaltet zusammen mit dem Terminal in Mission 1 und enthalten in den Startprofilen von Mission 2, 3 und 4. Ein geladener Spielstand, in dem `whoami` freigeschaltet ist, MUST den Eintrag ebenfalls haben, ohne Versionswechsel.

#### Scenario: Freischaltung in Mission 1
- **WHEN** die Spieler:in in Mission 1 den Beat `m12-whoami` erreicht
- **THEN** wird der Eintrag „Terminal“ freigeschaltet und trägt in der Übersicht „Neu“

#### Scenario: Direkteinstieg
- **WHEN** die Spieler:in über die Missionsauswahl direkt in Mission 3 einsteigt
- **THEN** ist der Eintrag „Terminal“ im Handbuch bereits freigeschaltet

#### Scenario: Alter Spielstand
- **WHEN** ein Spielstand geladen wird, in dem `whoami` freigeschaltet ist, aber der Eintrag „Terminal“ fehlt
- **THEN** ist der Eintrag „Terminal“ nach dem Laden freigeschaltet, ohne dass sich die Version des Spielstands ändert

### Requirement: Inhalt des Eintrags Terminal
Die Kurzerklärung des Eintrags „Terminal“ MUST Tippen und Enter, `help` und `help <befehl>`, Optionen mit Minus, Tab-Vervollständigung, Pfeil hoch und `man` nennen, aber MUST NOT die Option `-a` oder versteckte Dateien. Er MUST sagen, dass ein unbekannter Befehl nichts kaputt macht, und MUST NOT behaupten, Tippfehler seien immer harmlos. Der Abschnitt „Im echten Leben“ SHALL sagen, dass man nie Befehle von Fremden kopiert und zum Ausprobieren eine erwachsene Person fragt.

#### Scenario: Eintrag lesen
- **WHEN** die Spieler:in den Eintrag „Terminal“ öffnet
- **THEN** erklärt er `help <befehl>`, Tab und `man`, nennt `-a` nicht, sagt, dass ein unbekannter Befehl nichts kaputt macht, und zeigt „Mehr dazu im Lexikon“

### Requirement: Erklärvideo im Eintrag
Ein Handbuch-Eintrag mit Erklärvideo SHALL unter der Kurzerklärung einen Knopf „Video ansehen“ mit der Dauer zeigen, der den Player im Eintrag aufklappt, ohne ihn zu starten. Das Video MUST zusammen mit dem Eintrag verfügbar sein. Die Zählung „x von y entdeckt“ MUST sich weiterhin nur auf Einträge beziehen, Videos zählen nicht.

#### Scenario: Video im Eintrag Terminal
- **WHEN** die Spieler:in den Eintrag „Terminal“ öffnet
- **THEN** steht unter der Kurzerklärung „Video ansehen (1:05)“, und nach dem Wählen erscheint der Player im Eintrag mit „Abspielen“

#### Scenario: Eintrag ohne Video
- **WHEN** die Spieler:in den Eintrag „Passwörter“ öffnet
- **THEN** gibt es keinen Knopf „Video ansehen“

### Requirement: Einheitliche Bilder im Handbuch
Der Eintrag zu IP-Adressen und Router SHALL den Router als Postamt des eigenen Netzes beschreiben, über das alles nach draußen geht, und MUST NOT ihn als Tür bezeichnen, weil Türen im Spiel für Ports stehen. Der Eintrag zu Prüfsummen MUST den Hash nur als Fingerabdruck zeigen; dass man nicht zurückrechnen kann, SHALL als Eigenschaft des Fingerabdrucks erklärt werden.

#### Scenario: Kernsatz
- **WHEN** die Spieler:in in Mission 3 den Eintrag zu IP-Adressen und Router öffnet
- **THEN** vergleicht der Kernsatz den Router mit einem Postamt und nicht mit einer Tür

#### Scenario: Prüfsummen
- **WHEN** die Spieler:in die Vertiefung des Eintrags zu Prüfsummen liest
- **THEN** sagt sie sinngemäß „Aus einem Fingerabdruck kann man keinen Menschen nachbauen, aus einem Hash nicht die Daten“, ohne die Einbahnstraße als eigenes Bild
