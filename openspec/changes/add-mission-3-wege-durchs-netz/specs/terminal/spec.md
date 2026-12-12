# Spec Delta

## ADDED Requirements

### Requirement: Freischaltung der Netzwerk-Befehle
Mission 3 SHALL die Netzwerk-Befehle gestaffelt und in allen Stilen gleich freischalten: `ipconfig` und `ping` mit dem Auftrag, `router` und `scan` im Geräte-Beat, `nslookup` im DNS-Beat und `traceroute` im Bericht-Beat. Vorher MUST jeder dieser Befehle die freundliche Meldung „brauchst du gerade noch nicht“ ohne Fehlversuch erhalten.

#### Scenario: scan vor dem Geräte-Beat
- **WHEN** die Spieler:in in Mission 3 im Orientierungs-Beat `scan 10.0.0.66` eingibt
- **THEN** erhält sie die freundliche Meldung, dass sie `scan` noch nicht braucht, und es wird nichts gescannt

#### Scenario: help nach dem Auftrag
- **WHEN** die Spieler:in nach dem Annehmen des Auftrags `help` eingibt
- **THEN** stehen `ipconfig` und `ping` in der Liste, `scan` und `nslookup` noch nicht

### Requirement: Eigene Adresse anzeigen
`ipconfig` SHALL die Adresse des verbundenen Rechners, das Netz, den Router („Gateway“) und den eingetragenen DNS-Server zeigen. Die Eingaben `ip` und `ifconfig` MUST dasselbe tun. `help ipconfig` MUST erwähnen, dass der Befehl je nach System anders heißt.

#### Scenario: ipconfig auf dem kiste-pc
- **WHEN** die Spieler:in in Mission 3 `ipconfig` eingibt
- **THEN** zeigt das Terminal die Adresse 10.0.0.23, das Gateway 10.0.0.1 und den DNS-Server

#### Scenario: Alias
- **WHEN** die Spieler:in `ifconfig` eingibt
- **THEN** zeigt das Terminal dieselbe Ausgabe wie bei `ipconfig`

### Requirement: Erreichbarkeit prüfen
`ping <adresse oder name>` SHALL drei feste Antwortzeilen und eine Zusammenfassung zeigen, wenn das Ziel antwortet, und „keine Antwort“ mit „3 von 3 verloren“, wenn es nicht antwortet. Ergebnisse MUST ohne Zufall entstehen.

#### Scenario: Router anpingen
- **WHEN** die Spieler:in `ping 10.0.0.1` eingibt
- **THEN** zeigt das Terminal drei Antworten von kiste-router und „3 von 3 Antworten“

#### Scenario: Toter Server
- **WHEN** die Spieler:in `ping 10.0.0.53` eingibt
- **THEN** zeigt das Terminal „keine Antwort“ und „3 von 3 verloren“

### Requirement: Router ansehen
`router` SHALL die Einstellungen des Routers zeigen: Netz, eingetragenen DNS-Server und die WLAN-Namen in der Nähe. `router geraete` SHALL alle verbundenen Geräte mit Name, Adresse und dem Vermerk „Gast“ auflisten. Beide Ausgaben MUST höchstens 20 Zeilen haben.

#### Scenario: Geräteliste
- **WHEN** die Spieler:in `router geraete` eingibt
- **THEN** listet das Terminal die Geräte des Treffs und die Gäste-Geräte mit dem Vermerk „Gast“ auf

### Requirement: Router-Einstellungen nur im Scope
`router dns <adresse>` SHALL den DNS-Server des Routers nur dann ändern, wenn der angegebene Server antwortet. Sonst MUST die Einstellung bleiben, und das Terminal MUST raten, den Server erst mit `nslookup` zu testen. Alle anderen Unterbefehle von `router` MUST mit dem Hinweis abgelehnt werden, dass nur die DNS-Einstellung im Auftrag steht. Das zählt nicht als Fehlversuch.

#### Scenario: Anderer Unterbefehl
- **WHEN** die Spieler:in `router neustart` eingibt
- **THEN** antwortet das Terminal sinngemäß „Steht nicht im Auftrag. Erlaubt ist nur die DNS-Einstellung.“, und nichts ändert sich

### Requirement: Simulierter Scan
`scan <adresse oder name>` SHALL die offenen Ports eines Geräts im Auftrag mit Nummer, Dienst und einer kurzen Bedeutung zeigen. Wie ausführlich die Bedeutung ist, hängt vom Stil ab. Geräte von Gästen und Stationen im Internet MUST NOT gescannt werden. Stattdessen erklärt das Terminal den Scope, ohne Fehlversuch. Der Scan MUST ausschließlich Inhaltsdaten des Spiels lesen und hat keine Optionen.

#### Scenario: Kamera scannen
- **WHEN** die Spieler:in `scan 10.0.0.66` eingibt
- **THEN** zeigt das Terminal Port 80 und Port 23 von cam-werkstatt mit ihrer Bedeutung

