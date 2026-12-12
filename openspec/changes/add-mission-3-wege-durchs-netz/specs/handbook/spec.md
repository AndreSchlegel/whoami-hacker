# Spec Delta

## ADDED Requirements

### Requirement: Einträge zu Mission 3
Mission 3 SHALL die Einträge „IP-Adressen und Router“, „Ports“, „DNS“ und „Scannen nur mit Erlaubnis“ freischalten. „Ports“ MUST vor dem Port-Rätsel freigeschaltet sein und für die Ports 22, 23, 53, 80, 443, 445 und 631 sagen, wofür die Tür da ist. Dabei MUST er Port 23 als alten, unverschlüsselten Fernzugang kennzeichnen, der aus sein sollte. Die erste Hinweisstufe des Port-Rätsels MUST auf diesen Eintrag verweisen.

#### Scenario: Port-Rätsel
- **WHEN** das Port-Rätsel in Mission 3 beginnt
- **THEN** ist der Eintrag „Ports“ freigeschaltet und unterscheidet Port 22 (verschlüsselt) und Port 23 (unverschlüsselt)
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Scannen nur mit Erlaubnis
Der Eintrag „Scannen nur mit Erlaubnis“ SHALL spätestens zusammen mit `scan` freigeschaltet werden. Er MUST in kindgerechter Sprache § 202a StGB (unbefugter Zugang) und § 202c StGB (Vorbereiten, Werkzeuge beschaffen oder weitergeben) nennen. Er MUST sagen, dass echte Scan-Werkzeuge nur in eigenen Übungsumgebungen und mit Erlaubnis benutzt werden und dass `scan` im Spiel simuliert ist.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in nach der Freischaltung von `scan` das Handbuch öffnet
- **THEN** steht dort „Scannen nur mit Erlaubnis“ mit § 202a und § 202c und dem Satz, dass `scan` nur im Spiel wirkt

### Requirement: Scannen im echten Leben
Der Eintrag „Scannen nur mit Erlaubnis“ SHALL einen Abschnitt „Im echten Leben“ enthalten, der rät, keine Scan-Apps zu installieren, fremde Netze nie zu scannen und bei Fragen eine erwachsene Person einzubeziehen.

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, keine Scan-Apps zu installieren
