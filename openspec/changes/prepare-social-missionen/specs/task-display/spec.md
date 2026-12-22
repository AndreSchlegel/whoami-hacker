# Spec Delta

## ADDED Requirements

### Requirement: Aufgabe bei bereitliegendem Auftrag
Wartet ein Auftrag mit Vorwarnung, SHALL die Anzeige sagen, dass er in der Auftragsmappe liegt und man ihn öffnen kann, wenn man mag. Sie MUST NOT Titel, Nummer oder Thema des Auftrags nennen. Im Stil root MUST der Text höchstens 50 Zeichen haben, sonst höchstens 70.

#### Scenario: Auftrag liegt bereit
- **WHEN** ein Auftrag mit Vorwarnung bereitliegt
- **THEN** nennt die Anzeige die Auftragsmappe, aber weder Titel noch Thema

## MODIFIED Requirements

### Requirement: Aufgabe während Overlays und am Ende
Solange ein Overlay offen ist, SHALL die Anzeige hinter dem Overlay bleiben und nicht bedienbar sein. Beats, die nur aus einem Overlay bestehen, zeigen einen gemeinsamen Text wie „Lies das Fenster und schließ es, wenn du fertig bist.“ Nach dem letzten Beat des Spiels, gleich zu welcher Mission er gehört, MUST die Anzeige ruhig sagen, dass die Geschichte bis hierhin zu Ende ist und jede Mission über „Mission wählen“ wieder spielbar ist.

#### Scenario: Letzte Mission abgeschlossen
- **WHEN** die Spieler:in das Abschluss-Overlay der letzten Mission im Spiel schließt
- **THEN** sagt die Anzeige, dass die Geschichte bis hierhin zu Ende ist, und enthält kein „bald“ und keinen Hinweis auf neue Missionen

#### Scenario: Abschluss von Mission 4 geschlossen
- **WHEN** die Spieler:in das Abschluss-Overlay von Mission 4 schließt
- **THEN** zeigt die Anzeige die erste Aufgabe von Mission 5, falls Mission 5 im Spiel ist
- **AND** sonst sagt sie, dass die Geschichte bis hierhin zu Ende ist, ohne „bald“ und ohne Hinweis auf neue Missionen

### Requirement: Ein Aufgabentext je Beat und Stil
Jeder Story-Beat SHALL einen Aufgabentext haben, im Stil user, admin und root. Ändert sich innerhalb eines Beats die nächste Handlung (etwa nach einer Wahl), SHALL der Text zu diesem Schritt wechseln. Fehlt ein Text für root, MUST der Text für admin gelten. Alle Texte MUST in den Inhaltsdateien stehen.

#### Scenario: Jeder Beat hat eine Aufgabe
- **WHEN** der automatische Test alle Beats aller enthaltenen Missionen in allen drei Stilen durchgeht
- **THEN** liefert jeder Beat einen nicht leeren Aufgabentext

#### Scenario: Schritt innerhalb eines Beats
- **WHEN** die Spieler:in an der Grenze in Mission 2 „Frau Demir fragen“ gewählt hat
- **THEN** wechselt die Aufgabe zum Lesen der freigegebenen Kopie, ohne den Pfad zu nennen

### Requirement: Platz in der Taskleiste
Bei 1024 × 768 CSS-Pixeln und Schriftgröße „Sehr groß“ MUST die Taskleiste in einer Zeile bleiben. Wird es eng, MUST zuerst der sichtbare Aufgabentext gekürzt werden (mit „…“), bis nur die Kurzform der Mission bleibt. Danach folgen Geräte-Kennung (nur Rechnername), Fensterknöpfe (nur Symbol) und „Hilfe für dich“ (nur Symbol). Name, Rang, Hilfe, Einstellungen und „Pause / Raus hier“ MUST vollständig sichtbar bleiben, gekürzte Knöpfe behalten Symbol und vollen zugänglichen Namen.

#### Scenario: Enge Taskleiste
- **WHEN** das Spiel bei 1024 × 768 mit „Sehr groß“ läuft und drei Fenster offen sind
- **THEN** ist die Taskleiste einzeilig, der Aufgabentext ist gekürzt, und alle anderen Einträge sind vollständig sichtbar

#### Scenario: Enge Taskleiste in einer heiklen Mission
- **WHEN** das Spiel bei 1024 × 768 mit „Sehr groß“ in einer heiklen Mission mit drei offenen Fenstern läuft
- **THEN** ist „Pause / Raus hier“ ausgeschrieben sichtbar, und „Hilfe für dich“ ist mindestens als Symbol mit vollem zugänglichem Namen da
