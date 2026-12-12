# Spec Delta

## MODIFIED Requirements

### Requirement: Einträge durch Spielen freischalten
Handbuch-Einträge SHALL durch Story-Ereignisse freigeschaltet werden. Ein neuer Eintrag MUST mit einer kurzen Meldung angekündigt werden und in der Übersicht mit der Markierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight` erscheinen, bis er geöffnet wurde.

#### Scenario: Eintrag nach dem ersten Hack
- **WHEN** die Spieler:in in Mission 1 erfolgreich in das Testkonto einloggt
- **THEN** wird der Eintrag „Passwörter“ freigeschaltet und eine Meldung „Neu im Handbuch“ erscheint

#### Scenario: Neuer Eintrag in der Übersicht
- **WHEN** die Spieler:in nach dem Freischalten das Handbuch öffnet
- **THEN** trägt der Eintrag „Passwörter“ die Markierung „Neu“ und den Hervorhebungsrahmen
- **AND** nach dem Öffnen des Eintrags verschwinden beide
