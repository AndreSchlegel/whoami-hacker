Aufwand grob, für Developer-Session mit Tests zuerst, ohne Reviews: Schritt 1 etwa 1–1,5 Tage, Schritt 2 etwa 1,5–2 Tage, Schritt 3–5 je etwa 0,5–1 Tag. Jeder Schritt ist ein eigener Branch und einzeln mergebar.

## 0. Vor dem Start (Orchestrator)

- [ ] 0.1 Offene Fragen F1–F9 aus design.md entscheiden lassen oder nach Empfehlung festlegen, in `docs/ENTSCHEIDUNGEN.md` als Nachtrag eintragen, design.md anpassen
- [ ] 0.2 Didaktik-Blick auf D4 (Inhalt der Karten) und D5 (Spoiler-Schutz) vor Schritt 1, Grooming-Leitplanken bei F5

## 1. Schritt 1: Einführungen und Handbuch „Terminal“ (≈ 1–1,5 Tage)

- [ ] 1.1 Prüfen, dass `persistence.ts` Chat-Nachrichten nur über `textKey` prüft und neue Schlüssel `intro.*` ohne Versionswechsel lädt (Test mit gespeicherter Nachricht `intro.terminal`)
- [ ] 1.2 Tests zuerst: `src/content/intros.content.test.ts` mit Schrittzahl 3–4, ≤ 2 Sätze, Wortgrenzen admin 25 / user 18, Karte ≤ 80 Wörter (admin), Titel ≤ 5 Wörter, Doppelpunkt-Gendern wo Personen genannt werden, Spoiler-Suche (`-a`, „versteckt“, Namen mit Punkt, `.skingen`), Terminal-Karte nur mit Befehlen aus Mission 1, Netzwerk-Karte ohne Adressen/Einstellungen aus `kiste.ts`, Verschlüsselungs-Karte ohne `NOTE_SHIFT`, `GRUSS_SHIFT`, Notiz-/Grußwörter und Schlüssel
- [ ] 1.3 `src/content/de/intros.ts` mit `INTROS` und `introByText` nach D3, Texte nach D4 in drei Fassungen, Kartentitel `intro.*` in `texts.ts`
- [ ] 1.4 `src/ui/IntroCard.tsx`: zugeklappt/aufgeklappt nach Stil (D2), Zurück/Weiter, „Schritt n von m“ mit `aria-live="polite"`, Chips im Stil user über den bestehenden Terminal-Vorschlagsweg (`requestOpenApp`/`onTerminalSuggest`), kein Fokuswechsel beim Erscheinen. `Chat.tsx` rendert die Karte bei `introByText(m.textId)`. Tests: Stilwechsel, Tastatur, Fokus bleibt im Terminal, nichts wird gespeichert
- [ ] 1.5 `story.ts`: Nachricht `intro.terminal` nach `nyx.terminal` in `m12-whoami`, `intro.dateien` nach `raptor.m2.hello`, `intro.netzwerk` nach `pixel.m3.hello`, `intro.verschluesselung` nach `kiwi.m4.hello`. Story-Tests: Karte erscheint, `until` unverändert, Direkteinstieg M2–M4 zeigt die Themen-Karte
- [ ] 1.6 Handbuch-Eintrag `terminal` nach D7 in `handbook.ts` (vor `dateien-pfade`), `unlockHandbook` in `m12-whoami`, Startprofile M2–M4 in `missions.ts`, Ableitung beim Laden alter Stände (`whoami` frei → `terminal` frei, ohne Versionswechsel). Tests: Zählung „x von 18“ in `ui.test.tsx` und `encyclopedia.test.tsx` bewusst umstellen, Spoiler-Suche auch über diesen Eintrag
- [ ] 1.7 `nyx.terminal` neu fassen (D4, admin ≤ 25 Wörter), user/root analog
- [ ] 1.8 Terminal: `term.welcome` neu, Fußzeile `term.help.footer` nur nach `help` ohne Argument (D8). Tests in `terminal.test.ts`: Fußzeile genau einmal, nicht nach `help ls`, keine Option darin
- [ ] 1.9 Lesebudgets: Kartentitel und Fußzeile mitzählen (Hilfsfunktionen in `src/test/budget.ts` prüfen), danach Lektorat kürzt in M2–M4 je so viel, dass ≤ 900 bleibt (Kandidaten: doppelte Prüfcode-Sätze `nyx.m2.raptor`/`raptor.m2.hello`, `nyx.m3.pixel`, `nyx.m4.kiwi`; Tipps `tip.m*.chat`). M1 mit neuem `nyx.terminal` ≤ 900. Werte vorher/nachher notieren
- [ ] 1.10 `styles.css`: Karte im Chat (Abstand, Rahmen in Panel-Farbe, kein `attn`, kein Glow, `forced-colors`), Platz bei 1024 × 768 „Sehr groß“
- [ ] 1.11 `npm test`, `npm run build`, Code-Review, Lektorat (Ton Nyx, 10-Jährige), Browser-Check: M1 bis `whoami` in user/admin/root nur mit Tastatur, Direkteinstieg M2/M3/M4, Versteck-Rätsel ohne Hinweis lösbar über `help ls`. Befunde nach `docs/reviews/`

