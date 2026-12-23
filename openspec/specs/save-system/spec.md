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

### Requirement: Zeigen, wo es weitergeht
Unter „Weiterspielen“ SHALL das Startmenü den Hackernamen und den Titel der laufenden Mission nennen. Bei Missionen mit Vorwarnung und an ihrem Tor MUST dort nur der Hackername stehen, ohne Titel und Signet.

#### Scenario: Geteilter Rechner
- **WHEN** Nova-Fuchs in Mission 3 pausiert und das Startmenü öffnet
- **THEN** steht unter „Weiterspielen“ „Nova-Fuchs · Mission 3: Wege durchs Netz“

#### Scenario: Mission mit Vorwarnung
- **WHEN** der Spielstand in Mission 7 oder an ihrem Tor steht
- **THEN** steht unter „Weiterspielen“ nur „Nova-Fuchs“

### Requirement: Keine Datenübertragung
Das Spiel MUST NOT Spielstände, Eingaben oder Nutzungsdaten an einen Server übertragen und MUST NOT Ressourcen von Drittanbietern zur Laufzeit laden.

#### Scenario: Spielen ohne Netzwerkanfragen
- **WHEN** das Spiel vollständig geladen ist und eine Spieler:in Prolog und Mission 1 durchspielt
- **THEN** stellt das Spiel keine Netzwerkanfragen außer an den eigenen Ursprung für statische Dateien

### Requirement: Export-Code
Das Spiel SHALL den Spielstand als kopierbaren Export-Code anbieten. Es MUST am Ende jeder Mission aktiv darauf hinweisen, und zwar im Abschluss-Overlay der Mission, und den Code jederzeit in den Einstellungen verfügbar machen.

#### Scenario: Hinweis am Missionsende
- **WHEN** eine Spieler:in eine Mission abschließt
- **THEN** bietet das Abschluss-Overlay unter „Spielstand sichern“ den Export-Code mit dem Hinweis an, ihn aufzubewahren, falls der Browser-Speicher gelöscht wird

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
Der Spielstand SHALL die aktuelle Sitzung und je Gerät den Stand speichern: Pfad, gestoppte Prozesse, erteilte Zustimmungen und Netzwerkzustand. So geht eine Mission nach dem Neuladen und nach erneuter Anmeldung am selben Punkt weiter. Der Stand eines Geräts MUST auch ohne laufende Sitzung gültig bleiben. Ein Anmelde-Wartezustand MUST NOT gespeichert werden.

#### Scenario: Neuladen nach dem Stoppen
- **WHEN** die Spieler:in nach dem Stoppen des getarnten Prozesses die Seite neu lädt
- **THEN** ist der Prozess weiterhin gestoppt, und die Systemanzeige zeigt eine niedrige Last

#### Scenario: Neuladen nach dem Abmelden
- **WHEN** die Spieler:in sich in Mission 2 abmeldet, die Seite neu lädt und sich wieder am ag-pc anmeldet
- **THEN** sind Pfad, gestoppter Prozess und Zustimmungen dieselben wie vor dem Abmelden

#### Scenario: Neuladen während der Anmeldung
- **WHEN** die Seite neu geladen wird, während das Terminal auf einen Zugang wartet
- **THEN** wartet keine Anmeldung mehr, und die Spieler:in ist auf ihrem Laptop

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

### Requirement: Lesestand von Chat und Mail speichern
Der Spielstand SHALL je Unterhaltung speichern, bis zu welcher Nachricht gelesen wurde, und welche Mails angezeigt wurden, damit die Zahl ungelesener Nachrichten das Neuladen übersteht. Gespeichert werden nur Zahlen und Mail-IDs, keine Texte. Der Export-Code MUST den Lesestand enthalten.

#### Scenario: Neuladen mit ungelesenen Nachrichten
- **WHEN** der Chat zwei ungelesene Nachrichten hat und die Spieler:in die Seite neu lädt
- **THEN** zeigt das Chat-Symbol wieder „2“

