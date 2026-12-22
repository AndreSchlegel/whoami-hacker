# Tasks

Voraussetzung: `add-themen-einfuehrungen-und-erklaervideos` und Paket A sind gemergt. Gruppe 1 läuft allein, danach sind 3, 4 und 5 nach Gruppe 2 parallel möglich.

## 1. Aufteilen ohne sichtbare Änderung

- [ ] 1.1 Schnappschuss aller Text- und UI-Schlüssel mit Werten sowie der Beat-Reihenfolge als Test anlegen. Prüfung: Test grün vor dem Verschieben
- [ ] 1.2 `story.ts` in `story/{prolog,m1,m2,m3,m4,index}.ts` teilen. Prüfung: 1.1 grün, Importpfade unverändert
- [ ] 1.3 `texts.ts` und `ui.ts` je Mission teilen, Test gegen doppelte Schlüssel. Prüfung: Ein absichtlich doppelter Schlüssel lässt den Test scheitern
- [ ] 1.4 Testhelfer `endOf`, `beatsOf`, `lastBeat` und eine Liste der Direktstarts aus `MISSIONS` (design.md D11). Prüfung: Ein angehängter Test-Beat nach `m4-neon` bricht keinen Test außerhalb der Missionstests
- [ ] 1.5 Feste Version 11 in Tests durch `SAVE_VERSION` ersetzen, außer in Migrationstests. Prüfung: `npm test` grün

## 2. Verträge

- [ ] 2.1 `types.ts`: Effekt `missionEnd`, `MissionId` ab `m5`, `marks`, `dials`, `MissionDef.sensitive`, `SAVE_VERSION = 12`. Prüfung: `tsc` grün
- [ ] 2.2 Register `MARK_TASKS` und `DIALS` (leer) mit Prüffunktionen, Grenzen in `limits.ts`. Prüfung: Unit-Tests zu `__proto__`, Doppelten, Kommazahlen und Grenzwerten

## 3. Spielstand und Missionsende

- [ ] 3.1 `migrateV11` und Fixture `saveV11.ts` (Ende von Mission 4 mit offenem und mit geschlossenem Overlay). Prüfung: beide Fälle laden, mit und ohne folgenden Beat, Kette ab v1 grün
- [ ] 3.2 `normalize`, `serialize` und Export-Code um `marks` und `dials` erweitern. Prüfung: Hin- und Rückweg, manipulierte Werte abgelehnt
- [ ] 3.3 `missionEnd` in `applyEffect`, `overlayIds`, `restoreOverlay` und `missingMissionEntries`, Flag `mission.closed:<id>` beim Schließen. Prüfung: Neuladen im offenen Overlay, Rang unverändert
- [ ] 3.4 Overlay für Missionsenden aus `MISSION_ENDS`. Prüfung: Fokus, Escape, Export-Code, kein Rangtext
- [ ] 3.5 `clearLocal` löscht Hauptstand, Sicherungskopie und Tab-Stand. Prüfung: danach kein Schlüssel des Spiels übrig, auch aus `ErrorBoundary`
- [ ] 3.6 Bereinigung von `lexikon` und `man` in `serialize` und beim Laden (D7). Prüfung: Suchwort weder im Speicher noch nach dem Neuladen, alter Stand wird bereinigt
- [ ] 3.7 Ausblick von Mission 4 und Taskleistentext nach D3. Prüfung: Tests mit und ohne folgende Mission

## 4. Auftragsmappe und Hilfe

- [ ] 4.1 Abschnitt „Auftragsmappe“ in `RankOverview.tsx`. Prüfung: fehlt ohne Blatt, kein Zähler, Tastatur
- [ ] 4.2 `content/de/help.ts` mit Text aus D5. Prüfung: höchstens 190 Wörter, in allen Stilen und Missionen gleich, Hilfe-Telefon mit freien Tagen, „anonym“ nur einmal
- [ ] 4.3 `PersonalHelp.tsx` und Knopf in der System-Zone und auf dem Startbildschirm. Prüfung: Speicher und Export-Code vor und nach dem Öffnen gleich, erreichbar über offenem Overlay, bei 1024 × 768 „Sehr groß“ sichtbar
- [ ] 4.4 Nummern und Zeiten bei den Anbietern erneut prüfen, Datum setzen. Prüfung: Quelle und Datum in `docs/ENZYKLOPAEDIE-PFLEGE.md`, dort auch der Halbjahres-Rhythmus

