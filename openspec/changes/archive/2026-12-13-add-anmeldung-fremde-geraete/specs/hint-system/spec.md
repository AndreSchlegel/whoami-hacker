# Spec Delta

## ADDED Requirements

### Requirement: Hinweisstufen für Anmelden und Abmelden
Die Anmelde-Schritte von Mission 2, 3 und 4 SHALL je drei Hinweisstufen haben: die erste verweist auf den Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“, die zweite nennt `verbinde` und den Passwort-Manager, die dritte die vollständige Eingabe mit dem Gerätenamen. Die Abmelde-Schritte SHALL eine Stufe mit `trennen` haben. Im Stil user MUST die letzte Stufe den Befehl als Chip und einen Knopf zum Passwort-Manager anbieten.

#### Scenario: Dritte Stufe im Stil user
- **WHEN** die Spieler:in im Stil user bei der ersten Fernanmeldung die dritte Hinweisstufe öffnet
- **THEN** bietet sie `verbinde ag-pc` als Chip und einen Knopf „Passwort-Manager öffnen“ an

### Requirement: Anmelden ist kein Rätsel mit Fehlversuchen
Rückmeldungen beim Anmelden und Abmelden SHALL NOT als Fehlversuch zählen: kein Zugang, beendete Freigabe, unbekanntes Gerät, getippter Zugang, abgebrochene Anmeldung und Fern-Befehle ohne Anmeldung. Sie MUST NOT den Stilwechsel-Vorschlag auslösen.

#### Scenario: Dreimal getippt
- **WHEN** die Spieler:in in der Zeile „Zugang:“ dreimal etwas eintippt
- **THEN** erscheint kein proaktives Hilfe-Angebot wegen dieser Versuche, und der Stilwechsel-Vorschlag erscheint nicht

### Requirement: Ein Tipp-Ziel beim Warten auf den Zugang
Wartet das Terminal zum ersten Mal in einer Mission auf einen Zugang, SHALL genau ein Tipp auf den Passwort-Manager zeigen. Andere Tipps dieses Schritts MUST auf genau ein anderes Ziel zeigen oder entfallen.

#### Scenario: Tipp beim Warten
- **WHEN** die Spieler:in in Mission 2 `verbinde ag-pc` eingibt
- **THEN** zeigt ein einziger Tipp auf das Symbol des Passwort-Managers, und kein anderes Symbol leuchtet wegen dieses Schritts

### Requirement: Hinweis zur Einrichtung
Die Einrichtung des Passwort-Managers in Mission 1 SHALL eine Hinweisstufe haben, die sagt, dass man den Passwort-Manager öffnet und die Schritte mit „Weiter“ bestätigt. Im Stil user MUST sie einen Knopf „Passwort-Manager öffnen“ anbieten. Es gibt dabei keinen Fehlversuch.

#### Scenario: Hinweis im Stil user
- **WHEN** die Spieler:in im Stil user bei der Einrichtung die Hilfe öffnet
- **THEN** bietet die Hinweisstufe den Knopf „Passwort-Manager öffnen“ an
