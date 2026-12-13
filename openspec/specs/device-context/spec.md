# device-context Specification

## Purpose

Macht jederzeit sichtbar, ob die Spieler:in gerade auf dem eigenen NEON-Notebook arbeitet oder auf einem fremden Rechner, mit dem sie per Fernwartung verbunden ist. So bleibt klar, wessen Daten sie vor sich hat.

## Requirements

### Requirement: Geräte-Kennung in der Taskleiste
Die Taskleiste SHALL eine Geräte-Kennung zeigen: „Dein Notebook“, solange kein fremder Rechner verbunden ist, sonst „Verbunden mit <Rechner> (Fernwartung)“. Die Kennung MUST aus Text und Symbol bestehen, nicht nur aus Farbe. Bei Platzmangel MUST sie auf den Rechnernamen gekürzt werden, nie ganz verschwinden.

#### Scenario: Eigenes Notebook in Mission 1
- **WHEN** die Spieler:in in Mission 1 am Desktop arbeitet
- **THEN** steht in der Taskleiste „Dein Notebook“

#### Scenario: Verbunden in Mission 2
- **WHEN** die Spieler:in in Mission 2 den Auftrag angenommen hat
- **THEN** steht in der Taskleiste „Verbunden mit ag-pc (Fernwartung)“ in der Akzentfarbe für fremde Rechner

### Requirement: Fenster auf dem fremden Rechner erkennbar
Fenster von Apps, die auf dem verbundenen Rechner arbeiten (Terminal, Dateien, Netzwerkkarte, Kryptolabor und die Systemanzeige), SHALL während einer Verbindung eine eigene Akzentfarbe an Titelleiste und Rahmen tragen und im Titel den Zusatz „auf <Rechner>“. Fenster der eigenen Apps (Mail, Chat, Browser, Handbuch, Pinnwand, Werkstatt, Bericht) MUST unverändert bleiben.

#### Scenario: Terminal und Mail nebeneinander
- **WHEN** in Mission 3 Terminal und Mail offen sind
- **THEN** trägt das Terminal die Akzentfarbe und den Titel „Terminal – auf kiste-pc“, die Mail nicht

#### Scenario: Terminal ohne Verbindung
- **WHEN** die Spieler:in in Mission 1 das Terminal öffnet
- **THEN** sieht das Terminal-Fenster aus wie jedes eigene Fenster

### Requirement: Akzentfarbe für fremde Rechner
Die Akzentfarbe für fremde Rechner MUST sich von der Farbe der Hervorhebung, der Warnfarbe und der Fehlerfarbe unterscheiden. Sie MUST als Rahmen mindestens 3:1 und als Text mindestens 4,5:1 Kontrast gegen ihre Hintergründe erreichen. Zusätzlich zur Farbe SHALL der Rahmen ein anderes Muster haben (z. B. doppelt), damit er auch ohne Farbsehen erkennbar ist. Sie MUST NOT pulsieren oder leuchten.

#### Scenario: Kontrast geprüft
- **WHEN** der automatische Test die Akzentfarbe gegen Taskleiste, Titelleiste und Desktop-Hintergründe misst
- **THEN** erreicht sie die geforderten Werte und ist von `attn`, Warn- und Fehlerfarbe verschieden

### Requirement: Geräte-Kennung für Screenreader
Der zugängliche Name der Geräte-Kennung MUST den vollständigen Text nennen. Die Namen der Fenster auf dem fremden Rechner MUST den Zusatz „auf <Rechner>“ enthalten. Beginnt oder wechselt eine Verbindung, SHALL die höfliche Live-Region einmal „Verbunden mit <Rechner> (Fernwartung)“ ansagen.

#### Scenario: Verbindung beginnt
- **WHEN** die Spieler:in in Mission 3 den Auftrag annimmt
- **THEN** sagt die Live-Region einmal „Verbunden mit kiste-pc (Fernwartung)“ an

### Requirement: Kennung folgt allein dem Verbindungszustand
Die Anzeige SHALL allein aus dem Verbindungszustand des Spielstands abgeleitet werden. Sie MUST nach dem Neuladen und beim Direkteinstieg ohne eigenes Speicherfeld stimmen. Wie eine Verbindung zustande kommt oder endet, legt diese Capability nicht fest.

#### Scenario: Neuladen in Mission 4
- **WHEN** die Spieler:in in Mission 4 nach Auftragsannahme die Seite neu lädt
- **THEN** zeigen Taskleiste und Fenster wieder „kiste-pc“
