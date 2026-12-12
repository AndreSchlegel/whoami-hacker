# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung. Gruppe 1 legt die Verträge fest und kommt zuerst. Danach laufen die Gruppen 2 (`src/engine`), 3 (`src/logic`), 4 (`src/content/de`) und 5 (`src/ui`) parallel; jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit. Gruppe 6 prüft nur die Integration. Offene Fragen O1–O9 in design.md: Die Tasks setzen die Empfehlungen um; markierte Tasks ändern sich bei anderer Antwort.

## 1. Verträge (eine Person, vor allen anderen)

- [ ] 1.1 In `src/engine/types.ts` die neuen Typen anlegen, noch ohne Verhalten: Effekt-Bedingung `if`, Effekte `flag`, `connect`, `grant`, `report`, `rank` mit `final`, `message.from`, `AppId` `dateien`, `RemoteState`, `SAVE_VERSION` 5; Prüfung: `npm run build` (tsc) läuft ohne Fehler, alle bestehenden Tests grün
- [ ] 1.2 Inhaltsschemata `FsNode`, `ProcessDef`, `ReportDef` und die Ereignisnamen aus design.md D11/A5 als Typen bzw. Konstanten in `src/engine/types.ts` festlegen; Prüfung: Typ-Test (`expectTypeOf` oder Kompilier-Test) für je ein Beispielobjekt, Build grün

## 2. Engine (`src/engine`)

- [ ] 2.1 Effekt-Bedingung `if { flag, not }` im Reducer auswerten; Prüfung: Unit-Test in `engine.test.ts` mit Test-Story, die eine Nachricht nur mit bzw. ohne Flag sendet
- [ ] 2.2 Effekte `flag`, `connect` (setzt `remote` mit Home-Pfad) und `grant` umsetzen; Prüfung: je ein Unit-Test, inkl. „eine von zwei Wegen erfüllt `until` über `flag`“
- [ ] 2.3 Reducer-Aktionen für das Terminal-Ergebnis auf dem fremden Rechner (neuer `cwd`, `killed` ergänzen) umsetzen, mit Grenzen aus `limits.ts`; Prüfung: Unit-Tests für Wechsel, Kill, Grenzwerte
- [ ] 2.4 `message.from` durchreichen und im Spielstand speichern; Prüfung: Unit-Test, dass Absender:in nach Speichern und Laden erhalten bleibt
- [ ] 2.5 Ethik-Ereignisse zählen nicht als Fehlversuch und nicht für den Stilwechsel-Vorschlag (`hint-system`: Ethik-Wahlen sind keine Rätsel); Prüfung: Unit-Test mit `choice:grenze-trick` lässt `fails` und `totalFails` unverändert
- [ ] 2.6 Spielstand v5: Migration v4→v5 (`remote: null`) in `persistence.ts`, Export-Code mit `remote`, Ladeprüfung gegen manipulierte Werte; Prüfung: Fixture `fixtures/saveV4.ts` (Ende Mission 1, mit und ohne `report.group`) lädt, Export→Import-Rundweg, manipulierter `remote` wird abgelehnt
- [ ] 2.7 Nach dem Laden einmal `advance` ausführen, damit ein Stand mit `overlay.closed:end` in den ersten Beat von Mission 2 rückt; Prüfung: Unit-Test mit Test-Story, deren letzter Beat nachträglich verlängert wird
- [ ] 2.8 `rank` mit `final: true` öffnet das kombinierte Abschluss-Overlay statt Rang- und Export-Overlay nacheinander; Prüfung: Unit-Test auf `overlay`-Zustand

## 3. Logik (`src/logic`)

