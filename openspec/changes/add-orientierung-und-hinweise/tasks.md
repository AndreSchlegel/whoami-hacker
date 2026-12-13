# Tasks

Schreib-Bereiche: Engine (`src/engine/*`), Inhalte (`src/content/de/*`), UI (`src/ui/*`, `styles.css`). Die Gruppen 1 bis 3 bauen aufeinander auf. Gruppe 4 und die Inhalte aus 5 sind danach parallel möglich, Gruppe 6 folgt nach 5, weil beide `styles.css` und die Taskleiste teilen. Gruppe 7 setzt Gruppe 1 voraus, Gruppe 8 die Gruppen 5 und 7, Gruppe 9 die Gruppe 6. Gruppe 10 setzt Gruppe 1 voraus, Gruppe 11 die Gruppen 1, 5 und 7. Gruppe 12 setzt die Gruppen 7 und 11 voraus. Gruppe 13 (Abnahme) kommt zuletzt.

## 1. Lesestand und Spielstand v10 (design.md D6)

- [ ] 1.1 Fixture `src/engine/fixtures/saveV9.ts` aus einem v9-Stand mitten in Mission 2 anlegen: NEON-Chat ungelesen, eine Mail mit ausgeführter Aktion, eine ohne. Prüfen: Die Datei lädt im bestehenden Persistenz-Test mit v9 ohne Fehler.
- [ ] 1.2 In `types.ts` `unread` durch `readUpTo: Partial<Record<ConvId, number>>` ersetzen, `readMails: string[]` ergänzen und `SAVE_VERSION` auf 10 setzen. Dazu Selektoren `unreadCount(state, conv)` und `unreadConvs(state)`, die blockierte Unterhaltungen auslassen, sowie `unreadMailCount(state)` nur für das eigene Postfach. Prüfen: `tsc` grün, Unit-Tests der Selektoren (0, 1, mehrere, blockiert).
- [ ] 1.3 Im Reducer: `message` verändert den Lesestand nicht. `readConv(conv, n)` setzt `readUpTo[conv]` auf das Maximum aus altem Wert und n, begrenzt auf die Zahl der Nachrichten. Neue Aktion `readMail`. Prüfen: Engine-Tests „zwei Nachrichten → 2, readConv(…, 1) → 1, kleinerer Wert ändert nichts“ und „readMail → Mail zählt nicht mehr“.
- [ ] 1.4 Migration v9 → v10 in `persistence.ts` nach D6, `normalize` für die neuen Felder (unbekannte Konversationen und Mail-IDs verwerfen, Zahlen begrenzen). Prüfen: Tests „saveV9 → Chat zeigt 1, Mail-Zählung nach D6, sonst unverändert“, Kette v1 → v10 grün, Export/Import enthält den Lesestand (Spec save-system).
- [ ] 1.5 Alle Lesestellen von `state.unread` umstellen (`Phone.tsx`, `Chat.tsx`, `Desktop.tsx`, Tests). Prüfen: `grep -rn "\.unread\b" src` findet nur noch die Migration, und `npm test` ist grün.

## 2. Zahl ungelesener Nachrichten (Spec attention-highlight „Zahl …“)

- [ ] 2.1 `Mail.tsx` (eigenes Postfach) löst `readMail` aus, sobald eine Mail angezeigt wird, auch die beim Öffnen vorgewählte neueste. Das Postfach der Kiste zählt nicht. Prüfen: UI-Test „Mail öffnen → Zahl verschwindet“, „Kiste-Postfach erzeugt keine Zahl“.
- [ ] 2.2 Komponente für die Zahl (`count`) mit Anzeige ab 10 als „9+“, ohne „0“. Sie kommt an die Symbole NEON-Chat und Mail sowie am Smartphone an Nachrichten und NEON. Das „✉“-Badge entfällt, ebenso im Chat-Menü das „neu“ je Unterhaltung, das durch die Zahl ersetzt wird. Prüfen: UI-Tests für 0, 2 und 12 an Chat, Mail und Smartphone.
- [ ] 2.3 Zugängliche Namen mit Zahl in Worten über `ui.ts` (`desktop.unread.one` / `.many`, analog für Mails). Prüfen: Test „NEON-Chat, 3 ungelesene Nachrichten“ und „Mail, 1 ungelesene Mail“.
- [ ] 2.4 CSS `.count` nach D5 (ohne Rot, ohne Warnfarbe, ohne Animation). Prüfen: `theme.test.ts` misst Kontrast ≥ 4,5:1 und findet keine `animation` an `.count`.

