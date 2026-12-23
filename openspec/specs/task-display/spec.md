# task-display Specification

## Purpose

Zeigt jederzeit, welche Mission läuft und was gerade zu tun ist, damit Kinder allein zu Hause nach einer Pause oder nach dem Neuladen wieder hineinfinden. Die Anzeige verrät keine Lösung und erzeugt keinen Druck.

## Requirements

### Requirement: Aufgabe in der Taskleiste
Auf dem Desktop SHALL die Taskleiste einen Eintrag zur Aufgabe zeigen: die aktive Mission in Kurzform (etwa „M2“) und den Aufgabentext des aktuellen Beats. Ein Klick oder Enter MUST ein Feld aufklappen, das den Missionstitel mit dem Signet der Mission und den vollständigen Aufgabentext zeigt. Ein weiterer Klick oder Escape klappt es wieder zu.

#### Scenario: Aufgabe sichtbar
- **WHEN** die Spieler:in in Mission 2 die versteckten Dateien gelesen hat und Nyx im Chat fragt, was mit Lenas Ordner passieren soll
- **THEN** steht in der Taskleiste „M2“ mit einem Aufgabentext, der die Wahl im NEON-Chat nennt

#### Scenario: Aufklappen per Tastatur
- **WHEN** die Spieler:in den Eintrag mit Tab erreicht und Enter drückt
- **THEN** klappt ein Feld mit „Mission 2: Unter der Oberfläche“ und dem vollständigen Aufgabentext auf
- **AND** Escape klappt es zu, und der Fokus liegt wieder auf dem Eintrag

### Requirement: Aufgabe im Prolog
Im Prolog SHALL unter dem Smartphone eine schmale Leiste mit dem Aufgabeneintrag und dem Hilfe-Knopf stehen. Sie MUST außerhalb des Smartphone-Bildschirms liegen, damit sie nicht als Teil der Geschichte wirkt. Der Eintrag verhält sich wie auf dem Desktop.

#### Scenario: Erster Schritt am Smartphone
- **WHEN** die Spieler:in den Prolog beginnt
- **THEN** zeigt die Leiste unter dem Smartphone „Prolog“ und eine Aufgabe, die die Nachricht oben nennt

### Requirement: Ein Aufgabentext je Beat und Stil
Jeder Story-Beat SHALL einen Aufgabentext haben, im Stil user, admin und root. Ändert sich innerhalb eines Beats die nächste Handlung (etwa nach einer Wahl), SHALL der Text zu diesem Schritt wechseln. Fehlt ein Text für root, MUST der Text für admin gelten. Alle Texte MUST in den Inhaltsdateien stehen.

#### Scenario: Jeder Beat hat eine Aufgabe
- **WHEN** der automatische Test alle Beats von Prolog bis Mission 4 in allen drei Stilen durchgeht
- **THEN** liefert jeder Beat einen nicht leeren Aufgabentext

#### Scenario: Schritt innerhalb eines Beats
- **WHEN** die Spieler:in an der Grenze in Mission 2 „Frau Demir fragen“ gewählt hat
- **THEN** wechselt die Aufgabe zum Lesen der freigegebenen Kopie, ohne den Pfad zu nennen

### Requirement: Was statt wie
Ein Aufgabentext MUST sagen, was zu tun ist, und SHALL im Stil user und admin die App nennen, in der es passiert. Er MUST NOT eine Lösung, ein Passwort, einen Schlüssel, eine Verschiebung, einen Pfad, einen vollständigen Befehl, ein markierungswürdiges Gerät oder den Ausgang einer Wahl verraten. Kommende Beats MUST NOT angedeutet werden.

#### Scenario: Passwort-Rätsel
- **WHEN** die Spieler:in in Mission 1 das Passwort sucht
- **THEN** sagt die Aufgabe sinngemäß „Finde Friedrichs Passwort mit Hinweisen von der Pinnwand“ und nennt kein Wort aus dem Passwort

