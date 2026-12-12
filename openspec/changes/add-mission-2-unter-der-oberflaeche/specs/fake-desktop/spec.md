# Spec Delta

## ADDED Requirements

### Requirement: Dateien-App
Der Desktop SHALL eine Dateien-App anbieten, die den Dateibaum des verbundenen Rechners mit Ordner- und Dateisymbolen zeigt. Jede Aktion in der App (Ordner öffnen, Datei öffnen, eine Ebene hoch) MUST den gleichwertigen Terminal-Befehl sichtbar anzeigen. Versteckte Einträge MUST verborgen bleiben, bis die Spieler:in `ls -a` benutzt hat; danach gibt es einen Schalter „Versteckte anzeigen“.

#### Scenario: Ordner per Klick öffnen
- **WHEN** die Spieler:in in der Dateien-App den Ordner `Dokumente` öffnet
- **THEN** zeigt die App dessen Inhalt und darunter den gleichwertigen Befehl `cd Dokumente`

#### Scenario: Versteckte anzeigen
- **WHEN** die Spieler:in im Terminal `ls -a` benutzt hat
- **THEN** bietet die Dateien-App den Schalter „Versteckte anzeigen“ mit dem Hinweis, dass echte Dateimanager das auch können

#### Scenario: Private Ordner
- **WHEN** die Spieler:in in der Dateien-App einen privaten Ordner ohne Zustimmung öffnen will
- **THEN** zeigt die App dieselbe Erklärung wie das Terminal und öffnet nichts

### Requirement: Systemanzeige des verbundenen Rechners
Solange eine Verbindung zu einem Rechner besteht, SHALL der Desktop dessen CPU-Last und Lüfterstatus anzeigen, mit Zahl und Text zusätzlich zur Farbe. Animationen dieser Anzeige MUST mit dem Effekte-Schalter abschaltbar sein.

#### Scenario: Hohe Last
- **WHEN** der getarnte Prozess auf dem ag-pc läuft
- **THEN** zeigt die Anzeige eine CPU-Last über 80 % und „Lüfter: laut“

#### Scenario: Effekte aus
- **WHEN** Effekte abgeschaltet sind
- **THEN** zeigt die Anzeige dieselben Werte ohne Bewegung

### Requirement: Mehrere NEON-Mitglieder im Chat
Der NEON-Chat SHALL Nachrichten mehrerer NEON-Mitglieder in einem Gesprächsverlauf zeigen. Jede Nachricht MUST den Namen der Absender:in als Text tragen, nicht nur Farbe oder Bild. Für alle Mitglieder gilt: keine Altersangabe.

#### Scenario: Raptor schreibt
- **WHEN** Raptor in Mission 2 eine Nachricht schickt
- **THEN** erscheint sie im NEON-Chat mit dem Namen „Raptor“ über dem Text

### Requirement: Weitere Teammitglieder ohne Grooming-Muster
Ein neues NEON-Mitglied SHALL von Nyx im gemeinsamen Chat vorgestellt werden und auf der NEON-Teamseite stehen, damit die Spieler:in es wie Nyx im Prolog überprüfen kann. Es MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Raptor wird vorgestellt
- **WHEN** Raptor in Mission 2 zum ersten Mal erscheint
- **THEN** hat Nyx Raptor zuvor im NEON-Chat vorgestellt, und die Teamseite im Browser listet Raptor mit Prüfcode

#### Scenario: Kein eigener Kanal
- **WHEN** Raptor schreibt
- **THEN** erscheint die Nachricht nur im gemeinsamen NEON-Chat, und es entsteht keine eigene Unterhaltung mit Raptor