## 5. Schutzrahmen (design.md „Schnittstelle für heikle Missionen“)

- [ ] 5.1 Test-Mission `m99` mit vier Beats und Folgemission, nur in `src/test/`. Prüfung: nicht im Produktionsbündel, als mittlere und als letzte Mission einsetzbar
- [ ] 5.2 `logic/sensitive.ts` mit `openSensitive`, `closeSensitive`, `durable`. Prüfung: `closeSensitive` hängt nur von T und der Mission ab, Vergleich mit T Feld für Feld
- [ ] 5.3 Sitzung in `GameContext`: `saveLocal` und `exportCode` nur über `durable`, laufender Stand im sessionStorage, Einstellungen in beide Stände. Prüfung: nach jeder Aktion der Test-Mission sind localStorage und Export-Code gleich dem Tor
- [ ] 5.4 Neuladen, geschlossener Tab, zweiter Tab, gelöschter Stand, gesperrter oder beschädigter sessionStorage. Prüfung: je ein Test zu jeder Zeile der Tabelle „Sonderfälle“
- [ ] 5.5 Drei Wege, an jedem Beat übersprungen. Prüfung: dekodierte Export-Codes gleich, bei fester Uhrzeit
- [ ] 5.6 Test-Mission als letzte Mission, dann mit später ergänzter Mission. Prüfung: `storyFinished`, keine Szene startet neu, neue Mission wird angeboten
- [ ] 5.7 `MissionGate.tsx` mit drei gleichrangigen Knöpfen, Lesetext, Schutzkarte und Zusatzsatz. Prüfung: gleiche Klasse, Fokus auf der Überschrift, Wortgrenzen 60 und 150, beide Texte verschieden
- [ ] 5.8 Notausstieg mit Knopf und `event.code`, Pausentext in zwei Fassungen, `ReturnDialog.tsx`. Prüfung: wirkt im Terminal, bei offenem Overlay, in der Vorwarnung und im Hilfe-Panel; DOM und Titel ohne Text der Mission
- [ ] 5.9 Fehlversuche, Hilfe-Angebot und Stilwechsel-Vorschlag während der Sitzung abschalten. Prüfung: Test mit `m99`
- [ ] 5.10 Direkteinstieg: Stand erst mit „Spielen“ ersetzen, kein `start.direct:<id>`. Prüfung: vorhandener Stand nach Lesen und Überspringen Byte für Byte gleich
- [ ] 5.11 Wartender Auftrag in der Mappe, neutrale Taskleiste, Test der Missionsreihenfolge (D9). Prüfung: Vorwarnung öffnet sich nicht von selbst

## 6. Dokumente

- [ ] 6.1 `openspec/config.yaml` und `KONZEPT.md` nach D12. Prüfung: „Whistleblower“ kommt in beiden nicht mehr als Hack-Erlaubnis vor, Missionstabelle entspricht B2 und B7
- [ ] 6.2 Regeln für Folgemissionen in `docs/ARBEITSWEISE.md`: Kennungen nach D4, keine neue Spielstandversion, Reihenfolge 5 bis 8, keine Inhalte von 7 und 8 in gepushten Branches vor der Entscheidung. Jede Mission ab 5 bekommt den Test der Satz- und Zeichengrenzen und den Kettentest „Direktstart, dann nächste Mission“. Prüfung: Review

## 7. Integration

- [ ] 7.1 `npm test`, `npm run build`, Bündel nach „m99“ und nach Hinweisen auf Mission 7 und 8 durchsuchen. Prüfung: keine Treffer
- [ ] 7.2 Browser-Check bei 1024 × 768 und 1280 × 800: Taskleiste mit „Hilfe“, „Hilfe für dich“ und „Pause / Raus hier“, nur Tastatur, Screenreader-Stichprobe, Alt+Q auf Mac und Windows in drei Browsern. Prüfung: Protokoll in `docs/reviews/`
- [ ] 7.3 Code-, Didaktik- und Schutz-Review. Prüfung: alle Muss-Befunde behoben

## Workflow follow-up

- [ ] Change archivieren, danach Mission 5 beginnen