## 3. Vorrang-Regel und einheitliche Reize (design.md D4, D5, D11)

- [ ] 3.1 Beat-Feld `focus` in `types.ts` (App oder Liste mit `if`) und Auswertung über die vorhandene Bedingungslogik. Prüfen: Unit-Test „erster passender Eintrag gilt“.
- [ ] 3.2 `focus` für alle Beats in `story.ts` nach der Tabelle in design.md D2 eintragen. Prüfen: Test „jeder Beat mit Rätsel hat `focus`, und die App ist zu diesem Zeitpunkt freigeschaltet“.
- [ ] 3.3 Reine Funktion `glowTarget` (Tipp → Ungelesenes Chat vor Mail → Fokus-App, falls neu → keines) mit Variante für das Smartphone (Benachrichtigung vor allem). Prüfen: Unit-Tests für jede Stufe und für L7/L8 aus design.md.
- [ ] 3.4 `Desktop.tsx` und `Phone.tsx` setzen `attn` an Symbolen nur noch über `glowTarget`. Die Markierung „Neu“ bleibt für alle neuen Apps. Prüfen: generischer Test, der jeden Beat von `p2-phone` bis `m4-neon` per Story-Treiber durchläuft und je Zustand höchstens ein `attn` unter `.desktop-icons` bzw. am Smartphone findet.
- [ ] 3.5 Bestehende Tests anpassen, die „jede neue App leuchtet“ oder „✉“ erwarten (u. a. `ui.test.tsx`, `mission2/3/4.ui.test.tsx`, `notebook.test.tsx`). Prüfen: `npm test` grün, und jede Anpassung verweist im Testnamen auf die Vorrang-Regel.
- [ ] 3.6 Neuladen: Test „Stand mit Tipp weggeklickt, drei neuen Apps und ungelesenem Chat → nur Chat leuchtet, Zahl stimmt“ (Spec „Hervorhebung nach dem Neuladen“). Prüfen: Test grün.
- [ ] 3.7 Reducer: Ein `report`-Effekt fügt `bericht` wieder zu `newApps` hinzu, und neue Handbuch-Einträge markieren das Handbuch-Symbol mit „Neu“, ohne Leuchten (`Desktop.tsx`, Name mit „neue Einträge“). Prüfen: Tests „Bericht in M2 trägt Neu“, „Handbuch-Symbol Neu nach Prozesse, kein attn“.
- [ ] 3.8 Terminal: `hack` und `net.hack` auf `glow3`, Klasse `glow` mit `infinite` entfernen, falls ungenutzt. Prüfen: CSS-Test „kein `infinite` an `.attn`, `.tip-target`, `.glow3`, `.count`, Hack-Meldungen“ und den Test aus `mission4.ui.test.tsx` erweitern.

## 4. Tipps an Chat-Wahlen und Grenz-Hilfen (design.md D7, D8)

