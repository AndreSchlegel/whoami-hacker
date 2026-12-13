# clue-board Specification

## Purpose

Bietet die Kernmechanik „Hinweise sammeln und kombinieren“. Spieler:innen markieren auffällige Informationen in der Spielwelt, sammeln sie als Karten und setzen sie zu Lösungsideen zusammen.

## Requirements

### Requirement: Hinweise markieren
In Apps, die Hinweise enthalten, SHALL die Spieler:in Textstellen und Bildbeschriftungen anklicken können, um sie als Hinweiskarte auf die Pinnwand zu legen. Sammelbare Stellen MUST beim Überfahren mit der Maus und beim Tastaturfokus erkennbar sein.

#### Scenario: Hinweis sammeln
- **WHEN** die Spieler:in in einem Profil auf den Namen eines Haustiers klickt
- **THEN** erscheint eine Hinweiskarte mit diesem Namen und ihrer Quelle auf der Pinnwand
- **AND** eine kurze Bestätigung zeigt, dass der Hinweis gesammelt wurde

### Requirement: Ablenker statt Zwangsführung
Eine Mission SHALL neben den lösungsrelevanten auch sammelbare Hinweise enthalten, die nicht zur Lösung führen. Das Sammeln eines Ablenkers MUST NOT bestraft werden.

#### Scenario: Irrelevanter Hinweis
- **WHEN** die Spieler:in einen Hinweis sammelt, der nicht zur Lösung gehört
- **THEN** wird er wie jeder andere Hinweis auf die Pinnwand gelegt

### Requirement: Doppelte Hinweise vermeiden
Ein bereits gesammelter Hinweis MUST NOT ein zweites Mal als Karte angelegt werden.

#### Scenario: Erneut angeklickt
- **WHEN** die Spieler:in einen bereits gesammelten Hinweis erneut anklickt
- **THEN** meldet das Spiel, dass dieser Hinweis schon auf der Pinnwand liegt

### Requirement: Hinweise kombinieren
Die Pinnwand SHALL einen Baukasten anbieten, in dem Hinweiskarten und freie Ergänzungen wie Zahlen oder Sonderzeichen zu einem Kandidaten zusammengesetzt und direkt ausprobiert werden können. Das MUST per Ziehen und per Tastatur gehen.

#### Scenario: Passwort-Kandidat bauen
- **WHEN** die Spieler:in die Karte „Krümel“ in den Baukasten legt, die Zahl „2014“ ergänzt (aus „vor 10 Jahren“ und dem Postdatum 2024 abgeleitet) und „Ausprobieren“ wählt
- **THEN** wird der Kandidat „Krümel2014“ in das aktive Login-Feld übernommen und versucht

### Requirement: Versuchsprotokoll
Die Pinnwand SHALL bisherige Kandidaten mit ihrem Ergebnis auflisten, damit man nicht dieselbe Idee mehrfach prüft.

#### Scenario: Wiederholter Versuch
- **WHEN** die Spieler:in einen bereits erfolglos geprüften Kandidaten erneut ausprobiert
- **THEN** weist das Spiel darauf hin, dass dieser Versuch schon gemacht wurde, und zählt ihn nicht als neuen Fehlversuch

### Requirement: Hinweise aus Dateien sammeln
Hervorgehobene Stellen in Datei-Inhalten SHALL im Terminal und in der Dateien-App wie Hinweise im Browser sammelbar sein. Sie MUST per Maus und per Tastatur erreichbar sein, und die Karte MUST den Dateipfad als Quelle nennen.

#### Scenario: Tarnname sammeln
- **WHEN** die Spieler:in in der Ausgabe von `cat` den hervorgehobenen Tarnnamen `systemhelper` anklickt
- **THEN** liegt eine Karte „systemhelper“ mit der Quelle `~/.skingen/config.txt` auf der Pinnwand

#### Scenario: Per Tastatur
- **WHEN** die Spieler:in in der Dateien-App mit Tab auf einen hervorgehobenen Hinweis wechselt und Enter drückt
- **THEN** wird der Hinweis gesammelt wie per Mausklick

### Requirement: Notizen nach Missionen gruppiert
Die Pinnwand SHALL ihre Hinweiskarten in Gruppen zeigen: Prolog, Mission 1, 2, 3 und 4, in Story-Reihenfolge. Jede Karte MUST zu der Mission gehören, für die sie im Inhalt festgelegt ist. Gruppen ohne Karten MUST NOT erscheinen, außer der Gruppe der aktuellen Mission, die dann „Noch keine Hinweise“ zeigt. Jede Überschrift nennt die Zahl der Karten, etwa „Mission 2 (4)“.

#### Scenario: Pinnwand in Mission 3
- **WHEN** die Spieler:in in Mission 3 nach dem Sammeln zweier Netz-Hinweise die Pinnwand öffnet
- **THEN** zeigt sie die Gruppen „Mission 1 (…)“, „Mission 2 (…)“ und „Mission 3 (2)“ und keine Gruppe „Prolog“ oder „Mission 4“

### Requirement: Gruppen zuklappen
Jede Gruppe SHALL sich per Maus und Tastatur auf- und zuklappen lassen. Ihr Zustand MUST für Screenreader erkennbar sein. Beim Öffnen der Pinnwand MUST die Gruppe der aktuellen Mission aufgeklappt und alle anderen zugeklappt sein. Der Zuklapp-Zustand MUST NOT im Spielstand oder in den Einstellungen gespeichert werden.

#### Scenario: Per Tastatur aufklappen
- **WHEN** die Spieler:in in Mission 3 die Überschrift „Mission 1“ mit Tab erreicht und Enter drückt
- **THEN** klappt die Gruppe auf, und ihr Zustand wird als aufgeklappt angesagt

#### Scenario: Wieder öffnen
- **WHEN** die Spieler:in die Gruppe „Mission 1“ aufklappt, die Pinnwand schließt und wieder öffnet
- **THEN** ist wieder nur die Gruppe der aktuellen Mission aufgeklappt

### Requirement: Neue Notizen erkennbar
Eine Karte SHALL als neu gelten, bis sie in einer aufgeklappten Gruppe der vorn liegenden Pinnwand zu sehen war. Neue Karten tragen „Neu“ und beim Sichtbarwerden den Hervorhebungsrahmen nach `attention-highlight`. Steckt eine neue Karte in einer zugeklappten Gruppe, MUST deren Überschrift „Neu“ zeigen und es im zugänglichen Namen nennen. Solange es neue Karten gibt, trägt das Pinnwand-Symbol „Neu“, ohne deswegen zu leuchten.

#### Scenario: Hinweis gesammelt
- **WHEN** die Spieler:in in Mission 1 im Browser „Hund: Krümel“ sammelt
- **THEN** trägt das Pinnwand-Symbol „Neu“
- **AND** beim Öffnen der Pinnwand pulsiert die Karte höchstens dreimal, danach gilt sie als gesehen

#### Scenario: Neu nach dem Neuladen
- **WHEN** die Spieler:in einen Hinweis sammelt, die Pinnwand nicht öffnet und die Seite neu lädt
- **THEN** ist die Karte weiterhin neu

### Requirement: Direkteinstieg ohne frühere Notizen
Beim Direkteinstieg über „Mission wählen“ MUST die Pinnwand keine Gruppen und Karten früherer Missionen zeigen.

#### Scenario: Direkteinstieg in Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet und die Pinnwand öffnet
- **THEN** gibt es nur die Gruppe „Mission 4“, und sie zeigt „Noch keine Hinweise“
