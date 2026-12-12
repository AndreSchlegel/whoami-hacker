# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung. Gruppe 1 legt die Verträge fest und kommt zuerst. Danach laufen die Gruppen 2 (`src/engine`), 3 (`src/logic`), 4 (`src/content/de`) und 5 (`src/ui`) parallel; jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit. Gruppe 6 prüft nur die Integration. Alle Fragen O1–O9 sind entschieden (design.md, „Entschiedene Fragen“). Voraussetzung: Die eigenen Changes zu O7 (Abschluss Mission 1) und O8 (Stilwechsel-Vorschlag admin → user) sind vor Gruppe 6 umgesetzt.

## 1. Verträge (eine Person, vor allen anderen)

- [x] 1.1 In `src/engine/types.ts` die neuen Typen anlegen, noch ohne Verhalten: Effekt-Bedingung `if`, Effekte `flag`, `connect`, `grant`, `report`, `rank` mit `final`, `message.from`, `AppId` `dateien`, `RemoteState`, `SAVE_VERSION` 7; Prüfung: `npm run build` (tsc) läuft ohne Fehler, alle bestehenden Tests grün
- [x] 1.2 Inhaltsschemata `FsNode`, `ProcessDef`, `ReportDef` und die Ereignisnamen aus design.md D11/A5 als Typen bzw. Konstanten in `src/engine/types.ts` festlegen; Prüfung: Typ-Test (`expectTypeOf` oder Kompilier-Test) für je ein Beispielobjekt, Build grün

## 2. Engine (`src/engine`)

- [ ] 2.1 Effekt-Bedingung `if { flag, not }` im Reducer auswerten; Prüfung: Unit-Test in `engine.test.ts` mit Test-Story, die eine Nachricht nur mit bzw. ohne Flag sendet
- [ ] 2.2 Effekte `flag`, `connect` (setzt `remote` mit Home-Pfad) und `grant` umsetzen; Prüfung: je ein Unit-Test, inkl. „eine von zwei Wegen erfüllt `until` über `flag`“
- [ ] 2.3 Reducer-Aktionen für das Terminal-Ergebnis auf dem fremden Rechner (neuer `cwd`, `killed` ergänzen) umsetzen, mit Grenzen aus `limits.ts`; Prüfung: Unit-Tests für Wechsel, Kill, Grenzwerte
- [ ] 2.4 `message.from` durchreichen und im Spielstand speichern; Prüfung: Unit-Test, dass Absender:in nach Speichern und Laden erhalten bleibt
- [ ] 2.5 Ethik-Ereignisse zählen nicht als Fehlversuch und nicht für den Stilwechsel-Vorschlag (`hint-system`: Ethik-Wahlen sind keine Rätsel); Prüfung: Unit-Test mit `choice:grenze-trick` lässt `fails` und `totalFails` unverändert
- [ ] 2.6 Spielstand v7: Migration v6→v7 (`remote: null`) in `persistence.ts`, Export-Code mit `remote`, Ladeprüfung gegen manipulierte Werte; Prüfung: neue Fixture `fixtures/saveV6.ts` (Ende Mission 1 im Abschluss-Beat `m13-spark`, mit und ohne `report.group`, mit Notebook-Einstellungen; `saveV5.ts` existiert bereits) lädt, Export→Import-Rundweg, manipulierter `remote` wird abgelehnt
- [ ] 2.7 Nach dem Laden einmal `advance` ausführen, damit ein Stand nach dem Abschluss-Overlay von Mission 1 (`overlay.closed:rank-1` im Beat `m13-spark`) in den ersten Beat von Mission 2 rückt; Prüfung: Unit-Test mit Test-Story, deren letzter Beat nachträglich verlängert wird
- [ ] 2.8 Abstimmung mit der Missionsauswahl (`add-hervorhebung-raenge-missionsauswahl`, design D7.1–D7.3): Eintrag `m2` in `MISSIONS` (`src/content/de/missions.ts`) mit Startprofil nach D6; der erste Beat von Mission 2 schaltet Chat, Browser, Pinnwand und Teamseite selbst frei (idempotent); Texte, die `report.sent`/`report.group` aus Mission 1 lesen, über `if` mit mehreren Bedingungen und neutralem Standard; Prüfung: generischer Lösungsdaten-Test der Missionsauswahl ist für `m2` grün (Startzustand und Zustand nach dem ersten Beat), Test „Direkteinstieg Mission 2“ spielt bis `m2-glow`
- [ ] 2.9 `rank` mit `final: true` öffnet das kombinierte Abschluss-Overlay statt Rang- und Export-Overlay nacheinander; Prüfung: Unit-Test auf `overlay`-Zustand