- [ ] 4.1 Texte `tip.m2.chat`, `tip.m2.grenze`, `tip.m3.grenze` und `tip.m4.grenze` in `texts.ts` schreiben (ein Satz, nennt nur den Ort) und als `tip`-Effekt in `m2-auftrag`, `m2-grenze`, `m3-grenze` und `m4-grenze` eintragen. Alle kommen in `TIP_TARGET` → `chat`. Prüfen: Story-Test „an jeder Grenze ist ein Tipp mit Ziel Chat aktiv“.
- [ ] 4.2 Ende des Tipps auch beim Nach-vorn-Holen über die Taskleiste und wenn die Chat-App die Unterhaltung mit der wartenden Nachricht zeigt. Prüfen: UI-Tests „Chat schon offen, nach vorn holen → Tipp weg“ und „Chat offen, Grenze beginnt → Tipp endet nach Anzeige“.
- [ ] 4.3 Generischen Test „jeder Desktop-Tipp in `story.ts` hat genau ein Ziel in `TIP_TARGET` oder `TIP_TARGETS`“ schreiben. Er ersetzt den M4-spezifischen. Prüfen: Test grün und schlägt fehl, wenn man ein Ziel entfernt.
- [ ] 4.4 `hint.grenze`, `hint.grenze.m3` und `hint.grenze.m4` nach D8 umformulieren (M4 wörtlich wie in der Spec). `HintPanel` zeigt bei `NO_HINT_PUZZLES` „Chat öffnen“ und „Auftrag öffnen“. Prüfen: UI-Test je Grenze: Text nennt „NEON-Chat“, „Chat öffnen“ öffnet bzw. holt den Chat nach vorn, keine Hinweisstufe.
- [ ] 4.5 Lesebudget-Tests der Missionen 2 bis 4 laufen unverändert grün, da Tipps und Hilfen nicht zum Pflicht-Lesetext zählen. Prüfen: `npm test -- content`.

## 5. Aufgabenanzeige (Spec task-display, design.md D1–D3, D10, D12)

- [ ] 5.1 Beat-Feld `task` (Schlüssel oder Liste mit `if`) in `types.ts`, Funktion `currentTask(state)` mit `task.overlay` für Overlay-Beats und `task.end` nach dem letzten Beat, sowie `currentMission(state)` über `MISSIONS`. Prüfen: Unit-Tests für Schritt-Wechsel (`m2-grenze` nach „fragen“, `m4-schluessel` nach „Telefon“), Overlay und Ende.
- [ ] 5.2 Aufgabentexte `task.*` in `texts.ts` für alle Beats in user, admin und root nach design.md D2. Dazu `task.overlay`, `task.end` und der Prolog-Titel in `ui.ts`. Danach die Durchsicht durch das Lektorat (Gendern, Lesbarkeit für 10-Jährige). Prüfen: Inhaltstest „jeder Beat liefert in jedem Stil einen nicht leeren Text“.
- [ ] 5.3 Inhaltstests für Länge und Spoiler: höchstens 70 Zeichen, root höchstens 50, keine Wörter aus einer Spoiler-Liste je Mission (Passwortteile, Pfade, Shift-Wert, Schlüssel, Gerätenamen, Ausgang von Wahlen). `task.end` ohne „bald“ und „demnächst“. Prüfen: Tests grün und rot bei einem eingebauten Spoiler.
- [ ] 5.4 Komponente `TaskButton` mit Kurzform der Mission, gekürztem Text, `aria-expanded`, aufklappendem Feld (Missionstitel und vollständiger Text), Escape und Klick außerhalb zum Schließen und Fokus-Rückgabe. Ohne Animation beim Wechsel. Prüfen: UI-Tests per Tastatur, zugänglicher Name enthält den vollständigen Text.
- [ ] 5.5 Ansage „Neue Aufgabe: …“ über den `Announcer`, nicht beim ersten Rendern und nicht nach dem Laden, verzögert bis ein Overlay geschlossen ist. Prüfen: UI-Test mit Beat-Wechsel und mit Overlay.
- [ ] 5.6 Im Prolog die Leiste `.phone-bar` unter dem Smartphone mit `TaskButton` und dem Platz für die Hilfe, außerhalb von `.phone`. Prüfen: UI-Test „Prolog beginnt → Leiste zeigt ‚Prolog‘ und die Aufgabe zur Nachricht“.
- [ ] 5.7 Während eines Overlays ist die Anzeige nicht bedienbar (`inert` bzw. hinter dem Modal). Prüfen: Test „Abschluss-Overlay offen → Tab erreicht den Eintrag nicht“; nach dem Schließen des M4-Abschlusses zeigt die Anzeige `task.end`.

## 6. Taskleiste und Hilfe-Knopf (Spec fake-desktop „Aufbau der Taskleiste“, „Fensterknöpfe unterscheiden sich von Anzeigen“, „Aktives Fenster in der Taskleiste“, „Platz für ein App-Symbol“, hint-system; design.md D9, D10, D20)

