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
Die Taskleiste SHALL in einer Zeile vier Zonen in fester Reihenfolge zeigen, von links: Identität (Hackername, Geräte-Kennung aus `device-context`, Rang), Aufgabe, offene Fenster, System (Hilfe und Einstellungen). Zwischen den Zonen MUST ein sichtbarer Trenner stehen. Jede Zone MUST eine Gruppe mit zugänglichem Namen sein, die Fensterzone eine Navigation „Offene Fenster“. Alle Einträge MUST dieselbe Höhe haben und vollständig in der Leiste liegen.

#### Scenario: Zonen in fester Reihenfolge
- **WHEN** der automatische Test die Taskleiste mit offenem Mail-Fenster und aktivem Rätsel rendert
- **THEN** folgen Identität, Aufgabe, offene Fenster und System in dieser Reihenfolge, mit je einem Trenner dazwischen, und alle Einträge haben dieselbe Höhe

#### Scenario: Taskleiste im Notebook
- **WHEN** der Desktop im Notebook-Rahmen bei 1024 × 768 läuft
- **THEN** liegen Hilfe- und Einstellungen-Knopf in der Taskleiste und ragen nicht über ihren Rand

#### Scenario: Leere Fensterzone
- **WHEN** kein Fenster offen ist
- **THEN** bleibt die Fensterzone als leerer Platz zwischen ihren Trennern stehen, und die System-Zone springt nicht nach links

### Requirement: Fensterknöpfe unterscheiden sich von Anzeigen
Die Taskleiste SHALL zwei Arten von Einträgen sichtbar unterscheiden. Anzeigen (Name, Geräte-Kennung, Rang) MUST flach sein, ohne Rahmen und ohne Fläche. Knöpfe der offenen Fenster MUST eine gefüllte Fläche mit Rahmen haben und links Platz für genau ein App-Symbol. Werkzeugknöpfe (Aufgabe, Hilfe, Einstellungen) MUST einen Rahmen ohne Fläche haben. Der Unterschied MUST auch ohne Farbe erkennbar sein.

#### Scenario: Rang ist Anzeige, Fenster ist Knopf
- **WHEN** der automatische Test die berechneten Stile von Rang und Fensterknopf vergleicht
- **THEN** hat der Rang weder Rahmen noch Hintergrundfläche, der Fensterknopf beides

#### Scenario: Rang bleibt bedienbar
- **WHEN** die Spielerin oder der Spieler auf den Rang klickt oder ihn mit Tab erreicht und Enter drückt
- **THEN** öffnet sich wie bisher die Rangübersicht, und der Fokusrahmen ist sichtbar

### Requirement: Aktives Fenster in der Taskleiste
Der Knopf des vorderen Fensters SHALL markiert sein: mit `aria-current="true"`, einem Balken an der Unterkante und fetter Schrift, also nicht nur über Farbe. Alle anderen Fensterknöpfe MUST ohne `aria-current` sein. Der Balken MUST ohne Animation erscheinen.

#### Scenario: Wechsel des vorderen Fensters
- **WHEN** Mail und Chat offen sind und die Spielerin oder der Spieler den Chat nach vorn holt
- **THEN** trägt nur der Chat-Knopf `aria-current="true"` und den Balken, der Mail-Knopf keinen

### Requirement: Platz für ein App-Symbol
Jeder Fensterknopf SHALL vor der Beschriftung einen Platz fester Breite für ein Symbol haben, gefüllt über die Komponente `AppIcon` mit der App-ID. Das Symbol MUST dekorativ sein (`aria-hidden`), der zugängliche Name MUST die Beschriftung bleiben. Bis das Icon-Set des Changes `add-neon-optik` da ist, MUST `AppIcon` das heutige Symbol der App liefern.

#### Scenario: Symbol ohne Einfluss auf den Namen
- **WHEN** der automatische Test den Mail-Knopf in der Taskleiste abfragt
- **THEN** heißt er für Screenreader „Mail“, und das Symbol davor ist `aria-hidden`

### Requirement: Neuer Bericht wird markiert
Gibt die Story ein neues Berichtsformular frei, SHALL das Mail-Symbol die Markierung „Neu“ tragen, bis die Mail-App geöffnet wird, auch wenn sie früher schon offen war. Der Reiter „Bericht verfassen“ MUST „Neu“ tragen, bis er angezeigt wurde. Die Mail-App ist die Fokus-App des Bericht-Beats und leuchtet nach der Vorrang-Regel. Die Zahl am Mail-Symbol MUST davon unberührt bleiben, weil ein Formular keine ungelesene Mail ist.

#### Scenario: Bericht in Mission 2
- **WHEN** die Spieler:in in Mission 2 den Prozess gestoppt hat und das Formular für den Bericht an Frau Demir erscheint
- **THEN** trägt das Mail-Symbol „Neu“ ohne Zahl, obwohl die Mail-App schon geöffnet war, und in der Mail-App trägt der Reiter „Bericht verfassen“ „Neu“

### Requirement: Neues im Handbuch am Symbol
Solange das Handbuch ungelesene neue Einträge hat, SHALL das Handbuch-Symbol die Markierung „Neu“ tragen und sein zugänglicher Name den Zusatz „neue Einträge“. Das Handbuch-Symbol MUST NOT deswegen leuchten.

#### Scenario: Eintrag „Prozesse“
- **WHEN** in Mission 2 der Handbuch-Eintrag „Prozesse“ freigeschaltet wird
- **THEN** trägt das Handbuch-Symbol „Neu“, bis der Eintrag geöffnet wurde