- [ ] 3.1 `fs.ts`: Pfad auflösen (relativ, absolut, `..`, `~`, Groß-/Kleinschreibung, `/` am Ende), auflisten mit/ohne versteckte, lesen, Sperre gegen `granted`; Prüfung: Unit-Tests mit kleinem Test-Baum, darunter `cd ..` aus `~/Dokumente`, `cd DOKUMENTE/`, gesperrter Ordner vor/nach Zustimmung
- [ ] 3.2 `fs.ts`: Namensvorschlag per Levenshtein und Pfad-Vervollständigung (eindeutig → ergänzen, mehrdeutig → Liste); Prüfung: Unit-Tests `dokumnete` → `Dokumente`, `Dok`+Tab, `.`+Tab mit zwei Treffern
- [ ] 3.3 `processes.ts`: sichtbare Prozesse je Stil (6/10/12), `kill`-Entscheidung (Ziel, geschützt, harmlos, unbekannt), CPU-Summe aus `killed`; Prüfung: Unit-Tests je Fall und Stilwechsel mit gleichbleibenden PIDs
- [ ] 3.4 Terminal auf Befehlstabelle umbauen, ohne Verhalten von `help`, `whoami`, `clear` zu ändern; Prüfung: bestehende Terminal-Tests in `logic.test.ts` unverändert grün
- [ ] 3.5 Befehle `pwd`, `ls`, `ls -a`, `cd`, `cat` mit Ereignissen `terminal:ls-a`, `file.read:<pfad>`, `fs.denied:<pfad>`, `path.unknown` und Meldungen „Ordner statt Datei“ und „unbekannte Option“; Prüfung: Unit-Tests je Befehl und Ereignis, inkl. „gesperrter Ordner zählt nicht als Fehlversuch“
- [ ] 3.6 `ps` und `kill` mit Ereignissen `process.killed:<id>` und `process.kept:<id>` und Hinweis bei unbekannter PID; Prüfung: Unit-Tests für Ziel, `desktop`, echten `systemhelper`, `kill 9999`
- [ ] 3.7 Gesperrte Befehle (`rm`) ohne „Meintest du …?“ und ohne Fehlversuch (`cmd.blocked:rm`); Prüfung: Unit-Test `rm -r .skingen`
- [ ] 3.8 `help <befehl>` mit Erklärsatz und Beispiel; Prüfung: Unit-Test `help ls` nennt `-a`
- [ ] 3.9 `grep <muster> <datei>` und `<befehl> | grep <muster>` (Groß-/Kleinschreibung egal, Kopfzeile bei `ps` bleibt), Ablehnung anderer Befehle hinter `|`, Ereignis `grep.match`; Prüfung: Unit-Tests `ps | grep helper`, `ps | cat`, `grep skingen .einstellungen/autostart.txt`
- [ ] 3.10 Ausgaben über 20 Zeilen kürzen mit Hinweis; Dateizeilen als `file.line`-Verweis statt Klartext speichern; Prüfung: Unit-Tests für Kürzung und dafür, dass `TermLine`s keine Dateitexte enthalten
- [ ] 3.11 Prompt-Text aus Name, Host und Pfad (`name@ag-pc:~/Dokumente$`); Prüfung: Unit-Tests für Home, Unterordner, ohne Verbindung (`neon`)

## 4. Inhalte (`src/content/de`)

- [ ] 4.1 Lesebudget-Test anlegen, der die Pflichttexte (Stil admin) der Beats von Mission 2 zählt und bei > 1000 Wörtern fehlschlägt, Satzgrenzen je Nachricht (admin ≤ 3, user ≤ 2) prüft und Mission 1 zum Vergleich ausgibt; Prüfung: Test läuft und ist zunächst rot, solange Texte fehlen
- [ ] 4.2 `agpc.ts`: Dateibaum nach design.md D6 (nur ASCII-Namen, Lösungsdateien ≤ 5 Zeilen, `autostart.txt` 25 Zeilen) und Prozesstabelle nach D5/R4; Prüfung: Inhaltstest prüft Namen ohne Umlaute, Zeilenzahlen, genau ein Ziel-Prozess, eindeutige PIDs
- [ ] 4.3 Mail `ag-anfrage` mit Symptomen und Erlaubnis-Block (D1), Pfadangabe je Stil (O1); Prüfung: Inhaltstest, dass „löschen“ und „private Ordner“ im Nicht-Erlaubt-Teil stehen
- [ ] 4.4 Texte: Nyx, Raptor (nur Ich-Form, O4), Erinnerungszeile mit/ohne `report.group` ohne Beschämung, Ethik-Moment (D7), Hack-Einordnung, entschärfte Wortwahl (D10), je Stil; Prüfung: Lesebudget-Test grün, Inhaltstest sucht verbotene Wörter („Virus“, „gestohlen“, Altersangaben)
- [ ] 4.5 Hinweisstufen H1–H3 für `find-file`, `hidden`, `process`, `report-ag` und Autostart-Challenge sowie Hilfe-Text für die Grenze; Prüfung: Inhaltstest, dass jedes Rätsel drei Stufen hat und H1 von `process` auf das Handbuch verweist
- [ ] 4.6 Handbuch-Einträge „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“ (Spalten PID, CPU, Pfad), „Gratis-Cheats als Falle“ mit „Im echten Leben“; Prüfung: Inhaltstest auf Kernsatz, ≤ 5 Sätze Kurzfassung, Abschnitt „Im echten Leben“
- [ ] 4.7 `reports.ts`: Bericht von Mission 1 als `ReportDef` (gleiches Verhalten) und Bericht `ag` nach D8 mit Ablenkern und flag-abhängigen Einträgen; Prüfung: Inhaltstest für Pflichtfunde, Ablenker, Einträge zu `grenze.*` und Autostart
- [ ] 4.8 Beats `m2-post` bis `m2-glow` in `story.ts` nach D4 (Reihenfolge Grenze vor Hack, O3), `RANK_UNLOCKS[2]`, Texte „Mission 2 kommt bald“ am Ende von Mission 1 anpassen; Prüfung: Story-Test spielt die Beats mit Ereignisfolgen für alle drei Grenz-Wege bis `m2-glow` durch und prüft, dass nie zwei Overlay-Beats aufeinander folgen
- [ ] 4.9 „Check für dich“-Texte (Task-Manager je System, „Nur ansehen, nichts beenden“, erwachsene Person fragen); Prüfung: Inhaltstest auf diese drei Bestandteile