#### Scenario: Export und Import
- **WHEN** die Spieler:in mit einer ungelesenen Mail einen Export-Code erzeugt und ihn in einem frischen Browser lädt
- **THEN** zeigt das Mail-Symbol „1“

### Requirement: Migration auf Spielstand 10
Ein Spielstand der Version 9 SHALL beim Laden auf Version 10 gehoben werden. Unterhaltungen ohne Ungelesenes gelten als ganz gelesen. In einer Unterhaltung mit Ungelesenem gilt nur die letzte Nachricht als ungelesen. Mails, deren Aktion schon ausgeführt wurde, gelten als gelesen, ebenso alle außer der zuletzt angekommenen. Ältere Versionen MUST über die bestehende Kette ebenfalls auf 10 kommen.

#### Scenario: Stand aus Mission 2
- **WHEN** ein Spielstand v9 geladen wird, in dem der NEON-Chat als ungelesen markiert ist
- **THEN** zeigt das Chat-Symbol „1“, und alle anderen Daten bleiben unverändert

#### Scenario: Alter Stand
- **WHEN** ein Spielstand v1 geladen wird
- **THEN** wird er ohne Fehler auf Version 10 gehoben

### Requirement: Gesendete Berichte bei der Migration
Bei der Migration auf Version 10 SHALL jeder bereits abgeschickte Bericht als gesendete Mail übernommen werden. Weil die angekreuzten Punkte bisher nicht gespeichert wurden, MUST dafür die Vorbelegung gelten: alle Pflichtpunkte und die vorbelegten Punkte, deren Bedingung im Spielstand erfüllt ist. Die zugehörige Antwort-Mail MUST im Posteingang stehen und als gelesen gelten. Stände aus einem Direkteinstieg bekommen nur Berichte, die in diesem Spielstand selbst abgeschickt wurden.

#### Scenario: Stand nach Mission 2
- **WHEN** ein Spielstand v9 vom Anfang von Mission 3 geladen wird
- **THEN** zeigt „Gesendet“ die Berichte aus Mission 1 und 2, der Posteingang die Antwort von Frau Demir ohne Zahl am Mail-Symbol

### Requirement: Gesehene Notizen speichern
Der Spielstand SHALL speichern, wie viele Hinweiskarten der Pinnwand schon gesehen wurden, als eine Zahl ohne Texte. Bei der Migration auf Version 10 MUST jede vorhandene Karte als gesehen gelten.

#### Scenario: Migration
- **WHEN** ein Spielstand v9 mit fünf Karten geladen wird
- **THEN** trägt keine Karte und nicht das Pinnwand-Symbol die Markierung „Neu“

### Requirement: Avatar und Farbe speichern
Avatar und Farbe der eigenen Figur SHALL als IDs in den Einstellungen des Spielstands stehen und im Export-Code enthalten sein. Unbekannte IDs MUST beim Laden durch den Standard ersetzt werden. Bei der Migration auf Version 10 und beim Direkteinstieg MUST der Standard gelten (Initiale, Standardfarbe).

#### Scenario: Export mit eigener Farbe
- **WHEN** die Spieler:in eine Farbe wählt, einen Export-Code erzeugt und ihn in einem frischen Browser lädt
- **THEN** tragen ihre Nachrichten dieselbe Farbe und denselben Avatar

### Requirement: Migration ohne App „Bericht“
Bei der Migration auf Version 10 SHALL die App-ID `bericht` aus den freigeschalteten und den neuen Apps entfernt werden. War `bericht` noch als neu markiert, MUST die Mail-App als neu gelten und der Reiter „Bericht verfassen“ als nicht angesehen. Sonst MUST das aktive Formular als angesehen gelten. Beim Laden MUST eine unbekannte App-ID wie bisher verworfen werden, ohne den Stand abzulehnen.