- [ ] 6.1 Taskleiste in `Desktop.tsx` in vier Zonen ordnen (D20): Identität (Name, Geräte-Kennung, Rang als Anzeige), Aufgabe (`TaskButton`), Fenster (`nav` „Offene Fenster“, scrollt bei Bedarf), System (`.taskbar-system` mit Platz für Einstellungen und Hilfe). Jede Zone als Gruppe mit Namen aus `ui.ts`, Trenner per CSS. Prüfen: UI-Test auf Reihenfolge der Zonen, ihre zugänglichen Namen und „Leere Fensterzone: System bleibt rechts“.
- [ ] 6.2 `HintPanel` rendert den Knopf per Portal in `.taskbar-help` bzw. `.phone-bar`, mit Rückfall auf die feste Position ohne Platz. Panel und Angebote öffnen sich über dem Knopf. Escape und die Fokus-Rückgabe bleiben. Prüfen: bestehende Hilfe-Tests grün, neuer Test „Knopf liegt in der Taskleiste“ und „Szenenwechsel Smartphone → Desktop behält die Hilfe“.
- [ ] 6.3 Das Hilfe-Panel nennt oben die aktuelle Aufgabe, auch an den Grenzen. Prüfen: UI-Test „Port-Rätsel → Aufgabe steht über den Hinweisstufen“.
- [ ] 6.4 CSS: Grundklasse `.taskbar-item` (Höhe, Rundung, Schrift) und die Arten `.taskbar-status` (flach), `.taskbar-tool` (Rahmen) und `.taskbar-win` (Fläche, Rahmen, Symbolplatz, Balken unten bei `[aria-current]`, keine Transition); Hilfe mit Rahmen und Text in `--c-warn`; Zonen-Trenner; `.settings-btn` und `padding-right: 9rem` auf dem Desktop entfernen, Taskleiste `nowrap`, Aufgabentext mit Ellipse. Prüfen: `theme.test.ts` prüft gleiche `min-height`, Rang ohne Rahmen und Fläche, Fensterknopf mit beidem, Kontrast von `--c-warn` auf `--c-panel` und `--c-cyan` auf `--c-panel-2` ≥ 4,5:1 bzw. ≥ 3:1 für den Balken.
- [ ] 6.5 Platz-Test bei 1024 × 768, „Sehr groß“, Notebook-Rahmen und drei offenen Fenstern: Taskleiste einzeilig, Hilfe und Einstellungen innerhalb der Leiste; gekürzt wird in der Reihenfolge Aufgabentext, Geräte-Kennung, Fensterbeschriftungen (Symbol bleibt), Name, Rang und System nie. Prüfen: Test in `notebook.test.tsx` (Layout-Maße über gemockte Rechtecke) und Browser-Check in 13.2.
- [ ] 6.6 Fensterknöpfe: `AppIcon` in `src/ui/AppIcon.tsx` anlegen (falls `add-neon-optik` sie noch nicht hat), mit heutigem Symbol je App-ID, `aria-hidden`, feste Breite. Fensterknopf = `AppIcon` + Beschriftung, vorderes Fenster mit `aria-current="true"`. Prüfen: UI-Tests „Mail-Knopf heißt ‚Mail‘, Symbol ist aria-hidden“ und „nach vorn geholter Chat trägt als einziger `aria-current`“.
- [ ] 6.7 `SettingsButton` per Portal in `.taskbar-system` auf dem Desktop, sonst wie bisher oben rechts. Prüfen: UI-Test „Desktop: Einstellungen-Knopf in der Taskleiste, öffnet den Dialog, Fokus kehrt zurück“, Smartphone-Test unverändert grün.

## 7. Gelesen-Zustand im Chat (Spec attention-highlight „Gelesen-Zustand …“, „Im Chat leuchtet nur wirklich Neues“; design.md D13)

