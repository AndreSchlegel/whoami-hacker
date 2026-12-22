# Spec Delta

## MODIFIED Requirements

### Requirement: Kein Speichern beim Nachschlagen
Öffnen, Lesen und Schließen des Lexikons über Verweise, Knöpfe oder das Terminal SHALL nichts im Spielstand oder im Export-Code speichern, außer dass im Terminal ein Lexikon-Befehl benutzt wurde. Suchwort und Ziel von `lexikon` und `man` MUST NOT gespeichert werden, auch nicht aus älteren Ständen, aus `help <wort>` mit unbekanntem Wort oder aus vertippten Eingaben wie `"lexikon" mobbing`. Die Spielstand-Version MUST unverändert bleiben.

#### Scenario: Export nach dem Nachschlagen
- **WHEN** die Spieler:in drei Verweise öffnet, das Lexikon schließt und danach den Export-Code erzeugt
- **THEN** ist der Export-Code identisch mit dem vor dem Nachschlagen

#### Scenario: Suchwort im Terminal
- **WHEN** die Spieler:in `lexikon mobbing` eingibt und die Seite neu lädt
- **THEN** steht das Wort weder im lokalen Speicher noch im Terminal noch in der Befehlsliste, die Pfeil hoch durchgeht