#### Scenario: Stand mit ungeöffnetem Bericht
- **WHEN** ein v9-Stand aus Mission 3 geladen wird, in dem `bericht` freigeschaltet und als neu markiert ist
- **THEN** gibt es keine App `bericht` mehr, das Mail-Symbol trägt „Neu“, und der Reiter „Bericht verfassen“ trägt „Neu“

#### Scenario: Stand mit schon geöffnetem Bericht
- **WHEN** ein v9-Stand geladen wird, in dem `bericht` freigeschaltet, aber nicht mehr neu ist
- **THEN** gibt es keine App `bericht` mehr, und weder Mail-Symbol noch Reiter tragen „Neu“ wegen des Berichts

### Requirement: Zugänge speichern
Der Spielstand SHALL die geteilten Zugänge mit Status speichern, nur als Kennungen aus den Inhaltsdaten. Er MUST NOT ein Passwort, eine Eingabe aus der Zeile „Zugang:“ oder einen Teil davon enthalten. Ein Spielstand oder Export-Code mit unbekannten oder doppelten Zugängen, zwei aktiven Zugängen für ein Gerät, einer Sitzung ohne aktiven Zugang oder Kennungen wie `__proto__` MUST abgelehnt werden, ohne den bestehenden Stand zu verändern.

#### Scenario: Export nach der Anmeldung
- **WHEN** die Spieler:in nach der Anmeldung am ag-pc einen Export-Code erzeugt
- **THEN** enthält der dekodierte Code die Kennung des Zugangs und seinen Status, aber kein Passwort und keine Maske

#### Scenario: Manipulierter Zugang
- **WHEN** ein Export-Code einen Zugang `__proto__` oder eine Sitzung auf dem ag-pc ohne aktiven Zugang enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Migration auf die Anmeldung
Spielstände und Export-Codes im Format vor diesem Change SHALL migriert werden, ohne Fortschritt, Wahlen, Rang, Hinweise oder den Zustand im Netz der Kiste zu verlieren. Ein Stand mitten in Mission 2, 3 oder 4 MUST angemeldet bleiben und einen aktiven Zugang für sein Gerät erhalten. Ein Stand nach dem Ende einer Mission MUST abgemeldet sein, mit beendetem Zugang. Ein Stand nach der Werkstatt von Mission 1 MUST den Passwort-Manager eingerichtet enthalten.

#### Scenario: Stand mitten in Mission 3
- **WHEN** ein Spielstand vor diesem Change geladen wird, der in Mission 3 nach dem DNS-Fix steht
- **THEN** ist die Spieler:in am kiste-pc angemeldet, der Passwort-Manager zeigt den aktiven Zugang aus Mission 3, und die DNS-Einstellung bleibt repariert

#### Scenario: Stand vom Ende von Mission 3
- **WHEN** ein Spielstand vor diesem Change geladen wird, der auf dem Abschluss-Overlay von Mission 3 steht
- **THEN** ist die Spieler:in auf ihrem Laptop, der Zugang aus Mission 3 ist beendet, und nach dem Annehmen von Mission 4 und der Anmeldung ist die DNS-Einstellung weiterhin repariert

#### Scenario: Stand vor dem Auftrag von Mission 2
- **WHEN** ein Spielstand vor diesem Change geladen wird, der bei der ungelesenen Mail von Mission 2 steht
- **THEN** gibt es noch keinen Zugang, und nach dem Annehmen folgt die erste Fernanmeldung

#### Scenario: Stand nach Mission 1
- **WHEN** ein Spielstand vor diesem Change geladen wird, der nach der Werkstatt von Mission 1 oder später steht
- **THEN** ist der Passwort-Manager eingerichtet, ohne „Neu“-Markierung, und der Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“ ist freigeschaltet

#### Scenario: Stand vor der Werkstatt
- **WHEN** ein Spielstand vor diesem Change geladen wird, der in Mission 1 vor dem Abschluss der Werkstatt steht
- **THEN** gibt es noch keinen Passwort-Manager, und die Einrichtung folgt nach der Werkstatt
