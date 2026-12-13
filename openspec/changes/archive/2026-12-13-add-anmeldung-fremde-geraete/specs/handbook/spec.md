# Spec Delta

## ADDED Requirements

### Requirement: Eintrag Passwort-Manager und geteilte Zugänge
Das Handbuch SHALL den Eintrag „Passwort-Manager und geteilte Zugänge“ bei der Einrichtung des Passwort-Managers in Mission 1 freischalten. Er MUST erklären: Ein Passwort-Manager merkt sich starke Passwörter, Zugänge kommen sicher geteilt statt per Mail oder Chat, sie gelten nur für einen Auftrag, und geteilt heißt einfügen, nicht ansehen. Inhalte aus „Passwörter“ MUST verlinkt statt wiederholt werden.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in nach der Einrichtung in Mission 1 den Eintrag öffnet
- **THEN** steht dort, dass man Zugänge im Passwort-Manager teilt, weil Passwörter in Mails und Chats mitgelesen oder weitergeleitet werden können, und er nennt keinen Lösungsmarker aus Mission 1

#### Scenario: Erste Hinweisstufe
- **WHEN** die Spieler:in bei der ersten Fernanmeldung die erste Hinweisstufe abruft
- **THEN** verweist sie auf diesen Eintrag

### Requirement: Passwort-Manager im echten Leben
Der Eintrag SHALL einen Abschnitt „Im echten Leben“ enthalten. Darin steht: einen Passwort-Manager mit einer erwachsenen Person aussuchen und einrichten, ein langes Hauptpasswort nur dafür, Zwei-Faktor einschalten, Passwörter nie per Chat oder Mail schicken. Außerdem: Fremde bekommen nie Fernzugriff auf das eigene Gerät, auch nicht bei angeblichen Support-Anrufen; dann auflegen und eine erwachsene Person holen.

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er den Rat, einen Passwort-Manager gemeinsam mit einer erwachsenen Person einzurichten, und die Warnung vor Fernzugriff für Fremde

#### Scenario: Keine Marken
- **WHEN** der automatische Test den Eintrag prüft
- **THEN** nennt er keinen echten Passwort-Manager und keine echte Firma
