# Spec Delta

## MODIFIED Requirements

### Requirement: Apps freischalten
Apps SHALL erst sichtbar werden, wenn die Story sie freischaltet. Eine neu freigeschaltete App MUST bis zum ersten Öffnen die Textmarkierung „Neu“ tragen. Den Hervorhebungsrahmen trägt sie nur, wenn sie nach der Vorrang-Regel aus `attention-highlight` das eine leuchtende Ziel ist.

#### Scenario: Neue App erscheint
- **WHEN** Nyx im Story-Verlauf die Pinnwand freischaltet
- **THEN** erscheint ihr Symbol auf dem Desktop mit einer „Neu“-Markierung
- **AND** es leuchtet, sobald kein Tipp aktiv und keine Nachricht ungelesen ist, weil die aktuelle Aufgabe in der Pinnwand spielt

#### Scenario: Neue App am Smartphone
- **WHEN** im Prolog die NEON-App auf dem Smartphone freigeschaltet wird
- **THEN** trägt ihr Symbol die „Neu“-Markierung, bis sie geöffnet wird, und den Hervorhebungsrahmen nach der Vorrang-Regel

### Requirement: App Netzwerkkarte
Der Desktop SHALL die App „Netzwerkkarte“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ markiert sein und den Hervorhebungsrahmen nach der Vorrang-Regel tragen. Verhalten und Bedienung der App legt die Capability `network-map` fest.

#### Scenario: Freischaltung in Mission 3
- **WHEN** die Spieler:in den Auftrag von Mission 3 annimmt
- **THEN** erscheint das Symbol „Netzwerkkarte“ auf dem Desktop mit der Markierung „Neu“

### Requirement: App Kryptolabor
Der Desktop SHALL die App „Kryptolabor“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ markiert sein und den Hervorhebungsrahmen nach der Vorrang-Regel tragen. Verhalten und Bedienung legt die Capability `crypto-lab` fest.

#### Scenario: Freischaltung in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt
- **THEN** erscheint das Symbol „Kryptolabor“ auf dem Desktop mit der Markierung „Neu“

### Requirement: NEON-Chat
Der Desktop SHALL einen Chat mit Nyx enthalten, der Nachrichten der Reihe nach mit Tipp-Animation zeigt. Antworten der Spieler:in, die die Geschichte weiterführen, MUST über Auswahlknöpfe erfolgen. Zusätzlich SHALL ein Eingabefeld für eigene Fragen an Nyx angeboten werden, das den Spielfortschritt nicht beeinflusst (Capability `chat-free-text`).

#### Scenario: Antwort auswählen
- **WHEN** Nyx eine Frage mit zwei Antwortmöglichkeiten stellt
- **THEN** zeigt der Chat zwei Knöpfe, und die gewählte Antwort erscheint als Nachricht der Spieler:in

#### Scenario: Eingetippte Frage führt nicht weiter
- **WHEN** die Spieler:in an der Grenze in Mission 2 „Raptors Trick ausprobieren“ in das Eingabefeld tippt
- **THEN** antwortet Nyx mit Stand und nächstem Schritt, die Wahl bleibt offen, und es wird keine Wahl getroffen

### Requirement: Mehrere NEON-Mitglieder im Chat
Der NEON-Chat SHALL Nachrichten mehrerer NEON-Mitglieder in einem Gesprächsverlauf zeigen. Jede Folge von Nachrichten derselben Person MUST den Namen der Absender:in als Text und ihren Avatar tragen, nicht nur Farbe oder Bild; für Screenreader nennt jede einzelne Nachricht die Absender:in. Für alle Mitglieder gilt: keine Altersangabe.

#### Scenario: Raptor schreibt
- **WHEN** Raptor in Mission 2 eine Nachricht schickt
- **THEN** erscheint sie im NEON-Chat mit Raptors Avatar und dem Namen „Raptor“ über dem Text

## ADDED Requirements

### Requirement: Aufbau der Taskleiste
Die Taskleiste SHALL in einer Zeile von links nach rechts zeigen: Hackername mit Geräte-Kennung (Capability `device-context`) und Rang-Anzeige, Aufgabeneintrag, Knöpfe der offenen Fenster und rechts den Hilfe-Knopf. Rang-Anzeige, Aufgabeneintrag, Fensterknöpfe und Hilfe MUST dieselbe Höhe, dieselbe Eckenrundung und dieselbe Rahmenart haben und vollständig in der Leiste liegen, ohne Überstand nach oben oder unten.

#### Scenario: Einheitliche Höhe
- **WHEN** der automatische Test die Taskleiste mit offenem Mail-Fenster und aktivem Rätsel rendert
- **THEN** haben Rang-Anzeige, Aufgabeneintrag, Fensterknopf und Hilfe-Knopf dieselbe Höhe und liegen innerhalb der Taskleiste

#### Scenario: Taskleiste im Notebook
- **WHEN** der Desktop im Notebook-Rahmen bei 1024 × 768 läuft
- **THEN** liegt der Hilfe-Knopf in der Taskleiste und ragt nicht über ihren Rand

### Requirement: Neuer Bericht wird markiert
Gibt die Story ein neues Berichtsformular frei, SHALL die App „Bericht“ wieder die Markierung „Neu“ tragen, bis sie geöffnet wird, auch wenn sie schon früher geöffnet war. Für den Hervorhebungsrahmen gilt die Vorrang-Regel.

#### Scenario: Bericht in Mission 2
- **WHEN** die Spieler:in in Mission 2 den Prozess gestoppt hat und das Formular für den Bericht an Frau Demir erscheint
- **THEN** trägt das Bericht-Symbol „Neu“, obwohl der Bericht aus Mission 1 schon geöffnet war

### Requirement: Neues im Handbuch am Symbol
Solange das Handbuch ungelesene neue Einträge hat, SHALL das Handbuch-Symbol die Markierung „Neu“ tragen und sein zugänglicher Name den Zusatz „neue Einträge“. Das Handbuch-Symbol MUST NOT deswegen leuchten.

#### Scenario: Eintrag „Prozesse“
- **WHEN** in Mission 2 der Handbuch-Eintrag „Prozesse“ freigeschaltet wird
- **THEN** trägt das Handbuch-Symbol „Neu“, bis der Eintrag geöffnet wurde
