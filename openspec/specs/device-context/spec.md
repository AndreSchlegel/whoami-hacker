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

### Requirement: Fenster auf dem fremden Rechner erkennbar
Fenster von Apps, die auf dem fremden Gerät arbeiten (Terminal, Dateien, Netzwerkkarte, Kryptolabor und die Systemanzeige), SHALL während einer Sitzung eine eigene Akzentfarbe an Titelleiste und Rahmen tragen und im Titel den Zusatz „auf <Rechner>“. Fenster der eigenen Apps (Mail, Chat, Browser, Handbuch, Pinnwand, Werkstatt, Passwort-Manager) MUST unverändert bleiben.

#### Scenario: Terminal und Mail nebeneinander
- **WHEN** in Mission 3 nach der Anmeldung Terminal und Mail offen sind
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
