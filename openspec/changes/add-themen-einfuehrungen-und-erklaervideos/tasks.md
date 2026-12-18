Aufwand grob, für eine Developer-Session mit Tests zuerst: Schritt 1 etwa 1,5 Tage, Schritt 2 etwa 2 Tage, Schritt 3 bis 6 je etwa 1–1,5 Tage einschließlich fachlicher Prüfung und Didaktik-Abnahme. Reviews (Code, Lektorat, UX/Barrierefreiheit, Security) kommen hinzu. Jeder Schritt ist ein eigener Branch und einzeln mergebar.

## 0. Vor dem Start (Orchestrator)

- [x] 0.1 Fragen F1–F9 entschieden (2026-12-18, alle nach Empfehlung) und in design.md „Entscheidungen (2026-12-18)“ eingetragen
- [ ] 0.2 Nachtrag in `docs/ENTSCHEIDUNGEN.md`: F1–F9 und der Wunsch „allgemeine Themen mit Metapher, Wo der Vergleich hinkt, ein Bild je Begriff“
- [ ] 0.3 Didaktik-Blick auf D4 (Inhalt der Karten), D5 (Spoiler-Schutz), D15 (Bilderliste) und D16 (Themen und Metaphern der Videos) vor Schritt 1

## 1. Schritt 1: Einführungen, Handbuch „Terminal“, Bilderliste (≈ 1,5 Tage)

- [ ] 1.1 Prüfen, dass `persistence.ts` Chat-Nachrichten nur über `textKey` prüft und neue Schlüssel `intro.*` ohne Versionswechsel lädt (Test mit gespeicherter Nachricht `intro.terminal`)
- [ ] 1.2 Tests zuerst: `src/content/intros.content.test.ts` mit Schrittzahl 3–4, ≤ 2 Sätze, Wortgrenzen admin 25 / user 18, Karte ≤ 80 Wörter (admin), Titel ≤ 5 Wörter, Doppelpunkt-Gendern wo Personen genannt werden, Spoiler-Suche (`-a`, „versteckt“, Namen mit Punkt, `.skingen`), Terminal-Karte nur mit Befehlen aus Mission 1, Netzwerk-Karte ohne Adressen/Einstellungen aus `kiste.ts`, Verschlüsselungs-Karte ohne `NOTE_SHIFT`, `GRUSS_SHIFT`, Notiz-/Grußwörter und Schlüssel
- [ ] 1.3 `src/content/de/intros.ts` mit `INTROS` und `introByText` nach D3, Texte nach D4 in drei Fassungen, Kartentitel `intro.*` in `texts.ts`
- [ ] 1.4 `src/ui/IntroCard.tsx`: im Stil user aufgeklappt, in admin/root zugeklappt (D2, F2), Zurück/Weiter, „Schritt n von m“ mit `aria-live="polite"`, Chips im Stil user über den bestehenden Terminal-Vorschlagsweg (`requestOpenApp`/`onTerminalSuggest`), kein Fokuswechsel beim Erscheinen. `Chat.tsx` rendert die Karte bei `introByText(m.textId)`. Tests: Stilwechsel, Tastatur, Fokus bleibt im Terminal, nichts wird gespeichert
- [ ] 1.5 `story.ts`: Nachricht `intro.terminal` nach `nyx.terminal` in `m12-whoami`, `intro.dateien` nach `raptor.m2.hello`, `intro.netzwerk` nach `pixel.m3.hello`, `intro.verschluesselung` nach `kiwi.m4.hello`. Story-Tests: Karte erscheint, `until` unverändert, Direkteinstieg M2–M4 zeigt die Themen-Karte, `DirectIntro.tsx` unverändert (F7)
- [ ] 1.6 Handbuch-Eintrag `terminal` nach D7 in `handbook.ts` (vor `dateien-pfade`), `unlockHandbook` in `m12-whoami`, Startprofile M2–M4 in `missions.ts`, Ableitung beim Laden alter Stände (`whoami` frei → `terminal` frei, ohne Versionswechsel). Tests: Zählung „x von 18“ in `ui.test.tsx` und `encyclopedia.test.tsx` bewusst umstellen, Spoiler-Suche auch über diesen Eintrag
- [ ] 1.7 `nyx.terminal` neu fassen (D4, admin ≤ 25 Wörter), user/root analog
- [ ] 1.8 Terminal: `term.welcome` neu, Fußzeile `term.help.footer` nur nach `help` ohne Argument (D8). Tests in `terminal.test.ts`: Fußzeile genau einmal, nicht nach `help ls`, keine Option darin
- [ ] 1.9 Lesebudgets (F1): Kartentitel und Fußzeile mitzählen (Hilfsfunktionen in `src/test/budget.ts` prüfen), danach kürzt das Lektorat in M2–M4 je so viel, dass ≤ 900 bleibt (Kandidaten: doppelte Prüfcode-Sätze `nyx.m2.raptor`/`raptor.m2.hello`, `nyx.m3.pixel`, `nyx.m4.kiwi`; Tipps `tip.m*.chat`). M1 mit neuem `nyx.terminal` ≤ 900. Werte vorher/nachher notieren
- [ ] 1.10 `styles.css`: Karte im Chat (Abstand, Rahmen in Panel-Farbe, kein `attn`, kein Glow, `forced-colors`), Platz bei 1024 × 768 „Sehr groß“
- [ ] 1.11 `src/content/de/metaphern.ts` nach D15 (Begriff, verbindliches Bild, ausgeschlossene Bilder) und `src/content/metaphern.content.test.ts`: Satzsuche über Lexikon, Handbuch, Hinweise, Karten (später auch Videos), kleine begründete Ausnahmeliste
- [ ] 1.12 Router-Bild angleichen (D15-Befund): Handbuch `ip-router` (Kernsatz „Tür zum Internet“), Hinweisstufe 3 von `where` (`texts.ts`, „Der Router ist die Tür zum Internet“), Lexikon `ip-dns` (Gateway „Tür nach draußen“) auf das Postamt umformulieren. Prüfen, dass kein Lesebudget sich ändert oder es ≤ 900 bleibt, Lexikon-Lektoratsregeln einhalten
- [ ] 1.13 `npm test`, `npm run build`, Code-Review, Lektorat (Ton Nyx, 10-Jährige), Browser-Check: M1 bis `whoami` in user/admin/root nur mit Tastatur, Direkteinstieg M2/M3/M4, Versteck-Rätsel ohne Hinweis lösbar über `help ls`. Befunde nach `docs/reviews/`

