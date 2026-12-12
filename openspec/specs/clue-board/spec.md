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
