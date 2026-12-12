# Spec Delta

## ADDED Requirements

### Requirement: Hinweisstufen für Krypto- und Postfach-Rätsel
Die Rätsel von Mission 4 (Notiz, Prüfsumme, Postfach, Schlüssel, Bericht und die root-Challenge) SHALL je drei Hinweisstufen haben. Im Stil user MUST die dritte Stufe den Befehl als anklickbaren Chip bzw. einen Knopf zur passenden Mail anbieten. Ein Schlüssel in einem Chip MUST maskiert sein.

#### Scenario: Dritte Stufe Notiz im Stil user
- **WHEN** die Spieler:in im Stil user beim Notiz-Rätsel die dritte Hinweisstufe öffnet
- **THEN** bietet sie den Befehl `caesar 7 notiz-technik-ag.txt` als Chip an

### Requirement: Probieren ist kein Fehlversuch
Falsche Caesar-Verschiebungen, abweichende Prüfsummen und gesperrte Links oder Anhänge SHALL NOT als Fehlversuch zählen, weil Probieren und Vergleichen hier die Methode sind. Als Fehlversuch zählen nur ein falscher Schlüssel, eine echte Mail als Phishing markiert, eine unbekannte Datei und die Wissensfragen zum Schlüsselweg.

#### Scenario: Zehn Verschiebungen
- **WHEN** die Spieler:in zehn falsche Verschiebungen ausprobiert
- **THEN** bietet das Spiel deswegen keine Hilfe an, und der Stilwechsel-Vorschlag erscheint nicht

### Requirement: Grenze in Mission 4 ohne Hinweis
In Raptors Grenz-Moment SHALL der Hilfe-Knopf keinen Lösungshinweis zeigen, sondern auf den Auftrag verweisen: „Hier gibt es nichts zu erraten. Schau in den Auftrag: Was steht unter ‚Nicht erlaubt‘?“

#### Scenario: Hilfe im Grenz-Moment
- **WHEN** die Spieler:in während der Wahl „Was schlagen wir Herrn Okafor vor?“ auf Hilfe klickt
- **THEN** erscheint der Verweis auf den Auftrag mit einem Link zur Mail, ohne Hinweisstufe