## 3. Logik (`src/logic`)

- [ ] 3.1 `fs.ts`: Pfad auflösen (relativ, absolut, `..`, `~`, Groß-/Kleinschreibung, `/` am Ende), auflisten mit/ohne versteckte, lesen, Sperre gegen `granted`; Prüfung: Unit-Tests mit kleinem Test-Baum, darunter `cd ..` aus `~/Dokumente`, `cd DOKUMENTE/`, gesperrter Ordner vor/nach Zustimmung
- [ ] 3.2 `fs.ts`: Namensvorschlag per Levenshtein und Pfad-Vervollständigung (eindeutig → ergänzen, mehrdeutig → Liste); Prüfung: Unit-Tests `dokumnete` → `Dokumente`, `Dok`+Tab, `.`+Tab mit zwei Treffern
- [ ] 3.3 `processes.ts`: sichtbare Prozesse je Stil (6/10/12), `kill`-Entscheidung (Ziel, geschützt, harmlos, unbekannt), CPU-Summe aus `killed`; Prüfung: Unit-Tests je Fall und Stilwechsel mit gleichbleibenden PIDs
- [ ] 3.4 Terminal auf Befehlstabelle umbauen, ohne Verhalten von `help`, `whoami`, `clear` zu ändern; Prüfung: bestehende Terminal-Tests in `logic.test.ts` unverändert grün
- [ ] 3.5 Befehle `pwd`, `ls`, `ls -a`, `cd`, `cat` mit Ereignissen `terminal:ls-a`, `file.read:<pfad>`, `fs.denied:<pfad>`, `path.unknown` und Meldungen „Ordner statt Datei“ und „unbekannte Option“; Prüfung: Unit-Tests je Befehl und Ereignis, inkl. „gesperrter Ordner zählt nicht als Fehlversuch“
- [ ] 3.6 `ps` und `kill` mit Ereignissen `process.killed:<id>` und `process.kept:<id>` und Hinweis bei unbekannter PID; Prüfung: Unit-Tests für Ziel, `desktop`, echten `systemhelper`, `kill 9999` sowie `kill 3170` vor der Freischaltung (freundliche Meldung, nichts angehalten, kein Fehlversuch)
- [ ] 3.7 Gesperrte Befehle (`rm`) ohne „Meintest du …?“ und ohne Fehlversuch (`cmd.blocked:rm`) sowie Meldung „brauchst du gerade noch nicht“ für spielbekannte, noch nicht freigeschaltete Befehle; Prüfung: Unit-Tests `rm -r .skingen`, `ls` vor dem Auftrag, `ps | grep helper` vor Beat 6
- [ ] 3.8 `help <befehl>` mit Erklärsatz und Beispiel; Prüfung: Unit-Test `help ls` nennt `-a`
- [ ] 3.9 `grep <muster> <datei>` und `<befehl> | grep <muster>` (Groß-/Kleinschreibung egal, Kopfzeile bei `ps` bleibt), Ablehnung anderer Befehle hinter `|`, Ereignis `grep.match`; Prüfung: Unit-Tests `ps | grep helper`, `ps | cat`, `grep skingen .einstellungen/autostart.txt`
- [ ] 3.10 Ausgaben über 20 Zeilen kürzen mit Hinweis; Dateizeilen als `file.line`-Verweis statt Klartext speichern; Prüfung: Unit-Tests für Kürzung und dafür, dass `TermLine`s keine Dateitexte enthalten
- [ ] 3.11 Prompt-Text aus Name, Host und Pfad (`name@ag-pc:~/Dokumente$`); Prüfung: Unit-Tests für Home, Unterordner, ohne Verbindung (`neon`)

## 4. Inhalte (`src/content/de`)