- [ ] 7.1 `ConvView` meldet gesehene Nachrichten per `IntersectionObserver` (Schwelle 0.5) nur bei fertig getippter Blase und vorderem Fenster bzw. offener Unterhaltung am Smartphone, mit Rückfall ohne Observer. `Window` gibt `active` an den Inhalt weiter. Prüfen: UI-Tests mit gemocktem Observer: „Chat hinten → bleibt ungelesen, Zahl 1“, „Chat vorn → sofort gelesen, keine Zahl“, „weggescrollt → ungelesen“.
- [ ] 7.2 Leuchten der Blasen nur beim Übergang ungelesen → gelesen, Klasse nach den drei Pulsen entfernen. Mit Effekte aus bzw. „Bewegung reduzieren“ statischer Rahmen bis zum Verlassen oder zur nächsten Nachricht, „neu“ für Screenreader. Prüfen: UI-Test „Chat bleibt offen, zehn Nachrichten nacheinander → nie mehr als die gerade neuen mit `attn`“, Test mit Effekte aus.
- [ ] 7.3 `useSeen.tsx`, `SeenProvider` und `seen.restore/reset` in `App.tsx` entfernen, ebenso die Tests darauf. Für das Smartphone (`Phone.tsx`, Benachrichtigung) gilt derselbe Gelesen-Zustand. Prüfen: `grep -rn useSeen src` leer, `npm test` grün, Test „Neuladen → gelesene Nachrichten leuchten nicht erneut“.
- [ ] 7.4 Zahl, Leuchten am Symbol und Chat-Menü nutzen ausschließlich `unreadCount` bzw. `unreadConvs`. Prüfen: Konsistenztest, der für jeden Beat im Story-Treiber vergleicht: Zahl am Symbol = Zahl leuchtender, noch ungelesener Blasen beim nächsten Öffnen.

## 8. Fragen an Nyx (Spec chat-free-text; design.md D14, D15)

- [ ] 8.1 Reine Logik `src/logic/ask.ts`: Normalisierung (klein, Umlaute, Wortgrenzen), Erkennung persönlicher Daten (≥ 5 Ziffern, „@“, Wortliste), Kategorien in fester Reihenfolge. Rückgabe ist nur Antwortschlüssel plus Variablen aus dem Spielstand, nie die Eingabe. Prüfen: Unit-Tests je Kategorie, Vorrang „persönliche Daten“ vor allem, Fehlalarm „Schülerzeitung“ bleibt freundlich, Rückgabe enthält die Eingabe nicht.
- [ ] 8.2 Inhalte in `src/content/de/ask.ts`: Schlüsselwortlisten und Antworten (Stand, Gruß, Dank, „Wer bist du?“, persönliche Daten, Treffen/Telefon/Foto/Alter, Zusätze `ask.<beatId>` für die drei Grenzen) in user, admin und root. In `ui.ts` Label, Hinweis am Feld, Platzhalter „Du hast Nyx etwas gefragt.“ und Senden-Knopf. Prüfen: Inhaltstest nach D15 (keine Fragen nach persönlichen Daten, keine Geheimhaltungs- oder Urteilswörter, keine Lösungswörter aus der Spoiler-Liste von 5.3), Didaktik-Review.
- [ ] 8.3 Eingabefeld in `ConvView` nur für `nyx`: Label, `aria-describedby` auf den Hinweis, `maxLength=200`, Enter sendet, leere Eingabe ignoriert, Fokus bleibt im Feld. Fragen und Antworten nur im lokalen Zustand mit Tipp-Animation, verworfen beim Verlassen. Prüfen: UI-Tests „Frage per Tastatur“, „kein Feld bei Ayla/Fake“, „nach Schließen und Öffnen weg“, „Antwort in der Live-Region“.
- [ ] 8.4 Datenschutz-Tests: „Zebra123Test“ senden, dann Spielstand (serialisiert), Export-Code und alle `localStorage`-Schlüssel durchsuchen → nicht enthalten. Spielstand vor/nach zehn Fragen gleich (ohne Zeitstempel). `grep dangerouslySetInnerHTML src` leer, `<b>` wird als Text gezeigt. Prüfen: Tests grün.
- [ ] 8.5 Stand-Antwort nutzt `currentTask` und verrät nicht mehr als die Aufgabe. Prüfen: Test über alle Beats in allen Stilen: Antwort enthält den Aufgabentext und kein Wort der Spoiler-Liste, im Stil user den Verweis auf „Hilfe“.