## 2. Schritt 2: Player und Video „Terminal“ (≈ 1,5–2 Tage)

- [ ] 2.1 Tests zuerst: `src/content/videos.content.test.ts` (Gesamtdauer 30–90 s, Szenendauer ≥ 1500 + 600 × Wörter und ≤ 15 s, Untertitel ≤ 25 Wörter, keine `[[…]]`, Spoiler-Suche wie 1.2, Video „Terminal“ nur mit Befehlen aus Mission 1)
- [ ] 2.2 `src/content/de/videos.ts` mit Typen nach D11 und dem Video „Terminal“ (etwa 7 Szenen, etwa 60 s: Prompt, `whoami`, `help`, `help whoami`, Tab ergänzt `wh` zu `whoami`, Pfeil hoch, Tippfehler `whoamu` mit „Meintest du“, Schluss). Player-Texte `video.*` in `ui.ts`
- [ ] 2.3 `src/ui/explainer/clock.ts`: Taktgeber (rAF, ≤ 30 Bilder/s, `elapsed`, Szene und `progress` als reine Funktion von `elapsed`), Tests mit Fake-Timern: Pause hält an, Zurück/Weiter springen an Szenenanfang, Wiederholen, Ende hält an
- [ ] 2.4 `src/ui/explainer/TerminalScene.tsx`: reine Renderfunktion `(picture, progress)`, tippt Zeichen für Zeichen, Cursor ≤ 1 Hz, Endbild bei `progress = 1`. Snapshot-freie Tests: bei 0, 0,5, 1 die erwarteten Zeichen
- [ ] 2.5 `src/ui/explainer/Player.tsx` nach D12: Standbild + „Abspielen“, Knöpfe, „Szene n von m · 0:18 / 1:05“, Untertitel unter der Bühne (Bühne `aria-hidden`), Live-Ansage nur beim Blättern, „Alles als Text“, Auto-Pause bei `visibilitychange`, Fensterwechsel, Minimieren und Unmount, Bildfolge-Modus bei `effects === false` oder `prefers-reduced-motion`
- [ ] 2.6 `Handbook.tsx`: Feld `video` am Eintrag, Knopf „Video ansehen (Dauer)“, Player im Eintrag. Eintrag `terminal` bekommt `video: 'terminal'`. Tests: Knopf nur bei Einträgen mit Video, Zählung unverändert
- [ ] 2.7 Brücke aus der Terminal-Karte (D9): Knopf „Video im Handbuch (1:05)“ im letzten Schritt, öffnet Handbuch beim Eintrag, Fokus auf „Abspielen“, startet nichts. Test
- [ ] 2.8 `styles.css`: Bühne mit `viewBox` und Container-Einheiten, Übergänge nur `transform`/`opacity`, `.no-effects` und `prefers-reduced-motion` ohne Bewegung, `forced-colors`. CSS-Tests: keine Keyframes mit mehr als 3 Wechseln pro Sekunde, Cursor-Animation ≥ 1 s, kein `@import`/`url(` mit Schema
- [ ] 2.9 CSP-Test unverändert grün, `dist/` ohne neue Dateiarten (keine Video-, Audio- oder Font-Dateien), Bündelgröße vorher/nachher notieren (Ziel: + ≤ 12 KB)
- [ ] 2.10 Browser-Check im gebauten Spiel: Abspielen, Pause, Sprünge, Tab wechseln, Fenster minimieren, Effekte aus (Bildfolge), 1024 × 768 in drei Schriftgrößen, nur Tastatur, Konsole ohne CSP-Meldung, keine Netzwerkanfragen. UX- und Barrierefreiheits-Blick, Code-Review, Befunde nach `docs/reviews/`