## 2. Schritt 2: Player und Video „Terminal: Mit dem Computer in Befehlen sprechen“ (≈ 2 Tage)

- [ ] 2.1 Tests zuerst: `src/content/videos.content.test.ts` (Gesamtdauer 30–90 s, Szenendauer ≥ 1500 + 600 × Wörter und ≤ 15 s, Untertitel ≤ 25 Wörter, keine `[[…]]`, Rollenfolge `konzept` → genau ein `hinkt` → optional `spiel` (D16), jedes Bild aus `metaphors` in den Konzept-Szenen genannt, keine Figurennamen aus `people.ts` (F5), Spoiler-Suche wie 1.2, Spielteil des Videos „Terminal“ nur mit Befehlen aus Mission 1). Videos in den Bilder-Test aus 1.11 aufnehmen
- [ ] 2.2 `src/content/de/videos.ts` mit Typen nach D11 und dem Video „Terminal“ (etwa 8 Szenen, etwa 60–70 s): Konzept mit der Metapher „Bestellung am Schalter“ (kurz und genau sagen, was man will, Antwort kommt zurück; Befehl, Option, Hilfe), „Wo der Vergleich hinkt“ (der Computer nimmt jedes Zeichen wörtlich), dann Spielteil: `whoami`, `help`, `help whoami`, Tab ergänzt `wh` zu `whoami`, Pfeil hoch, Tippfehler `whoamu` mit „Meintest du“. Player-Texte `video.*` in `ui.ts`
- [ ] 2.3 `src/ui/explainer/clock.ts`: Taktgeber (rAF, ≤ 30 Bilder/s, `elapsed`, Szene und `progress` als reine Funktion von `elapsed`), Tests mit Fake-Timern: Pause hält an, Zurück/Weiter springen an Szenenanfang, Wiederholen, Ende hält an
- [ ] 2.4 `src/ui/explainer/TerminalScene.tsx` (tippt Zeichen für Zeichen mit namenlosem Cursor ≤ 1 Hz, Endbild bei `progress = 1`) und `BoardScene.tsx` (ruhige Text-Tafel für Konzept- und „Hinkt“-Szenen). Tests bei `progress` 0, 0,5, 1
- [ ] 2.5 `src/ui/explainer/Player.tsx` nach D12: Standbild + „Abspielen“, Knöpfe mit „Wiederholen“ immer sichtbar an fester Position (F4), „Szene n von m · 0:18 / 1:05“, Untertitel unter der Bühne (Bühne `aria-hidden`), Live-Ansage nur beim Blättern, „Alles als Text“, Auto-Pause bei `visibilitychange`, Fensterwechsel, Minimieren und Unmount, Bildfolge-Modus bei `effects === false` oder `prefers-reduced-motion`
- [ ] 2.6 `Handbook.tsx`: Feld `video` am Eintrag, Knopf „Video ansehen (Dauer)“, Player im Eintrag. Eintrag `terminal` bekommt `video: 'terminal'`. Tests: Knopf nur bei Einträgen mit Video, Zählung unverändert
- [ ] 2.7 Brücke aus der Terminal-Karte (D9): Knopf „Video im Handbuch (Dauer)“ im letzten Schritt, öffnet Handbuch beim Eintrag, Fokus auf „Abspielen“, startet nichts. Test
- [ ] 2.8 `styles.css`: Bühne mit `viewBox` und Container-Einheiten, Übergänge nur `transform`/`opacity`, `.no-effects` und `prefers-reduced-motion` ohne Bewegung, `forced-colors`. CSS-Tests: keine Keyframes mit mehr als 3 Wechseln pro Sekunde, Cursor-Animation ≥ 1 s, kein `@import`/`url(` mit Schema
- [ ] 2.9 CSP-Test unverändert grün (kein Ton, F6), `dist/` ohne neue Dateiarten (keine Video-, Audio- oder Font-Dateien), Bündelgröße vorher/nachher notieren (Ziel: + ≤ 12 KB)
- [ ] 2.10 Fachliche Prüfung der Szenentexte (stimmt die Vereinfachung?) und Abnahme durch das Didaktik-Review (verständlich für 10-Jährige, Metapher trägt, „Wo der Vergleich hinkt“ räumt Fehlvorstellungen aus, Gendern, keine Figur). Befunde und Abnahme in `docs/reviews/`
- [ ] 2.11 Browser-Check im gebauten Spiel: Abspielen, Pause, Sprünge, Tab wechseln, Fenster minimieren, Effekte aus (Bildfolge), 1024 × 768 in drei Schriftgrößen, nur Tastatur, Konsole ohne CSP-Meldung, keine Netzwerkanfragen. UX- und Barrierefreiheits-Blick, Code-Review