#### Scenario: Port-Rätsel
- **WHEN** die Spieler:in in Mission 3 das auffällige Gerät sucht
- **THEN** nennt die Aufgabe weder die Kamera noch einen Port

### Requirement: Kurze Aufgabentexte
Ein Aufgabentext MUST höchstens 70 Zeichen lang sein, im Stil root höchstens 50. Aufgabentexte SHALL NOT zum Lesebudget der Missionen zählen, weil sie nur zusammenfassen, was Mails und Chat schon gesagt haben.

#### Scenario: Länge prüfen
- **WHEN** der automatische Test alle Aufgabentexte misst
- **THEN** hat keiner mehr als 70 Zeichen und keiner im Stil root mehr als 50

### Requirement: Aufgabe während Overlays und am Ende
Solange ein Overlay offen ist, SHALL die Anzeige hinter dem Overlay bleiben und nicht bedienbar sein. Beats, die nur aus einem Overlay bestehen, zeigen einen gemeinsamen Text wie „Lies das Fenster und schließ es, wenn du fertig bist.“ Nach dem letzten Beat MUST die Anzeige ruhig sagen, dass die Geschichte bis hierhin zu Ende ist und jede Mission über „Mission wählen“ wieder spielbar ist. Das aufgeklappte Feld MUST dann einen Knopf „Mission wählen“ enthalten, der die Missionsauswahl öffnet. Vor dem Ende steht dieser Knopf dort nicht.

#### Scenario: Abschluss von Mission 4 geschlossen
- **WHEN** die Spieler:in das Abschluss-Overlay von Mission 4 schließt
- **THEN** sagt die Anzeige, dass die Geschichte bis hierhin zu Ende ist, und enthält kein „bald“ und keinen Hinweis auf neue Missionen

### Requirement: Anzeige ohne Druck
Die Aufgabenanzeige MUST NOT Schrittzähler, Fortschrittsbalken, Prozentwerte, Restzeiten, Countdowns oder Texte wie „nur noch …“ zeigen. Sie MUST NOT blinken oder pulsieren, wenn sich die Aufgabe ändert.

#### Scenario: Neue Aufgabe
- **WHEN** ein Beat endet und die Aufgabe wechselt
- **THEN** ändert sich nur der Text, ohne Animation, Zähler oder Fortschrittsangabe

### Requirement: Aufgabe für Screenreader
Der Aufgabeneintrag MUST einen zugänglichen Namen haben, der Mission und Aufgabe vollständig nennt, auch wenn der sichtbare Text gekürzt ist. Wechselt die Aufgabe, SHALL die bestehende höfliche Live-Region einmal „Neue Aufgabe: …“ ansagen. Während ein Overlay offen ist, MUST die Ansage bis zum Schließen warten.

#### Scenario: Wechsel mit Screenreader
- **WHEN** die Spieler:in in Mission 1 das Passwort gefunden hat und die Werkstatt dran ist
- **THEN** sagt die Live-Region einmal „Neue Aufgabe:“ mit dem neuen Text an

### Requirement: Platz in der Taskleiste
Bei 1024 × 768 CSS-Pixeln und Schriftgröße „Sehr groß“ MUST die Taskleiste in einer Zeile bleiben. Wird es eng, MUST zuerst der sichtbare Aufgabentext gekürzt werden (mit „…“), bis nur die Kurzform der Mission bleibt. Danach wird die Geräte-Kennung auf den Rechnernamen gekürzt, zuletzt die Beschriftungen der Fensterknöpfe bis auf ihr Symbol. Name, Rang, Hilfe und Einstellungen MUST vollständig sichtbar bleiben, ebenso jeder Fensterknopf mit Symbol und vollständigem zugänglichem Namen.

#### Scenario: Enge Taskleiste
- **WHEN** das Spiel bei 1024 × 768 mit „Sehr groß“ läuft und drei Fenster offen sind
- **THEN** ist die Taskleiste einzeilig, der Aufgabentext ist gekürzt, und alle anderen Einträge sind vollständig sichtbar