## 9. Eigenes vs. fremdes Gerät (Spec device-context, terminal; design.md D16)

- [ ] 9.1 `src/logic/device.ts` mit `currentDevice(state)` und `REMOTE_APPS`. Die UI liest den Verbindungszustand nur noch darüber. Prüfen: Unit-Tests „ohne remote → own“, „ag-pc → remote“. `grep -rn "state.remote" src/ui` findet nur noch Apps, die Rechnerdaten brauchen (Dateien, Terminal, Systemanzeige), nicht die Anzeige-Logik.
- [ ] 9.2 Geräte-Kennung in der Taskleiste (Text, Symbol, Kürzung nach dem Aufgabentext) mit Texten in `ui.ts`. Prüfen: UI-Tests M1 „Dein Notebook“, M2 „Verbunden mit ag-pc (Fernwartung)“, gekürzt bei 1024 × 768 „Sehr groß“ auf „ag-pc“, nie leer.
- [ ] 9.3 `.window.remote` für `REMOTE_APPS` bei Verbindung: Akzent an Titelleiste und doppelter Rahmen, Titel und zugänglicher Name „– auf <Rechner>“. Die Systemanzeige bekommt denselben Akzent. Prüfen: UI-Test „Terminal und Mail in M3: nur Terminal hat `remote` und den Zusatz“, „Terminal in M1 ohne `remote`“.
- [ ] 9.4 Token `--c-remote` festlegen (UX) und den Rechnernamen im Prompt darin einfärben. Prüfen: `theme.test.ts` mit Kontrast ≥ 3:1 als Rahmen und ≥ 4,5:1 als Text gegen Taskleiste, Titelleiste, Terminal und alle Hintergründe, Farbabstand zu `--c-attn`, `--c-warn` und `--c-danger`, keine Animation an `.remote`.
- [ ] 9.5 Ansage beim Wechsel von `currentDevice` über den `Announcer`, nicht beim Laden. Prüfen: UI-Test „Auftrag M3 annehmen → einmal ‚Verbunden mit kiste-pc (Fernwartung)‘“, „Neuladen → keine Ansage, Anzeige stimmt“.
- [ ] 9.6 Kurze Notiz zur Schnittstelle (`currentDevice`, `REMOTE_APPS`, Erweiterung um Zwischenzustände) als Kommentar in `device.ts` und Hinweis an die Session von `add-anmeldung-fremde-geraete` über den Orchestrator. Prüfen: Kommentar vorhanden.

## 10. Bericht als Mail (Spec report-mail, save-system; design.md D17)

