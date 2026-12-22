# Spec Delta

## ADDED Requirements

### Requirement: Auftragsmappe nach dem letzten Rang
Die Rangübersicht SHALL einen Abschnitt „Auftragsmappe“ mit einem Blatt je abgeschlossenem Auftrag ab Mission 5 zeigen, in Story-Reihenfolge, mit Titel und einem Satz. Ohne Blatt und ohne bereitliegenden Auftrag MUST der Abschnitt fehlen.

#### Scenario: Erstes Blatt
- **WHEN** die Spieler:in Mission 5 abgeschlossen hat und die Rangübersicht öffnet
- **THEN** steht unter den Rängen die Auftragsmappe mit genau einem Blatt

#### Scenario: Vor dem ersten Blatt
- **WHEN** die Spieler:in mit Rang Flare die Rangübersicht öffnet
- **THEN** gibt es keinen Abschnitt „Auftragsmappe“

### Requirement: Mappe ohne Druck
Die Auftragsmappe MUST NOT Prozentwerte, Zähler, Fortschrittsbalken, leere oder gesperrte Plätze oder Wörter wie „fehlt“, „übersprungen“ oder „nicht geschafft“ zeigen. Sie SHALL nichts über Aufträge sagen, die nicht darin liegen. Das Blatt einer heiklen Mission MUST nur einen allgemeinen Satz zeigen, Lesetext und Schutzkarte erst nach „Noch einmal lesen“.

#### Scenario: Nach einem Direkteinstieg
- **WHEN** die Spieler:in Mission 6 direkt gestartet und abgeschlossen hat
- **THEN** liegt nur das Blatt von Mission 6 in der Mappe, ohne Hinweis auf Mission 5

### Requirement: Auftrag aus der Mappe öffnen
Liegt ein Auftrag mit Vorwarnung bereit, SHALL die Mappe ihn mit dem Knopf „Auftrag ansehen“ zeigen. Der Knopf MUST per Tastatur erreichbar sein und nur die Vorwarnung öffnen, nie direkt den Inhalt.

#### Scenario: Bereitliegender Auftrag
- **WHEN** die Spieler:in in der Mappe „Auftrag ansehen“ wählt
- **THEN** erscheint die Vorwarnung nach `sensitive-missions`, und die Mission hat noch nicht begonnen