## 3. Video „Wie Dateien und Ordner aufgebaut sind“ (≈ 1 Tag)

- [ ] 3.1 `TreeScene.tsx` (Schrank mit Schubladen wird zum Ordnerbaum, Pfad als Wegbeschreibung leuchtet ruhig) mit Tests bei `progress` 0/0,5/1
- [ ] 3.2 Video `dateien` nach D16: Konzept Dateisystem, Baum, Pfad mit der Metapher Schrank und Schubladen, eigener Beispielbaum (etwa /home/nova mit Musik, Schule, Fotos); „Wo der Vergleich hinkt“ (Ordner kosten keinen Platz, eine Datei in zwei Ordnern ist eine Kopie); Spielteil `pwd`/`ls`/`cd`/`cat`, Optionen nur als Platzhalter-Syntax (F3), ohne versteckte Einträge. Am Eintrag `dateien-pfade`, Brücke in der Karte `dateien`
- [ ] 3.3 Inhalts-, Bilder- und Spoiler-Tests grün, fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 4. Video „Wie das Internet Nachrichten zustellt“ (≈ 1–1,5 Tage)

- [ ] 4.1 `PacketScene.tsx` (Häuser mit Hausnummern, Postamt, nummerierte Postkarten wandern über mehrere Postämter, Echo zurück) mit Tests
- [ ] 4.2 Video `internet` nach D16: Netz als Postsystem, IP-Adresse als Hausnummer, Router als Postamt, Datenpakete als nummerierte Postkarten, die getrennt reisen und am Ziel wieder sortiert werden; „Wo der Vergleich hinkt“ (Millisekunden statt Tage, Postkarten sind lesbar, darum Verschlüsselung); Spielteil `ipconfig`, `ping` als Echo, „nur mit Erlaubnis“. Adressen aus 192.0.2.0/24 bzw. 198.51.100.0/24. Am Eintrag `ip-router`, Brücke in der Karte `netzwerk`
- [ ] 4.3 Inhalts-, Bilder- und Spoiler-Tests (keine Adresse, kein Port, keine Einstellung aus `kiste.ts`), fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 5. Video „DNS und Ports“ (≈ 1,5 Tage)

