# Spec Delta

## MODIFIED Requirements

### Requirement: Fortschritt auf dem fremden Rechner speichern
Der Spielstand SHALL die aktuelle Sitzung und je Gerät den Stand speichern: Pfad, gestoppte Prozesse, erteilte Zustimmungen und Netzwerkzustand. So geht eine Mission nach dem Neuladen und nach erneuter Anmeldung am selben Punkt weiter. Der Stand eines Geräts MUST auch ohne laufende Sitzung gültig bleiben. Ein Anmelde-Wartezustand MUST NOT gespeichert werden.

#### Scenario: Neuladen nach dem Stoppen
- **WHEN** die Spieler:in nach dem Stoppen des getarnten Prozesses die Seite neu lädt
- **THEN** ist der Prozess weiterhin gestoppt, und die Systemanzeige zeigt eine niedrige Last

#### Scenario: Neuladen nach dem Abmelden
- **WHEN** die Spieler:in sich in Mission 2 abmeldet, die Seite neu lädt und sich wieder am ag-pc anmeldet
- **THEN** sind Pfad, gestoppter Prozess und Zustimmungen dieselben wie vor dem Abmelden

#### Scenario: Neuladen während der Anmeldung
- **WHEN** die Seite neu geladen wird, während das Terminal auf einen Zugang wartet
- **THEN** wartet keine Anmeldung mehr, und die Spieler:in ist auf ihrem Laptop

## ADDED Requirements

### Requirement: Zugänge speichern
Der Spielstand SHALL die geteilten Zugänge mit Status speichern, nur als Kennungen aus den Inhaltsdaten. Er MUST NOT ein Passwort, eine Eingabe aus der Zeile „Zugang:“ oder einen Teil davon enthalten. Ein Spielstand oder Export-Code mit unbekannten oder doppelten Zugängen, zwei aktiven Zugängen für ein Gerät, einer Sitzung ohne aktiven Zugang oder Kennungen wie `__proto__` MUST abgelehnt werden, ohne den bestehenden Stand zu verändern.

#### Scenario: Export nach der Anmeldung
- **WHEN** die Spieler:in nach der Anmeldung am ag-pc einen Export-Code erzeugt
- **THEN** enthält der dekodierte Code die Kennung des Zugangs und seinen Status, aber kein Passwort und keine Maske

#### Scenario: Manipulierter Zugang
- **WHEN** ein Export-Code einen Zugang `__proto__` oder eine Sitzung auf dem ag-pc ohne aktiven Zugang enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Migration auf die Anmeldung
Spielstände und Export-Codes im Format vor diesem Change SHALL migriert werden, ohne Fortschritt, Wahlen, Rang, Hinweise oder den Zustand im Netz der Kiste zu verlieren. Ein Stand mitten in Mission 2, 3 oder 4 MUST angemeldet bleiben und einen aktiven Zugang für sein Gerät erhalten. Ein Stand nach dem Ende einer Mission MUST abgemeldet sein, mit beendetem Zugang. Ein Stand nach der Werkstatt von Mission 1 MUST den Passwort-Manager eingerichtet enthalten.

#### Scenario: Stand mitten in Mission 3
- **WHEN** ein Spielstand vor diesem Change geladen wird, der in Mission 3 nach dem DNS-Fix steht
- **THEN** ist die Spieler:in am kiste-pc angemeldet, der Passwort-Manager zeigt den aktiven Zugang aus Mission 3, und die DNS-Einstellung bleibt repariert

#### Scenario: Stand vom Ende von Mission 3
- **WHEN** ein Spielstand vor diesem Change geladen wird, der auf dem Abschluss-Overlay von Mission 3 steht
- **THEN** ist die Spieler:in auf ihrem Laptop, der Zugang aus Mission 3 ist beendet, und nach dem Annehmen von Mission 4 und der Anmeldung ist die DNS-Einstellung weiterhin repariert

#### Scenario: Stand vor dem Auftrag von Mission 2
- **WHEN** ein Spielstand vor diesem Change geladen wird, der bei der ungelesenen Mail von Mission 2 steht
- **THEN** gibt es noch keinen Zugang, und nach dem Annehmen folgt die erste Fernanmeldung

#### Scenario: Stand nach Mission 1
- **WHEN** ein Spielstand vor diesem Change geladen wird, der nach der Werkstatt von Mission 1 oder später steht
- **THEN** ist der Passwort-Manager eingerichtet, ohne „Neu“-Markierung, und der Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“ ist freigeschaltet

#### Scenario: Stand vor der Werkstatt
- **WHEN** ein Spielstand vor diesem Change geladen wird, der in Mission 1 vor dem Abschluss der Werkstatt steht
- **THEN** gibt es noch keinen Passwort-Manager, und die Einrichtung folgt nach der Werkstatt
