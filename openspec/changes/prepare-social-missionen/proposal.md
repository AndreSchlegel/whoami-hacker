# Vorarbeit für die Missionen 5 bis 8

## Why

Vier Missionen zu Feeds, Daten, Gruppenchat und Grooming kommen dazu (ENTSCHEIDUNGEN, Nachtrag 2026-12-22, B1–B7). Der Code kennt ein Missionsende bisher nur als Rangaufstieg, und mit Neon ist die Rangreihe voll. Außerdem brauchen die Missionen gemeinsame Schutzbausteine und Spielstand-Felder. Baut jede Mission sie selbst, gibt es vier Varianten und vier Migrationen.

## What Changes

- **Missionsende ohne Rang:** eigener Story-Effekt und eigenes Abschluss-Overlay. Neon bleibt der letzte Rang.
- **Auftragsmappe** in der Rangübersicht: ein Blatt je abgeschlossenem Auftrag ab Mission 5, ohne Prozent, ohne Zähler, ohne leere Plätze.
- **Alte Spielstände** am Ende von Mission 4 laufen in Mission 5 weiter.
- **Spielstand 12** mit zwei allgemeinen Feldern (`marks`, `dials`), die für alle vier Missionen reichen.
- **Panel „Hilfe für dich“**, ab Mission 5 dauerhaft erreichbar und getrennt vom Tipp-Knopf „Hilfe“. Der Spielstand merkt sich das Öffnen nie.
- **Schutzrahmen für heikle Missionen** (7 und 8): Vorwarnung, „Pause / Raus hier“, Lesen statt Spielen, Überspringen. Während der Mission bleibt der gespeicherte Stand eingefroren, alle Wege enden im selben Spielstand. Die Schnittstelle dafür steht in design.md.
- **Weitere Spuren beseitigt:** „Spielstand löschen“ entfernt auch die Sicherungskopie, Suchwörter von `lexikon` und `man` werden nicht gespeichert.
- **Aufteilung** der Story- und Textdateien je Mission. Tests hängen nicht mehr am Ende `m4-neon`.
- **KONZEPT.md und openspec/config.yaml** folgen B5 bis B7.

## Was wann veröffentlicht werden darf

| Teil | mit Mission 5 | erst mit Mission 7 oder 8 (nach internem Review, B8) |
|---|---|---|
| Missionsende, Auftragsmappe, Spielstand 12, Dateiaufteilung | ja | |
| „Hilfe für dich“ mit allen Hilfsangeboten, auch dem Hilfe-Telefon Sexueller Missbrauch | ja | |
| Löschen ohne Reste, Suchwörter nicht speichern | ja | |
| Schutzrahmen (Code, geprüft mit einer Test-Mission) | ja, ohne sichtbare Wirkung | |
| Inhalte, Titel und Themen der Missionen 7 und 8 | | ja |

Die Missionen erscheinen in der Reihenfolge 5, 6, 7, 8, keine spätere vor 7 und 8. Bis dahin nennt kein Text im Spiel, dass weitere Missionen geplant sind.

## Nicht Teil dieses Changes

- Inhalte der Missionen 5 bis 8 (eigene Changes).
- „Frag Nyx“ bei Notlagen (Paket A, eigener Branch).
- Neues Finale und andere Punkte aus Paket B und C.

## Capabilities

### New Capabilities

- `mission-folder`: Auftragsmappe für Aufträge nach dem letzten Rang
- `personal-help`: Panel „Hilfe für dich“
- `sensitive-missions`: Vorwarnung, Ausstieg, Lesen und Überspringen

### Modified Capabilities

- `progression`: Missionsende ohne Rang, Übersicht mit Auftragsmappe, Ausblick nach Mission 4
- `missions/geheimbotschaften`: Ausblick im Abschluss-Overlay, Verhalten nach dem Schließen
- `task-display`: Text nach dem letzten Beat unabhängig von Mission 4
- `save-system`: Version 12, eingefrorener Stand, Löschen ohne Reste, Weiterspielen vom Ende von Mission 4, nichts Persönliches
- `mission-select`: Direkteinstieg führt bei heiklen Missionen zuerst zur Vorwarnung
- `hint-system`: keine Fehlversuche, Angebote und Stilwechsel-Vorschläge in heiklen Missionen
- `fake-desktop`: System-Zone der Taskleiste
- `clue-board`: Gruppen für alle Missionen
- `encyclopedia-links`: Suchwörter werden nicht gespeichert

## Abhängigkeiten

- `add-themen-einfuehrungen-und-erklaervideos` vorher abschließen und archivieren. Beide Changes ändern `texts.ts` und `ui.ts`.
- Danach folgen `add-mission-5-endlosschleife`, `add-mission-6-preis-von-gratis`, `add-mission-7-gruppenchat`, `add-mission-8-nur-unter-uns`.

## Impact

- Engine: `types.ts`, `reducer.ts`, `persistence.ts`, `limits.ts`, `GameContext.tsx`
- Logik: `missions.ts`, `orientation.ts`, neu `sensitive.ts`
- Inhalte: `story.ts`, `texts.ts`, `ui.ts` werden aufgeteilt, neu `help.ts`
- UI: `Overlays.tsx`, `RankOverview.tsx`, `Desktop.tsx`, `App.tsx`, `StartScreen.tsx`, neu `PersonalHelp.tsx`, `MissionGate.tsx`, `ReturnDialog.tsx`
- Dokumente: `KONZEPT.md`, `openspec/config.yaml`, `docs/ENZYKLOPAEDIE-PFLEGE.md`
- Keine neuen Abhängigkeiten, keine Netzwerkanfragen, CSP unverändert
