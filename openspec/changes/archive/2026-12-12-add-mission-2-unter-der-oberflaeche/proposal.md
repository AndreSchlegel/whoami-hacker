# Proposal

## Why

Prolog und Mission 1 sind abgenommen. Das Terminal kann aber nur `help`, `whoami` und `clear` und ist damit noch kein Werkzeug. Mission 2 „Unter der Oberfläche“ macht es zum Kern des Spiels: Die Spieler:in bewegt sich in einem fremden Rechner, findet versteckte Dateien und einen getarnten Prozess. Dabei erlebt sie den Kodex als Spielregel (Scope, nichts löschen, private Ordner nur mit Zustimmung). Rahmen und Transfer sind entschieden (E5, E6 in `docs/ENTSCHEIDUNGEN.md`), die Skizze steht im Game-Design-Review (`docs/reviews/2026-12-12-gamedesign.md`, Abschnitt 4).

## What Changes

- **Mission 2 „Unter der Oberfläche“** (~24 Min. geschätzt im Stil admin, mit 20 % Puffer ~29 Min.): Die erwachsene Leiterin der Schülerzeitungs-AG, Frau Demir, bittet NEON um Hilfe. Der AG-Laptop „ag-pc“ ist langsam, und es poppen „Gratis-Skins!“-Fenster auf. Mit schriftlicher Erlaubnis samt Scope findet die Spieler:in per Terminal die Datei der AG, einen versteckten Ordner und den getarnten Prozess eines „Gratis-Skin-Generators“. Sie stoppt ihn, löscht nichts und meldet alles an Frau Demir.
- **Ethik-Moment mit echter Abwägung:** Das Programm hat gemerkte Logins in Lenas privatem Ordner versteckt. Hineinschauen, Lena um Zustimmung bitten oder nur melden. Es gibt kein Game Over und keinen Fehlversuch; die Wahl bleibt als kleine Folge im Bericht stehen (E5).
- **Nyx erinnert sich** in einer Zeile an die Bericht-Wahl aus Mission 1 (Flag `report.group`, E5).
- **Zweites NEON-Mitglied Raptor** im gemeinsamen Chat (ohne Altersangabe, E8), von Nyx vorgestellt und auf der Teamseite überprüfbar; kein Privatchat, keine persönlichen Fragen, keine Geheimhaltung. Raptor bringt im Ethik-Moment die verlockende Abkürzung ein.
- **Terminal wird Werkzeug:** `pwd`, `ls`, `ls -a`, `cd`, `cat`, `ps`, `kill`, `help <befehl>`, Pfad-Vervollständigung, tolerante Pfade, Prompt mit Rechnername und Pfad, gesperrte Befehle (`rm`) und gesperrte Ordner mit freundlicher Erklärung. Mit der optionalen root-Challenge im Bericht-Beat kommen `grep` und die Pipe `|` als Einstieg in den roten Faden Programmieren dazu. Befehle werden schrittweise freigeschaltet (Beat 1, 5, 6), gleich in allen Stilen.
- **Dateien-App** als grafischer Spiegel des Terminals: Jeder Klick zeigt den passenden Befehl.
- **Systemanzeige** des verbundenen Rechners (CPU, Lüfter). Sie macht den Hack-Moment sichtbar: Prozess gestoppt, der Lüfter wird ruhig.
- **Hinweise aus Dateien** lassen sich wie in Mission 1 auf die Pinnwand legen.
- **Handbuch als Werkzeug:** Der Eintrag „Prozesse“ wird vor dem Prozess-Rätsel freigeschaltet und wird dort gebraucht.
- **Bericht als Inhaltsdaten** statt fest auf Mika verdrahtet, damit Mission 2 ihn wiederverwendet.
- **Rang Glow** nach Mission 2 (entschieden, O2). Abschluss, Export-Code und Pausenangebot kommen in **einem** Overlay.
- **Spielstand v7** mit Migration (v5 aus `refine-mission-1-abschluss-und-stilwechsel`, v6 aus `add-notebook-rahmen-und-hintergruende`). Spielstände vom Ende von Mission 1 laufen nahtlos in Mission 2 weiter.

Nicht Teil dieses Changes: Umbau von Mission 1 (Reihenfolge Bericht/Werkstatt), neue Stilnamen, Ton/Geräusche, Autostart und Rechte als Spielmechanik (nur als root-Teaser).

## Capabilities

### New Capabilities
- `missions/unter-der-oberflaeche`: Ablauf, Rätsel, Ethik-Moment, Bericht, Transfer und Abschluss von Mission 2.

### Modified Capabilities
- `terminal`: neue Befehle mit Argumenten und Pfaden, Rechnerwechsel im Prompt, gesperrte Befehle und Ordner, `help <befehl>`, für root Filtern mit `grep` und `|`, anklickbare Ausgaben im Stil user.
- `fake-desktop`: Dateien-App, Systemanzeige eines verbundenen Rechners, mehrere NEON-Mitglieder im Chat, Schutzregeln für neue Teammitglieder.
- `clue-board`: Hinweise auch aus Dateien und Terminal-Ausgaben sammeln.
- `hint-system`: Ethik-Wahlen zählen nie als Fehlversuch (missionsübergreifend).
- `handbook`: Mindestens ein Rätsel je Mission braucht einen Handbuch-Eintrag.
- `progression`: Aufstieg zu Glow nach Mission 2.
- `save-system`: Spielstände laufen über das Ende einer Mission hinaus in neu erschienene Missionen weiter.

## Abhängigkeiten

Vor Mission 2 umgesetzt, jeweils als eigener Change (Entscheidungen O7, O8 in design.md):
- Abschluss von Mission 1 in einem Overlay (Rang, Export, Pause), damit beide Missionen gleich enden.
- Vorschlag zum Stilwechsel auch von admin nach user, weil das Tippen von Pfaden 10-Jährige im Stil admin überfordern kann.

## Impact

- `src/engine`: neue Effekte (bedingte Nachricht, Flag setzen, Verbindung zum Rechner), Zustand für Rechner, Pfad und gestoppte Prozesse, Sprecher:in im Chat, `SAVE_VERSION` 7 mit Migration.
- `src/logic`: virtuelles Dateisystem, Prozesstabelle, Terminal mit Argumenten, Pfaden, Pipe und `grep`, Pfad-Vervollständigung.
- `src/content/de`: Beats, Texte in drei Stilfassungen, Mail mit Erlaubnis-Block, Dateibaum und Prozesse des ag-pc, Hinweise, vier Handbuch-Einträge, Bericht-Definitionen für Mission 1 und 2.
- `src/ui`: Dateien-App, Terminal-Prompt und anklickbare Ausgaben, Systemanzeige, Bericht aus Inhaltsdaten, Chat mit Namen, Abschluss-Overlay.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe.