## 5. Oberfläche (`src/ui`)

- [ ] 5.1 Terminal-Fenster: Prompt mit Host und Pfad, Ankündigung „Verbunden mit ag-pc“, Tab-Liste bei mehreren Treffern; Prüfung: Komponententest in `ui.test.tsx`
- [ ] 5.2 Anklickbare Ausgaben im Stil user (`ls`-Einträge → `cd`/`cat`, `ps`-Zeilen → `kill <PID>`, nur in die Eingabezeile); in admin/root nicht anklickbar; Prüfung: Komponententest je Stil
- [ ] 5.3 Sammelbare Hinweise in Dateiausgaben (Terminal und Dateien-App) per Maus und Tastatur, Karte mit Pfad als Quelle; Prüfung: Komponententest und Tastaturtest in `keyboard.test.tsx`
- [ ] 5.4 Dateien-App: Baum, Öffnen per Klick und Tastatur, gleichwertiger Befehl sichtbar und über den Terminal-Runner ausgeführt, „Versteckte anzeigen“ erst nach `ls -a`, Sperr-Erklärung; Prüfung: Komponententests inkl. identischer Ereignisse wie im Terminal
- [ ] 5.5 Systemanzeige (CPU in %, „Lüfter: laut/leise“ als Text, Animation nur mit Effekten), „Gratis-Skins!“-Fenster bis zum Stoppen; Prüfung: Komponententest vor/nach `process.killed`, Kontrastpaar in `theme.test.ts`
- [ ] 5.6 Hack-Effekt „PROZESS GESTOPPT“ im Terminal-Fenster, abschaltbar, ohne Overlay; Prüfung: Komponententest mit Effekten an/aus
- [ ] 5.7 NEON-Chat mit Name der Absender:in als Text über jeder Nachricht; Ethik-Antworten ohne ✖; Prüfung: Komponententest für Raptor-Nachricht und Grenz-Wahl
- [ ] 5.8 Bericht-App liest `ReportDef` statt fester Mika-Werte, zeigt flag-abhängige Einträge vorbelegt, danach „Check für dich“ im selben Fenster ohne Speicherung; Prüfung: bestehende Bericht-Tests von Mission 1 grün, neue Tests für Bericht `ag` und dafür, dass Check-Antworten nicht im Spielstand landen
- [ ] 5.9 Kombiniertes Abschluss-Overlay (Rang, Freischaltungen, Export-Code, Pausenangebot), Fokusführung und Escape wie bei den bestehenden Overlays; Prüfung: Komponententest und Tastaturtest
- [ ] 5.10 Hilfe-Panel zeigt in der Grenze den Verweis auf den Auftrag statt einer Hinweisstufe, im Stil user H3 von Terminal-Rätseln als Chip; Prüfung: Komponententest

## 6. Integration

- [ ] 6.1 Durchspiel-Test von Mission 2 je Stil (user, admin, root) auf Basis des v4-Fixtures vom Ende von Mission 1, mit Stilwechsel mitten im Prozess-Rätsel; Prüfung: Test endet auf Rang Glow und Abschluss-Overlay
- [ ] 6.2 Netzwerk- und Speicherprüfung: Mission 2 stellt keine Netzwerkanfragen, Export-Code enthält keine Dateitexte und keine Check-Antworten; Prüfung: bestehender Netzwerk-Test erweitert, Inhaltsprüfung des Export-Codes
- [ ] 6.3 Manueller Durchlauf im Browser in allen drei Stilen mit Zeitmessung je Beat, Ergebnis in `docs/playtest.md` notieren; Prüfung: Notiz mit Zeiten liegt vor, Stil admin ≤ 30 Min.

## Workflow follow-up

- Offene Fragen O1–O9 von den Projektverantwortlichen beantworten lassen und design.md, Specs und Tasks bei abweichenden Antworten anpassen.
- QA-Abnahme und Playtest mit 10-Jährigen (Lesezeit, Pfade tippen, Wirkung des Malware-Themas).
- Change nach Abnahme archivieren.
