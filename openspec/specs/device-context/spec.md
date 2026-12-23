# device-context Specification

## Purpose

Macht jederzeit sichtbar, ob die Spieler:in gerade auf dem eigenen NEON-Notebook arbeitet oder auf einem fremden Rechner, mit dem sie per Fernwartung verbunden ist. So bleibt klar, wessen Daten sie vor sich hat.

## Requirements

### Requirement: Geräte-Kennung in der Taskleiste
Die Taskleiste SHALL eine Geräte-Kennung zeigen: „Dein Notebook“, solange die Spieler:in an keinem fremden Gerät angemeldet ist, „Anmeldung an <Rechner> …“, solange das Terminal auf den Zugang wartet, und „Angemeldet auf <Rechner> (Fernwartung)“ während einer Sitzung. Die Kennung MUST aus Text und Symbol bestehen, nicht nur aus Farbe. Bei Platzmangel MUST sie auf den Rechnernamen gekürzt werden, nie ganz verschwinden.

#### Scenario: Eigenes Notebook in Mission 1
- **WHEN** die Spieler:in in Mission 1 am Desktop arbeitet
- **THEN** steht in der Taskleiste „Dein Notebook“

#### Scenario: Verbunden in Mission 2
- **WHEN** die Spieler:in sich in Mission 2 am ag-pc angemeldet hat
- **THEN** steht in der Taskleiste „Angemeldet auf ag-pc (Fernwartung)“ in der Akzentfarbe für fremde Rechner

#### Scenario: Auftrag angenommen, noch nicht angemeldet
- **WHEN** die Spieler:in in Mission 2 den Auftrag angenommen, sich aber noch nicht angemeldet hat
- **THEN** steht in der Taskleiste weiter „Dein Notebook“

#### Scenario: Anmeldung läuft
- **WHEN** das Terminal nach `verbinde ag-pc` auf den Zugang wartet
- **THEN** steht in der Taskleiste „Anmeldung an ag-pc …“ ohne Akzentfarbe

### Requirement: Fremder Rechner in einem eigenen Fenster
Alles, was auf einem fremden Gerät liegt (Terminal, Dateien, Netzwerkkarte, Kryptolabor, das Postfach der Kiste und die Systemanzeige samt den Werbefenstern aus Mission 2), SHALL während einer Sitzung gebündelt in einem einzigen Fenster „Fernwartung – <Rechner>“ erscheinen, das wie ein Bildschirm im Bildschirm aufgebaut ist: Kopfzeile mit Rechnername, Besitzer:in und „Verbindung trennen“, eine Symbolleiste mit den Apps dieses Rechners und eine Fläche für die gewählte App. Nichts davon MUST lose auf dem eigenen Desktop liegen. Dateien, Netzwerkkarte, Kryptolabor und das Postfach der Kiste MUST auf dem eigenen Desktop kein Symbol haben. Das Symbol „Fernwartung“ SHALL ab dem ersten Auftrag auf einem fremden Rechner auf dem Desktop stehen. Die Systemanzeige MUST neben jeder App sichtbar bleiben, die Werbefenster MUST NOT Text einer App verdecken.

#### Scenario: Anmeldung öffnet den fremden Bildschirm
- **WHEN** die Anmeldung am ag-pc gelingt
- **THEN** öffnet sich das Fenster „Fernwartung – ag-pc“ mit dem Terminal darin, und das eigene Terminal-Fenster schließt sich

#### Scenario: App wechseln
- **WHEN** die Spieler:in in der Symbolleiste „Dateien“ und danach wieder „Terminal“ wählt
- **THEN** wechselt die Fläche, und eine angefangene Eingabe im Terminal bleibt erhalten

#### Scenario: Trennen
- **WHEN** die Spieler:in „Verbindung trennen“ wählt oder `trennen` tippt
- **THEN** schließt sich der fremde Bildschirm, und das eigene Terminal steht mit der letzten Ausgabe an seiner Stelle

#### Scenario: Ohne Verbindung
- **WHEN** die Spieler:in „Fernwartung“ ohne Sitzung öffnet
- **THEN** steht dort „Keine Verbindung“ und, mit laufendem Auftrag, der Weg zur Anmeldung

