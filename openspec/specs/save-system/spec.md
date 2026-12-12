# save-system Specification

## Purpose

Bewahrt den Spielfortschritt ausschließlich lokal im Browser auf und ermöglicht über einen Code den Umzug auf ein anderes Gerät, ohne dass Daten von Kindern einen Server erreichen.

## Requirements

### Requirement: Automatisch lokal speichern
Das Spiel SHALL den Spielstand nach jedem abgeschlossenen Story-Schritt automatisch im lokalen Speicher des Browsers sichern.

#### Scenario: Weiterspielen nach Neuladen
- **WHEN** eine Spieler:in die Seite mitten in Mission 1 schließt und später wieder öffnet
- **THEN** bietet das Startmenü „Weiterspielen“ an
- **AND** das Spiel setzt am zuletzt abgeschlossenen Story-Schritt mit allen gesammelten Hinweisen fort

### Requirement: Keine Datenübertragung
Das Spiel MUST NOT Spielstände, Eingaben oder Nutzungsdaten an einen Server übertragen und MUST NOT Ressourcen von Drittanbietern zur Laufzeit laden.

#### Scenario: Spielen ohne Netzwerkanfragen
- **WHEN** das Spiel vollständig geladen ist und eine Spieler:in Prolog und Mission 1 durchspielt
- **THEN** stellt das Spiel keine Netzwerkanfragen außer an den eigenen Ursprung für statische Dateien

### Requirement: Export-Code
Das Spiel SHALL den Spielstand als kopierbaren Export-Code anbieten. Es MUST am Ende jeder Mission aktiv darauf hinweisen, und zwar im Abschluss-Overlay der Mission, und den Code jederzeit in den Einstellungen verfügbar machen.

#### Scenario: Hinweis am Missionsende
- **WHEN** eine Spieler:in eine Mission abschließt
- **THEN** zeigt das Abschluss-Overlay den Export-Code mit dem Hinweis, ihn aufzubewahren, falls der Browser-Speicher gelöscht wird

### Requirement: Import-Code
Das Spiel SHALL einen Spielstand aus einem Export-Code wiederherstellen. Ungültige oder beschädigte Codes MUST mit einer verständlichen Meldung abgelehnt werden, ohne den aktuellen Spielstand zu verändern.

#### Scenario: Gültiger Code
- **WHEN** eine Spieler:in im Startmenü einen gültigen Export-Code einfügt
- **THEN** wird der Spielstand inklusive Spielstil und Einstellungen wiederhergestellt

#### Scenario: Ungültiger Code
- **WHEN** eine Spieler:in einen veränderten oder unvollständigen Code einfügt
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte
- **AND** der bestehende Spielstand bleibt unverändert

### Requirement: Spielstand zurücksetzen
Das Spiel SHALL das Löschen des lokalen Spielstands nach einer Bestätigung ermöglichen.

#### Scenario: Neu anfangen
- **WHEN** eine Spieler:in „Spielstand löschen“ wählt und bestätigt
- **THEN** sind alle lokal gespeicherten Spieldaten entfernt und das Startmenü bietet nur „Neues Spiel“ und „Code laden“ an

### Requirement: Migration beim Straffen des Missionsendes
Das Spiel SHALL Spielstände, die in entfallenen Beats oder Overlays des alten Missionsendes stehen, beim Laden und Importieren auf den Abschluss abbilden, ohne den Stand abzulehnen. Ältere Versionen MUST über die Migrationskette ebenfalls dorthin gelangen.

#### Scenario: Stand im alten Export-Overlay
- **WHEN** ein Stand der Version 4 mit offenem Export-Overlay geladen wird
- **THEN** zeigt das Spiel das Abschluss-Overlay, und Schließen führt in den Endzustand

#### Scenario: Stand im alten Ende mit offenem Overlay
- **WHEN** ein Stand der Version 4 im Beat `ende` mit offenem Ende-Overlay geladen wird
- **THEN** zeigt das Spiel das Abschluss-Overlay einmal (mit Export-Code), und Schließen führt in den Endzustand

#### Scenario: Stand im alten Ende ohne Overlay
- **WHEN** ein Stand der Version 4 im Beat `ende` ohne offenes Overlay geladen wird
- **THEN** wird er ohne Overlay im letzten Beat von Mission 1 geladen

### Requirement: Notebook-Einstellungen speichern
Rahmen-Schalter und gewählter Hintergrund SHALL wie die übrigen Einstellungen lokal gespeichert und im Export-Code enthalten sein. Spielstände und Export-Codes älterer Formate MUST beim Laden mit den Standardwerten (Rahmen an, Hintergrund „Raster“) ergänzt werden. Ein unbekannter Hintergrund-Wert MUST den Code als ungültig ablehnen.

#### Scenario: Alter Spielstand
- **WHEN** eine Spieler:in einen Spielstand im Format vor diesem Change lädt
- **THEN** läuft das Spiel mit Rahmen und Hintergrund „Raster“ weiter, und Fortschritt und übrige Einstellungen bleiben erhalten

#### Scenario: Export und Import
- **WHEN** eine Spieler:in mit Hintergrund „Netz“ und ohne Rahmen einen Export-Code erzeugt und auf einem anderen Gerät lädt
- **THEN** zeigt der Desktop dort das Netz ohne Rahmen