- [ ] 4.1 Lesebudget-Test anlegen, der die Pflichttexte (Stil admin) der Beats von Mission 2 zählt (inkl. `help ls`, Handbuch „Prozesse“, Bericht, Check, Overlay) und bei > 900 Wörtern fehlschlägt, Satzgrenzen je Nachricht (admin ≤ 3, user ≤ 2) prüft und Mission 1 zum Vergleich ausgibt; Prüfung: Test läuft und ist zunächst rot, solange Texte fehlen
- [ ] 4.2 `agpc.ts`: Dateibaum nach design.md D6 (nur ASCII-Namen, Lösungsdateien ≤ 5 Zeilen, `autostart.txt` 25 Zeilen) und Prozesstabelle nach D5/R4; Prüfung: Inhaltstest prüft Namen ohne Umlaute, Zeilenzahlen, genau ein Ziel-Prozess, eindeutige PIDs
- [ ] 4.3 Mail `ag-anfrage` mit Symptomen und Erlaubnis-Block (D1), Pfadangabe je Stil (O1); Prüfung: Inhaltstest, dass „löschen“ und „private Ordner“ im Nicht-Erlaubt-Teil stehen
- [ ] 4.4 Texte: Nyx stellt Raptor vor, Raptor (nur Ich-Form, O4; Satz nach Weg (a) mit Bezug auf Kodex-Punkt 5), Erinnerungszeile mit/ohne `report.group`, Ethik-Moment (D7), Hack-Einordnung, entschärfte Wortwahl (D10), je Stil; Prüfung: Lesebudget-Test grün, Inhaltstest sucht verbotene Wörter („Virus“, „gestohlen“, Altersangaben) und in Erinnerungs- und Ethik-Texten „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“; Raptor-Texte enthalten keine Fragen nach Wohnort, Schule, Alter, Fotos oder Kontakten und kein „sag niemandem“
- [ ] 4.5 Hinweisstufen H1–H3 für `find-file`, `hidden`, `process`, `report-ag` und Autostart-Challenge sowie Hilfe-Text für die Grenze; Prüfung: Inhaltstest, dass jedes Rätsel drei Stufen hat und H1 von `process` auf das Handbuch verweist
- [ ] 4.6 Handbuch-Einträge „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“ (Spalten PID, CPU, Pfad), „Gratis-Cheats als Falle“ mit „Im echten Leben“; Prüfung: Inhaltstest auf Kernsatz, ≤ 5 Sätze Kurzfassung, Abschnitt „Im echten Leben“
- [ ] 4.7 `reports.ts`: Bericht von Mission 1 als `ReportDef` (gleiches Verhalten) und Bericht `ag` nach D8 mit Ablenkern, Haltungs-Option „SkinGen selbst löschen“ (ohne Fehlversuch, O9) und flag-abhängigen Einträgen; Prüfung: Inhaltstest für Pflichtfunde, Ablenker, kein Eintrag mit „Jonas“ als Empfehlung, Einträge zu `grenze.*` und Autostart
- [ ] 4.8 Beats `m2-post` bis `m2-glow` in `story.ts` nach D4 (Grenze vor Hack, O3; Freischaltung Beat 1 `pwd`/`ls`/`cd`/`cat`, Beat 5 `ps`/`kill`, Beat 6 `grep`; `grenze.done` bei Weg (b) erst nach `file.read` von `logins.txt`; nach Weg (a) nur noch (b)/(c) angeboten), Freischaltungen in `RANK_INFO[2].unlocks` (`src/content/de/ranks.ts`), `RANK_INFO[1].next` („Mission 2 kommt bald“) entfernen; Prüfung: Story-Test spielt alle drei Grenz-Wege bis `m2-glow` durch und prüft: nie zwei Overlay-Beats hintereinander, `kill` vor Beat 5 nicht freigeschaltet, Handbuch „Prozesse“ zu Beginn von Beat 5 freigeschaltet, Weg (b) endet nicht vor dem Lesen der Kopie, nach (a) keine Abkürzung mehr wählbar, Beat 6 endet auch ohne Challenge
- [ ] 4.9 „Check für dich“-Texte nach D8 (Brücke „im Spiel hattest du einen Auftrag … zuhause entscheidet eine erwachsene Person“, Task-Manager je System, „Nur ansehen, nichts beenden“, „viele Namen sind normal“, „Das passiert vielen – sag es trotzdem“ mit Kodex-Punkt 5); Prüfung: Inhaltstest auf diese Bestandteile

## 5. Oberfläche (`src/ui`)