- [ ] 10.1 Feld `sentReports` (nur Bericht- und Options-IDs) in `types.ts`, Aktion `reportSent`, `normalize` verwirft Unbekanntes und begrenzt die Länge. Prüfen: Engine-Tests „reportSent speichert genau die IDs“, „unbekannte ID wird beim Laden verworfen“, Export/Import enthält sie.
- [ ] 10.2 Migration v9 → v10 um gesendete Berichte erweitern (Vorbelegung, Antwort-Mail gelesen, Auslassen vor `start.direct:mN`). Dazu eine zweite Fixture `saveV9M3.ts` vom Anfang von Mission 3 (Berichte M1 und M2 gesendet). Prüfen: Tests „saveV9M3 → Gesendet mit M1 und M2, Antwort Demir gelesen“, „Direkteinstieg-Stand → Gesendet leer“.
- [ ] 10.3 Inhalte: Antworttexte aus `reports.ts` als Mails `reply-ag`, `reply-kiste` und `reply-botschaften` nach `mails.ts` (Betreff ≤ 6 Wörter), `addMail` in den `on`-Handlern `report.sent:<id>` der Bericht-Beats, Bausteine `mail.sent.*`, Zusatz „Die Antwort kommt per Mail.“ in den `done`-Texten. Prüfen: Lesebudget-Tests M2 bis M4 grün mit Betreffzeilen, Story-Test „nach report.sent:kiste steht reply-kiste im Posteingang“.
- [ ] 10.4 Bericht-App: Mail-Kopf (An, Betreff), Knopf „Bericht senden“, beim Erfolg `reportSent(id, checked)` zusätzlich zum bisherigen `emit`. Die Antwortblase entfällt. Prüfen: UI-Tests „abgewählter vorbelegter Punkt fehlt in Gesendet“, „keine Antwortblase mehr im Bericht-Fenster“, bestehende Bericht-Tests angepasst.
- [ ] 10.5 Mail-App: Reiter „Gesendet“ (Tastatur wie die übrigen Reiter, Leertext, neueste zuerst, schreibgeschützt), `sentReportMail` als reine Funktion. Gesendetes zählt nicht für Zahl, „Neu“ und `attn`. Prüfen: Unit-Test `sentReportMail` (Abschnitte, Labels, Gruß mit Name, kein Freitext); UI-Tests „Gesendet nach M2 zeigt zwei Berichte“, „Senden erzeugt keine Zahl“, „Antwort erzeugt Zahl 1“.
- [ ] 10.6 Direkteinstieg: Für jede Mission der Auswahl ist „Gesendet“ leer, und es gibt keine Antwort-Mail früherer Missionen. Prüfen: generischer Test über `MISSIONS`.

## 11. Pinnwand nach Missionen (Spec clue-board, save-system; design.md D18)

- [ ] 11.1 Pflichtfeld `mission` an jeder `ClueDef` in `clues.ts`. Prüfen: Inhaltstest „jede Karte hat eine Mission“ und „jeder `clue`-Effekt bzw. jede sammelbare Stelle einer Mission legt nur Karten dieser Mission an“.
- [ ] 11.2 `cluesSeen` in `types.ts`, Spielstand v10, Aktion `seeClues(n)` (nur Maximum), `normalize` und Migration (`cluesSeen = clues.length`). Prüfen: Engine-Tests, Migrationstest „v9 mit fünf Karten → nichts neu“, Neuladen-Test „neue Karte bleibt neu“.
- [ ] 11.3 Gruppen in `Pinnwand.tsx` über eine gemeinsame Komponente `MissionGroup` (`<details>`/`<summary>`, auch für den Chat in 12.4), Überschrift mit Zahl und ggf. „Neu“, leere Gruppen ausgeblendet außer der aktuellen („Noch keine Hinweise“), beim Öffnen nur die aktuelle Mission auf, Zustand nicht gespeichert. Texte in `ui.ts`. Prüfen: UI-Tests „M3 zeigt M1 bis M3, nur M3 offen“, „Enter klappt auf“, „nach Schließen und Öffnen wieder Standard“, `localStorage` enthält keinen Zuklapp-Zustand.
- [ ] 11.4 Neu-Markierung: Karten ab `cluesSeen` tragen „Neu“, gesehen per Sichtbarkeit (gemeinsame Logik mit 7.1), Leuchten nur beim Übergang, „Neu“ am Pinnwand-Symbol ohne `attn`. Prüfen: UI-Tests „Krümel gesammelt → Symbol Neu, kein attn“, „Pinnwand öffnen → Karte pulsiert, danach nicht neu“, „neue Karte in zugeklappter Gruppe → Überschrift Neu“.
- [ ] 11.5 Direkteinstieg: Für jede Mission der Auswahl zeigt die Pinnwand nur die Gruppe der gewählten Mission. Prüfen: generischer Test über `MISSIONS`.

## 12. Lesbarer Chat (Spec chat-presentation, game-settings, missions/prolog, fake-desktop; design.md D19)

