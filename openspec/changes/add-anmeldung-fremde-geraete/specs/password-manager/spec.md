# Spec Delta

## Purpose

Die App „Passwort-Manager“ des Fake-Desktops zeigt, wie man Zugänge sicher bekommt und weitergibt: Auftraggeber:innen teilen einen Zugang für ein Gerät und einen Auftrag. Man fügt ihn ein, ohne das Passwort je zu sehen oder zu tippen, und die Freigabe endet mit dem Auftrag.

## ADDED Requirements

### Requirement: App mit dem ersten Zugang
Die App „Passwort-Manager“ SHALL mit dem ersten geteilten Zugang freigeschaltet werden, in Mission 2 beim Annehmen des Auftrags. Sie MUST wie jede neue App nach `attention-highlight` markiert werden. Mission 3 und 4 MUST sie beim Annehmen ihres Auftrags selbst freischalten, idempotent für den Direkteinstieg.

#### Scenario: Erster Zugang
- **WHEN** die Spieler:in in Mission 2 „Auftrag annehmen“ wählt
- **THEN** erscheint die App „Passwort-Manager“ auf dem Desktop mit der Markierung „Neu“

#### Scenario: Direkteinstieg in Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet und den Auftrag annimmt
- **THEN** ist der Passwort-Manager freigeschaltet und enthält genau den Zugang für kiste-pc aus Mission 4

### Requirement: Eintrag eines geteilten Zugangs
Jeder Eintrag SHALL Gerät, Konto, den verdeckten Zugang als acht Punkte, wer ihn geteilt hat, den Zweck in einem Satz und den Status „aktiv“ oder „Freigabe beendet“ zeigen. Der Status MUST als Text erscheinen, nicht nur als Farbe.

#### Scenario: Zugang für den ag-pc
- **WHEN** die Spieler:in in Mission 2 den Passwort-Manager öffnet
- **THEN** zeigt der Eintrag „ag-pc“, das Konto „ag“, „••••••••“, „geteilt von Frau Demir über Nyx“, den Zweck „Fernwartung für den Auftrag der Schülerzeitungs-AG“ und „aktiv“

### Requirement: Kein Passwort im Klartext
Der Passwort-Manager SHALL kein Passwort anzeigen, kopieren oder exportieren können. Die Inhaltsdaten des Spiels MUST NOT ein Passwort für einen Zugang enthalten, nur die Maske. Ein Hinweis am Eintrag MUST erklären, dass ein geteilter Zugang sich einfügen, aber nicht ansehen lässt.

#### Scenario: Anzeigen versucht
- **WHEN** die Spieler:in einen Eintrag öffnet
- **THEN** gibt es keinen Knopf zum Anzeigen oder Kopieren, und der Hinweis sagt sinngemäß „Geteilt zum Einfügen. Das Passwort selbst siehst du nicht, und das ist gut so.“

#### Scenario: Inhaltsprüfung
- **WHEN** der automatische Test die Inhaltsdaten der Zugänge prüft
- **THEN** enthält kein Zugang ein Feld mit einem Passwort, nur Gerät, Konto, Geteilt-von, Zweck und Maske

### Requirement: Keine Eingabe
Der Passwort-Manager SHALL kein Eingabefeld anbieten: kein Hauptpasswort, keine neuen Einträge, keine Suche mit Freitext. Er MUST erklären, dass er mit dem NEON-Laptop entsperrt ist.

#### Scenario: Neuen Eintrag anlegen
- **WHEN** die Spieler:in in der App nach einer Möglichkeit sucht, eigene Passwörter einzutragen
- **THEN** gibt es keine, und ein Satz erklärt, dass hier nur Zugänge aus Aufträgen liegen und eigene Passwörter in einen echten Passwort-Manager zuhause gehören, eingerichtet mit einer erwachsenen Person

### Requirement: Freigabe endet mit dem Auftrag
Am Ende jeder Mission mit Fernanmeldung SHALL der Zugang dieser Mission auf „Freigabe beendet“ wechseln, mit einem Satz, wer sie beendet hat. Beendete Zugänge MUST in der Liste bleiben und MUST NOT eine Anmeldung erlauben.

#### Scenario: Ende von Mission 3
- **WHEN** die Spieler:in Mission 3 abgeschlossen hat und den Passwort-Manager öffnet
- **THEN** steht beim Zugang für kiste-pc aus Mission 3 „Freigabe beendet von Herrn Okafor“, und es gibt keinen Knopf „Anmelden“

### Requirement: Ein neuer Zugang je Auftrag
Jeder Auftrag mit Fernanmeldung SHALL einen eigenen Zugang teilen, auch für ein Gerät, das schon einmal freigegeben war. Für ein Gerät MUST höchstens ein Zugang zur Zeit aktiv sein.

#### Scenario: Mission 4 nach Mission 3
- **WHEN** die Spieler:in nach Mission 3 den Auftrag von Mission 4 annimmt
- **THEN** zeigt der Passwort-Manager den beendeten Zugang aus Mission 3 und einen neuen, aktiven Zugang für kiste-pc mit dem Zweck „Übergabe der Technik-AG“

### Requirement: Bedienung mit Tastatur und Screenreader
Alle Einträge und Knöpfe SHALL mit Tab und Enter erreichbar sein. Der zugängliche Name eines Eintrags MUST Gerät, Konto, Geteilt-von und Status nennen und den Zugang als „verdeckt“ statt als Punkte. Nach „Anmelden“ MUST der Fokus in das Terminal wechseln.

#### Scenario: Screenreader liest den Eintrag
- **WHEN** ein Screenreader den Eintrag für ag-pc vorliest
- **THEN** hört die Spieler:in „ag-pc, Konto ag, Zugang verdeckt, geteilt von Frau Demir über Nyx, aktiv“
