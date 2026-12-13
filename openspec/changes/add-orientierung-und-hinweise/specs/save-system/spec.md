# Spec Delta

## ADDED Requirements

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