- [ ] 5.1 Terminal-Fenster: Prompt mit Host und Pfad, Ankündigung „Verbunden mit ag-pc“, Tab-Liste bei mehreren Treffern; Prüfung: Komponententest in `ui.test.tsx`
- [ ] 5.2 Anklickbare Ausgaben im Stil user (`ls`-Einträge → `cd`/`cat`, `ps`-Zeilen → `kill <PID>`, nur in die Eingabezeile); in admin/root nicht anklickbar; Prüfung: Komponententest je Stil
- [ ] 5.3 Sammelbare Hinweise in Dateiausgaben (Terminal und Dateien-App) per Maus und Tastatur, Karte mit Pfad als Quelle; Prüfung: Komponententest und Tastaturtest in `keyboard.test.tsx`
- [ ] 5.4 Dateien-App: Baum, Öffnen per Klick und Tastatur, gleichwertiger Befehl sichtbar und über den Terminal-Runner ausgeführt, „Versteckte anzeigen“ erst nach `ls -a`, Sperr-Erklärung; Prüfung: Komponententests inkl. identischer Ereignisse wie im Terminal
- [ ] 5.5 Systemanzeige (CPU in %, „Lüfter: laut/leise“ als Text, Animation nur mit Effekten), „Gratis-Skins!“-Fenster bis zum Stoppen; Prüfung: Komponententest vor/nach `process.killed`, Kontrastpaar in `theme.test.ts`
- [ ] 5.6 Hack-Effekt „PROZESS GESTOPPT“ im Terminal-Fenster, abschaltbar, ohne Overlay; Prüfung: Komponententest mit Effekten an/aus
- [ ] 5.7 NEON-Chat mit Name der Absender:in als Text über jeder Nachricht; Ethik-Antworten ohne ✖; Raptor nur im gemeinsamen Chat, kein eigener Kanal; Prüfung: Komponententest für Raptor-Nachricht, Grenz-Wahl und dafür, dass keine Unterhaltung „raptor“ entsteht
- [ ] 5.8 Bericht-App liest `ReportDef` statt fester Mika-Werte, zeigt flag-abhängige Einträge vorbelegt, danach „Check für dich“ im selben Fenster ohne Speicherung; Prüfung: bestehende Bericht-Tests von Mission 1 grün, neue Tests für Bericht `ag` und dafür, dass Check-Antworten nicht im Spielstand landen
- [ ] 5.9 Kombiniertes Abschluss-Overlay (Rang, Freischaltungen, Export-Code, Pausenangebot), Fokusführung und Escape wie bei den bestehenden Overlays; Prüfung: Komponententest und Tastaturtest
- [ ] 5.10 Hilfe-Panel zeigt in der Grenze den Verweis auf den Auftrag statt einer Hinweisstufe, im Stil user H3 von Terminal-Rätseln als Chip; Prüfung: Komponententest
- [ ] 5.11 Teamseite `neon-team` (`src/ui/apps/pages.tsx`) um Raptor mit Prüfcode ergänzen, ohne Altersangabe (E8), Texte aus `src/content/de`; Prüfung: Komponententest, dass die Teamseite Raptor mit Prüfcode und ohne Zahl zum Alter zeigt

## 6. Integration

- [ ] 6.1 Durchspiel-Test von Mission 2 je Stil (user, admin, root) auf Basis des v6-Fixtures vom Ende von Mission 1, mit Stilwechsel mitten im Prozess-Rätsel; Prüfung: Test endet auf Rang Glow und Abschluss-Overlay
- [ ] 6.2 Netzwerk- und Speicherprüfung: Mission 2 stellt keine Netzwerkanfragen, Export-Code enthält keine Dateitexte und keine Check-Antworten; Prüfung: bestehender Netzwerk-Test erweitert, Inhaltsprüfung des Export-Codes
- [ ] 6.3 Manueller Durchlauf im Browser in allen drei Stilen mit Zeitmessung je Beat, Ergebnis in `docs/playtest.md` notieren; Prüfung: Notiz mit Zeiten liegt vor, Stil admin ≤ 30 Min.

## Workflow follow-up

- Vor der Integration (Gruppe 6) prüfen, dass die Changes zu O7 und O8 auf main umgesetzt sind.
- QA-Abnahme und Playtest mit 10-Jährigen (Lesezeit, Pfade tippen, Wirkung des Malware-Themas).
- Change nach Abnahme archivieren.