## 3. Video „Dateien und Ordner“ (≈ 0,5–1 Tag)

- [ ] 3.1 `TreeScene.tsx` (Ordnerbaum klappt auf, Pfad leuchtet ruhig) mit Tests bei `progress` 0/0,5/1
- [ ] 3.2 Video `dateien` in `videos.ts` mit eigenem Beispielbaum (etwa /home/nova mit Musik, Schule, Fotos), `pwd`/`ls`/`cd`/`cat` im Mini-Terminal daneben, Optionen nur als Platzhalter-Syntax (F3), ohne versteckte Einträge. Am Eintrag `dateien-pfade`, Brücke in der Karte `dateien`
- [ ] 3.3 Inhalts- und Spoiler-Tests grün, Browser-Check, Review

## 4. Video „Netzwerk“ (≈ 0,5–1 Tag)

- [ ] 4.1 `PacketScene.tsx` (Geräte, Router, Paket wandert hin und optional zurück) mit Tests
- [ ] 4.2 Video `netzwerk` mit Adressen aus 192.0.2.0/24 bzw. 198.51.100.0/24, `ipconfig` und `ping` als Echo, Satz „nur mit Erlaubnis“. Am Eintrag `ip-router`, Brücke in der Karte `netzwerk`
- [ ] 4.3 Inhalts- und Spoiler-Tests (keine Adresse, kein Port, keine Einstellung aus `kiste.ts`), Browser-Check, Review

## 5. Video „Verschlüsselung“ (≈ 0,5–1 Tag)

- [ ] 5.1 `WheelScene.tsx` (zwei Ringe, äußerer dreht sich um `shift`, Buchstaben-Paare) mit Tests
- [ ] 5.2 Video `verschluesselung` mit eigenem Beispielwort und einer Verschiebung ungleich `NOTE_SHIFT`/`GRUSS_SHIFT`, Schluss: Schlüssel ist das Wichtigste, moderne Verfahren sind stärker. Am Eintrag `caesar`, Brücke in der Karte `verschluesselung`
- [ ] 5.3 Inhalts- und Spoiler-Tests gegen `uebergabe.ts`, Browser-Check, Review

## 6. Abschluss

- [ ] 6.1 Abbildungen in den Karten (D1) aus dem Szenen-Baukasten ergänzen, sobald die jeweilige Szenenart existiert (Endbild, statisch)
- [ ] 6.2 `docs/ARBEITSWEISE.md` Zwischenstand, Kinder-Playtest-Liste ergänzen: Wird die Karte geöffnet? Findet ein Kind `help ls` ohne Hinweisstufe? Werden Videos freiwillig angesehen und verstanden? VoiceOver-Stichprobe Player
- [ ] 6.3 Change archivieren, Specs `topic-intros` und `explainer-videos` nach `openspec/specs` übernehmen
- [ ] 6.4 Kann: Video zu „Versteckte Dateien“ nach dem Aha (F9), weitere Karten nach Playtest (F8)