#### Scenario: Neuladen
- **WHEN** die Seite während einer Sitzung neu geladen wird
- **THEN** ist der fremde Bildschirm wieder offen

### Requirement: Fenster auf dem fremden Rechner erkennbar
Das Fenster „Fernwartung“ und die Apps darin SHALL während einer Sitzung eine eigene Akzentfarbe an Titelleiste und Rahmen tragen; jede App darin nennt im Titel den Zusatz „auf <Rechner>“. Fenster der eigenen Apps (Mail, Chat, Browser, Handbuch, Pinnwand, Werkstatt, Passwort-Manager) MUST unverändert bleiben. Öffnet jemand während einer Sitzung das eigene Terminal, SHALL dort ein Satz mit Knopf zum Fenster „Fernwartung“ stehen.

#### Scenario: Terminal und Mail nebeneinander
- **WHEN** in Mission 3 nach der Anmeldung Fernwartung und Mail offen sind
- **THEN** trägt der fremde Bildschirm die Akzentfarbe und darin das Terminal den Titel „Terminal – auf kiste-pc“, die Mail nicht

#### Scenario: Terminal ohne Verbindung
- **WHEN** die Spieler:in in Mission 1 das Terminal öffnet
- **THEN** sieht das Terminal-Fenster aus wie jedes eigene Fenster

### Requirement: Akzentfarbe für fremde Rechner
Die Akzentfarbe für fremde Rechner MUST sich von der Farbe der Hervorhebung, der Warnfarbe und der Fehlerfarbe unterscheiden. Sie MUST als Rahmen mindestens 3:1 und als Text mindestens 4,5:1 Kontrast gegen ihre Hintergründe erreichen. Zusätzlich zur Farbe SHALL der Rahmen ein anderes Muster haben (z. B. doppelt), damit er auch ohne Farbsehen erkennbar ist. Sie MUST NOT pulsieren oder leuchten.

#### Scenario: Kontrast geprüft
- **WHEN** der automatische Test die Akzentfarbe gegen Taskleiste, Titelleiste und Desktop-Hintergründe misst
- **THEN** erreicht sie die geforderten Werte und ist von `attn`, Warn- und Fehlerfarbe verschieden

### Requirement: Geräte-Kennung für Screenreader
Der zugängliche Name der Geräte-Kennung MUST den vollständigen Text nennen. Die Namen der Fenster auf dem fremden Gerät MUST den Zusatz „auf <Rechner>“ enthalten. Gelingt eine Anmeldung, SHALL die höfliche Live-Region einmal „Angemeldet auf <Rechner> (Fernwartung)“ ansagen, nach dem Abmelden einmal „Zurück auf deinem Notebook“.

#### Scenario: Verbindung beginnt
- **WHEN** die Spieler:in sich in Mission 3 am kiste-pc anmeldet
- **THEN** sagt die Live-Region einmal „Angemeldet auf kiste-pc (Fernwartung)“ an

#### Scenario: Abmelden
- **WHEN** die Spieler:in sich vom kiste-pc abmeldet
- **THEN** sagt die Live-Region einmal „Zurück auf deinem Notebook“ an

### Requirement: Kennung folgt allein dem Verbindungszustand
Die Anzeige SHALL allein aus dem Sitzungszustand des Spielstands abgeleitet werden. Sie MUST nach dem Neuladen und beim Direkteinstieg ohne eigenes Speicherfeld stimmen. Wann eine Sitzung beginnt oder endet, legt die Capability `remote-login` fest.

#### Scenario: Neuladen in Mission 4
- **WHEN** die Spieler:in in Mission 4 nach der Anmeldung am kiste-pc die Seite neu lädt
- **THEN** zeigen Taskleiste und Fenster wieder „kiste-pc“

#### Scenario: Nächste Mission beginnt ohne Sitzung
- **WHEN** die Spieler:in Mission 2 abgeschlossen hat und Mission 3 beginnt
- **THEN** zeigt die Taskleiste „Dein Notebook“ und nicht mehr „ag-pc“
