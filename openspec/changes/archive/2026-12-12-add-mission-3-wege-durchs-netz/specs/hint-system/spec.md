# Spec Delta

## ADDED Requirements

### Requirement: Hinweisstufen für Kartenrätsel
Bei Rätseln, die in der Netzwerkkarte gelöst werden, SHALL die zweite Hinweisstufe die nötigen Befehle bzw. Aktionen nennen, ohne das Ziel zu verraten. Die dritte nennt das Ziel mit Erklärung. Im Stil user MUST die dritte Stufe den passenden Befehl als anklickbaren Vorschlag und einen Knopf anbieten, der das Gerät in der Karte zeigt.

#### Scenario: Lösung im Stil user
- **WHEN** die Spieler:in im Stil user beim Port-Rätsel die dritte Hinweisstufe abruft
- **THEN** erklärt Nyx, warum Port 23 der Kamera auffällig ist, `scan 10.0.0.66` steht als anklickbarer Vorschlag bereit, und ein Knopf öffnet die Kamera in der Netzwerkkarte

### Requirement: Fehlgriffe in der Karte zählen wie Wissensfragen
Das Markieren eines Geräts, das nicht auffällig ist, und das Eintragen eines nicht antwortenden DNS-Servers SHALL als Fehlversuch für das Hilfe-Angebot zählen und eine erklärende Rückmeldung bekommen. Gesperrte Aktionen (Gäste, Router-Einstellungen außerhalb des Scopes, Übungs-Hinweis bei echten Adressen) MUST NOT als Fehlversuch zählen.

#### Scenario: Gast anpingen
- **WHEN** die Spieler:in im Stil admin dreimal ein Gäste-Gerät anpingen will
- **THEN** erscheint kein proaktives Hilfe-Angebot wegen dieser Versuche