#### Scenario: Station im Internet scannen
- **WHEN** die Spieler:in `scan 192.0.2.53` eingibt
- **THEN** antwortet das Terminal, dass dieses Gerät nicht der Kiste gehört und nicht im Auftrag steht

### Requirement: Namen auflösen
`nslookup <name> [server]` SHALL den Namen über den eingetragenen oder den angegebenen DNS-Server auflösen. Es MUST zeigen, welcher Server gefragt wurde und ob er antwortet. Ein nicht antwortender Server MUST als Zeitüberschreitung erscheinen.

#### Scenario: Anderen Server fragen
- **WHEN** die Spieler:in `nslookup kiste.example 192.0.2.53` eingibt
- **THEN** zeigt das Terminal, dass 192.0.2.53 geantwortet hat und `kiste.example` die Adresse 198.51.100.20 hat

### Requirement: Weg eines Pakets
`traceroute <adresse oder name>` SHALL die Stationen auf dem Weg zum Ziel nummeriert mit Name, Adresse und fester Laufzeit zeigen. Kann ein Name nicht aufgelöst werden, MUST das Terminal das sagen und auf `nslookup` verweisen.

#### Scenario: Weg zur Webseite
- **WHEN** die Spieler:in nach dem DNS-Fix `traceroute kiste.example` eingibt
- **THEN** zeigt das Terminal vier Stationen von kiste-router bis kiste.example

### Requirement: Keine echten Ziele
Netzwerk-Befehle SHALL ausschließlich gegen die Inhaltsdaten des Spiels laufen und MUST NOT eine Netzwerkanfrage stellen. Eine Adresse außerhalb des Übungsnetzes oder ein Name mit Punkt, der nicht auf `.example` oder `.test` endet, MUST mit dem Hinweis beantwortet werden, dass das Terminal eine Übung ist und echte Adressen unberührt bleiben. Das zählt nicht als Fehlversuch.

#### Scenario: Echte Adresse
- **WHEN** die Spieler:in `ping 8.8.8.8` eingibt
- **THEN** antwortet das Terminal, dass es eine Übung ist und nur die Geräte der Kiste und das Übungs-Internet erreicht, und es entsteht keine Netzwerkanfrage

#### Scenario: Echter Name
- **WHEN** die Spieler:in `nslookup example.com` eingibt
- **THEN** erhält sie denselben Übungs-Hinweis, und es entsteht keine Netzwerkanfrage

### Requirement: Unbekannte Ziele im Übungsnetz
Namen ohne Punkt SHALL als lokale Gerätenamen im verbundenen Netz gelten. Eine unbekannte Adresse im Übungsnetz, ein unbekannter lokaler Name oder ein unbekannter Übungsname MUST als Fehlversuch zählen und einen Vorschlag erhalten: den ähnlichsten bekannten Namen oder den Verweis auf `router geraete`.

#### Scenario: Tippfehler im Gerätenamen
- **WHEN** die Spieler:in `ping drucker-bueor` eingibt
- **THEN** antwortet das Terminal sinngemäß „Diesen Namen gibt es hier nicht. Meintest du `drucker-buero`?“

### Requirement: Robuste Eingaben
Das Terminal SHALL Adressen nur in der Form vier Zahlen von 0 bis 255 und Namen nur aus Buchstaben, Ziffern, Bindestrichen und Punkten (höchstens 63 Zeichen) annehmen. Andere Eingaben MUST mit einem Beispiel beantwortet werden. Eingaben, die wie Eigenschaften von Objekten heißen (z. B. `__proto__`, `constructor`, `toString`), MUST wie jede unbekannte Eingabe behandelt werden. Sie dürfen weder abstürzen noch Inhalte außerhalb der Spieldaten zeigen.

#### Scenario: Prototyp-Name
- **WHEN** die Spieler:in `ping __proto__`, `scan constructor` oder `router dns __proto__` eingibt
- **THEN** antwortet das Terminal mit einer verständlichen Meldung, das Spiel läuft weiter, und der Spielstand bleibt gültig

#### Scenario: Ungültige Adresse
- **WHEN** die Spieler:in `ping 10.0.0.300` eingibt
- **THEN** antwortet das Terminal, dass das keine Adresse ist, und nennt `ping 10.0.0.1` als Beispiel

### Requirement: Echte Werkzeuge gibt es nicht
Das Terminal SHALL Namen echter Netzwerk- und Angriffswerkzeuge (z. B. `nmap`, `nc`, `netcat`, `telnet`, `ssh`, `hydra`, `wireshark`) erkennen und erklären, dass es sie im Spiel nicht gibt und dass gescannt wird nur mit `scan` und mit Erlaubnis. Das MUST NOT als Fehlversuch zählen und MUST NOT „Meintest du …?“ anzeigen.

#### Scenario: nmap
- **WHEN** die Spieler:in `nmap 10.0.0.66` eingibt
- **THEN** antwortet das Terminal sinngemäß „Echte Werkzeuge gibt es hier nicht. Im Spiel scannst du mit `scan`, und nur mit Erlaubnis.“
