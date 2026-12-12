# Spec Delta

## ADDED Requirements

### Requirement: App Netzwerkkarte
Der Desktop SHALL die App „Netzwerkkarte“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ und dem Hervorhebungsrahmen markiert sein. Verhalten und Bedienung der App legt die Capability `network-map` fest.

#### Scenario: Freischaltung in Mission 3
- **WHEN** die Spieler:in den Auftrag von Mission 3 annimmt
- **THEN** erscheint das Symbol „Netzwerkkarte“ auf dem Desktop mit der Markierung „Neu“

### Requirement: Drittes NEON-Mitglied
Für Pixel, das in Mission 3 dazukommt, SHALL dasselbe gelten wie für Raptor: Vorstellung durch Nyx im gemeinsamen Chat, Eintrag mit Prüfcode auf der Teamseite, Name als Text über jeder Nachricht, keine Altersangabe. Pixel MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Pixel schreibt
- **WHEN** Pixel in Mission 3 eine Nachricht schickt
- **THEN** erscheint sie im gemeinsamen NEON-Chat mit dem Namen „Pixel“ über dem Text, und es entsteht keine eigene Unterhaltung mit Pixel

#### Scenario: Pixel prüfen
- **WHEN** die Spieler:in nach der Vorstellung die Teamseite im Browser öffnet
- **THEN** steht Pixel dort mit Prüfcode und Rolle „Netzwerke“, ohne Altersangabe

### Requirement: Webseite der Kiste im Browser
Der Browser SHALL die Adresse `kiste.example` kennen. Solange die DNS-Einstellung des Treffs nicht behoben ist, MUST er sinngemäß „Name unbekannt“ zeigen, mit demselben Text wie das Terminal. Danach zeigt er die Seite des Jugendtreffs. Die Seite MUST aus den Inhaltsdateien kommen und lädt nichts nach.

#### Scenario: Vor und nach dem Fix
- **WHEN** die Spieler:in `kiste.example` im Browser vor und nach `router dns 192.0.2.53` aufruft
- **THEN** zeigt der Browser zuerst „Name unbekannt“ und danach die Seite „Willkommen in der Kiste“