#### Scenario: Manipulierter Wert
- **WHEN** ein Export-Code einen unbekannten Hintergrund-Namen enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Weiterspielen in neuen Missionen
Ein Spielstand, der am Ende einer Mission steht, SHALL nach einem Update des Spiels in der neu hinzugekommenen Mission weiterlaufen. Spielstände und Export-Codes älterer Formate MUST beim Laden migriert werden, ohne Fortschritt, Hinweise, Rang oder Entscheidungen zu verlieren.

#### Scenario: Stand vom Ende von Mission 1
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 1 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zum Beginn von Mission 2

#### Scenario: Alter Export-Code
- **WHEN** eine Spieler:in einen Export-Code im Format vor Mission 2 einfügt
- **THEN** wird er gelesen, und die Bericht-Wahl aus Mission 1 bleibt erhalten

### Requirement: Fortschritt auf dem fremden Rechner speichern
Der Spielstand SHALL Verbindung, aktuellen Pfad, gestoppte Prozesse und erteilte Zustimmungen speichern, damit Mission 2 nach dem Neuladen am selben Punkt weitergeht.

#### Scenario: Neuladen nach dem Stoppen
- **WHEN** die Spieler:in nach dem Stoppen des getarnten Prozesses die Seite neu lädt
- **THEN** ist der Prozess weiterhin gestoppt, und die Systemanzeige zeigt eine niedrige Last

### Requirement: Netzwerkzustand speichern
Der Spielstand SHALL den Zustand im Netz des verbundenen Rechners speichern: entdeckte, gescannte und markierte Geräte sowie den eingetragenen DNS-Server. Er MUST nur Kennungen aus den Inhaltsdaten enthalten, keine Eingaben. Ein Spielstand oder Export-Code mit unbekannten Kennungen MUST mit einer verständlichen Meldung abgelehnt werden, ohne den bestehenden Spielstand zu verändern.

#### Scenario: Neuladen nach dem DNS-Fix
- **WHEN** die Spieler:in nach `router dns 192.0.2.53` die Seite neu lädt
- **THEN** bleibt die Verbindung ins Internet hergestellt, die Karte zeigt dieselben Geräte, und `kiste.example` ist im Browser erreichbar

#### Scenario: Manipulierter Netzwerkzustand
- **WHEN** ein Export-Code im Netzwerkzustand eine Kennung wie `__proto__` oder ein unbekanntes Gerät enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Weiterspielen vom Ende von Mission 2
Ein Spielstand, der am Ende von Mission 2 steht, SHALL nach dem Update in Mission 3 weiterlaufen. Spielstände und Export-Codes im Format vor Mission 3 MUST migriert werden. Dabei MUST die Ethik-Wahlen aus Mission 1 und 2, Rang, Hinweise und Handbuch erhalten bleiben.

#### Scenario: Stand vom Ende von Mission 2
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 2 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zur ungelesenen Mail von Mission 3

#### Scenario: Grenz-Wahl bleibt erhalten
- **WHEN** eine Spieler:in einen Export-Code vom Ende von Mission 2 mit der Wahl „Frau Demir fragen“ lädt und Mission 3 beginnt
- **THEN** erinnert Nyx an diese Wahl

### Requirement: Krypto-Zustand speichern
Der Spielstand SHALL speichern, welche Dateien per Prüfsumme bestätigt und welche entschlüsselt sind und welche Mails als Phishing markiert wurden. Er MUST nur Kennungen aus den Inhaltsdaten enthalten, keine Eingaben und keinen Schlüssel. Ein Spielstand oder Export-Code mit unbekannten Kennungen MUST abgelehnt werden, ohne den bestehenden Stand zu verändern.

#### Scenario: Neuladen nach dem Markieren
- **WHEN** die Spieler:in zwei Phishing-Mails markiert hat und die Seite neu lädt
- **THEN** sind beide weiterhin markiert, und das Postfach-Rätsel steht am selben Punkt

#### Scenario: Manipulierter Krypto-Zustand
- **WHEN** ein Export-Code im Krypto-Zustand eine Kennung wie `__proto__` oder eine unbekannte Mail enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Kein Schlüssel im Export-Code
Der Export-Code SHALL weder den Schlüssel aus Mission 4 noch Eingaben im Kryptolabor enthalten. Die Schlüssel-Karte auf der Pinnwand MUST nur als Kennung gespeichert werden.

#### Scenario: Export nach dem Entschlüsseln
- **WHEN** die Spieler:in nach dem Entschlüsseln einen Export-Code erzeugt
- **THEN** enthält der dekodierte Code den Schlüssel nicht im Klartext

### Requirement: Weiterspielen vom Ende von Mission 3
Ein Spielstand, der am Ende von Mission 3 steht, SHALL nach dem Update in Mission 4 weiterlaufen. Spielstände und Export-Codes im Format vor Mission 4 MUST migriert werden. Dabei MUST die Ethik-Wahlen aus Mission 1 bis 3, Rang, Hinweise, Handbuch und der Zustand im Netz der Kiste erhalten bleiben.

#### Scenario: Stand vom Ende von Mission 3
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 3 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zur ungelesenen Mail von Mission 4

#### Scenario: Grenz-Wahl bleibt erhalten
- **WHEN** eine Spieler:in einen Export-Code vom Ende von Mission 3 mit der Wahl „Aushang vorschlagen“ lädt und Mission 4 beginnt
- **THEN** erinnert Nyx an diese Wahl