- [ ] 12.1 `beatOfMessage(textId)` aus `BEATS`, doppelt genutzte `textId`s eindeutig machen. Prüfen: Inhaltstest „jede Nachrichten-`textId` liegt in genau einem Beat“, Unit-Test für Mission und Zeit einer Nachricht.
- [ ] 12.2 Beat-Feld `time` für alle Beats mit Nachrichten nach D19. Prüfen: Inhaltstest „jeder Beat mit Nachricht hat `time`, Zeit steigt innerhalb einer Mission monoton“, Lesebudget-Tests unverändert grün.
- [ ] 12.3 `people.ts` mit Avatar und Farbe je Figur (Fake = Nyx), Inline-SVG-Komponente `Avatar`, Farb-Tokens in `styles.css`. Prüfen: `theme.test.ts` mit Kontrast ≥ 4,5:1, ΔE ≥ 15 paarweise unter drei Farbfehlsichtigkeits-Simulationen, Abstand zu den Reizfarben; Test „keine externen Bild-URLs“.
- [ ] 12.4 Chat-Verlauf: Gruppierung je Person, `sr-only`-Name je Blase, Zeit-Trennzeilen, Missionsabschnitte über die gemeinsame `MissionGroup`-Komponente (mit 11.3 zusammengeführt). Prüfen: UI-Tests „zwei Nyx-Nachrichten → ein Kopf, zwei sr-Namen“, „Trennzeile Tag/Uhrzeit bei Wechsel“, „Mission 3: frühere zu, M3 offen, Überschriften `h3`“, „offene Wahl nie zugeklappt“.
- [ ] 12.5 Kopfzeile mit Avatar-Reihe, aufklappbar mit Prüfcodes und „Auf der Teamseite prüfen“. Prüfen: UI-Test „Kiwi prüfen öffnet neon-team“; bestehende Profil-Tests angepasst.
- [ ] 12.6 Einstellungen `avatar` und `color` (IDs, Standard `initial` und Standardfarbe), `normalize`, Migration, Export. Auswahl als Radiogruppen in `NameForm` (vorausgewählt) und `Settings.tsx`. Texte in `ui.ts`. Prüfen: Tests „Pfeiltasten wählen Avatar“, „Einstellungen ändern Farbe sofort“, „Export/Import behält Wahl“, „unbekannte ID → Standard“, „Direkteinstieg ohne Wahl → Standard“.

## 13. Integration und Abnahme

- [ ] 13.1 `npm test` und `npm run build` grün, `openspec validate add-orientierung-und-hinweise --strict` ohne Befund.
- [ ] 13.2 Browser-Check in den Stilen user und admin, nur mit Tastatur: Prolog-Start, Chat lange offen lassen (nur Neues leuchtet), Fragen an Nyx inkl. Telefonnummer und „treffen“, Geräte-Kennung und Fern-Fenster in M1 bis M4, Bericht in M2 abschicken und unter „Gesendet“ wiederfinden, Antwort-Mail, Chat mit Avataren, Zeit- und Missionstrennern sowie zugeklappten früheren Missionen in M3 (auch mit Screenreader-Sprung über Überschriften), Avatar- und Farbwahl im Prolog und in den Einstellungen, Pinnwand-Gruppen in M3 (auf- und zuklappen, neue Karte in zugeklappter Gruppe), M2 bis zur Grenze (Tipp, Chat-Zahl, Hilfe mit „Chat öffnen“), M3-Grenze, M4-Grenze (Mail-Zahl 1 und Tipp auf den Chat), Neuladen mitten in M2 (ein leuchtendes Symbol, gleiche Zahlen), 1024 × 768 „Sehr groß“, Effekte aus und „Bewegung reduzieren“. Notiz in `docs/playtest.md`, Screenshots der Taskleiste in den Review-Bericht.
- [ ] 13.3 Code-Review, Lektorat-, Didaktik/Jugendschutz- und Security-Review (Freitext, Speicherung) auf dem Diff, die Befunde nach Muss/Soll/Kann behoben. Prüfen: Bericht `docs/reviews/<datum>-review-orientierung.md` liegt vor.

## Workflow follow-up

- Nach dem Merge den Change archivieren (`openspec archive add-orientierung-und-hinweise`) und `docs/ARBEITSWEISE.md` (Zwischenstand, Spielstand v10) aktualisieren.
- Der Kinder-Playtest prüft zusätzlich, ob die Aufgabenanzeige ohne Erklärung gefunden wird.
