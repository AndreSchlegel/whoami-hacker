# Spec Delta

## ADDED Requirements

### Requirement: App Kryptolabor
Der Desktop SHALL die App „Kryptolabor“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ und dem Hervorhebungsrahmen markiert sein. Verhalten und Bedienung legt die Capability `crypto-lab` fest.

#### Scenario: Freischaltung in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt
- **THEN** erscheint das Symbol „Kryptolabor“ auf dem Desktop mit der Markierung „Neu“

### Requirement: Viertes NEON-Mitglied
Für Kiwi, das in Mission 4 dazukommt, SHALL dasselbe gelten wie für Raptor und Pixel: Vorstellung durch Nyx im gemeinsamen Chat, Eintrag mit Prüfcode auf der Teamseite, Name als Text über jeder Nachricht, keine Altersangabe. Kiwi MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Kiwi schreibt
- **WHEN** Kiwi in Mission 4 eine Nachricht schickt
- **THEN** erscheint sie im gemeinsamen NEON-Chat mit dem Namen „Kiwi“ über dem Text, und es entsteht keine eigene Unterhaltung mit Kiwi

#### Scenario: Kiwi prüfen
- **WHEN** die Spieler:in nach der Vorstellung die Teamseite im Browser öffnet
- **THEN** steht Kiwi dort mit Prüfcode und Rolle „Verschlüsselung“, ohne Altersangabe

### Requirement: Dateien-App zeigt nur Freigegebenes
Die Dateien-App SHALL Ordner und Dateien, die die Story noch nicht freigegeben hat, genauso wenig zeigen wie das Terminal. Sobald die Story sie freigibt, MUST sie ohne Neuladen erscheinen.

#### Scenario: Übergabe erscheint
- **WHEN** die Spieler:in in Mission 4 den Auftrag annimmt, während die Dateien-App offen ist
- **THEN** erscheint der Ordner „Uebergabe“ in der Dateien-App