- [ ] 5.1 `BookScene.tsx` (Telefonbuch: Name nachschlagen, Nummer kommt zurück) und `HouseScene.tsx` (Haus mit nummerierten Türen, an jeder Tür ein Dienst) mit Tests
- [ ] 5.2 Video `dns-ports` nach D16: DNS als Telefonbuch, das Namen in Hausnummern übersetzt; Ports als nummerierte Türen eines Hauses, hinter jeder ein Dienst; „Wo der Vergleich hinkt“ (viele Telefonbücher, die sich Antworten merken; eine offene Tür heißt nicht, dass man eintreten darf, Kodex: nur mit Erlaubnis); Spielteil höchstens `nslookup` mit Namen aus `.example`. Kein falscher DNS-Eintrag, keine Portnummer und kein Gerät aus Mission 3. Am Eintrag `dns`, ohne Karte
- [ ] 5.3 Inhalts-, Bilder- und Spoiler-Tests (gegen `kiste.ts` und die Rätsel `ports` und `dns`), fachliche Prüfung, Didaktik-Abnahme (Rechtsrahmen bei Ports, § 202a-Bezug wie im Lexikon), Browser-Check, Code-Review

## 6. Video „Geheimschrift und Schlüssel“ (≈ 1 Tag)

- [ ] 6.1 `WheelScene.tsx` (zwei Ringe, äußerer dreht sich um `shift`, Buchstaben-Paare) mit Tests
- [ ] 6.2 Video `geheimschrift` nach D16: Geheimschrift unter Freund:innen, Caesar-Scheibe, der Schlüssel als das, was nur die Eingeweihten kennen; eigenes Beispielwort und eine Verschiebung ungleich `NOTE_SHIFT`/`GRUSS_SHIFT`; „Wo der Vergleich hinkt“ (Caesar ist in Sekunden geknackt, heute rechnen Computer mit riesigen Schlüsseln); Spielteil Kryptolabor und `caesar`. Am Eintrag `caesar`, Brücke in der Karte `verschluesselung`. Falls Prüfsummen vorkommen, nur als Fingerabdruck (D15)
- [ ] 6.3 Inhalts-, Bilder- und Spoiler-Tests gegen `uebergabe.ts`, fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 7. Abschluss

- [ ] 7.1 Abbildungen in den Karten (D1) aus dem Szenen-Baukasten ergänzen, sobald die jeweilige Szenenart existiert (Endbild, statisch)
- [ ] 7.2 `docs/ARBEITSWEISE.md` Zwischenstand, Liste für den Kinder-Playtest ergänzen: Wird die Karte geöffnet? Findet ein Kind `help ls` ohne Hinweisstufe? Werden Videos freiwillig angesehen und verstanden? Bleiben aus den Metaphern falsche Vorstellungen hängen (kurz nachfragen)? VoiceOver-Stichprobe Player
- [ ] 7.3 Change archivieren, Specs `topic-intros` und `explainer-videos` nach `openspec/specs` übernehmen

## 8. Kann (nach Entscheidung bzw. Playtest)

- [ ] 8.1 Weitere Karten (Prozesse, Passwort-Manager, Phishing) erst nach dem Kinder-Playtest entscheiden (F8)
- [ ] 8.2 Video „Versteckte Dateien“ nach dem Aha, als Fortsetzung des Schrank-Bilds (F9)
