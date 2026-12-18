Aufwand grob, für eine Developer-Session mit Tests zuerst: Schritt 1 etwa 1,5 Tage, Schritt 2 etwa 2 Tage, Schritt 3, 4 und 7 je etwa 1–1,5 Tage, Schritt 5 (DNS) und 6 (Ports) je etwa 1 Tag, jeweils einschließlich fachlicher Prüfung und Didaktik-Abnahme. Reviews (Code, Lektorat, UX/Barrierefreiheit, Security) kommen hinzu. Jeder Schritt ist ein eigener Branch und einzeln mergebar.

## 0. Vor dem Start (Orchestrator)

- [x] 0.1 Fragen F1–F9 entschieden (2026-12-18, alle nach Empfehlung) und in design.md „Entscheidungen (2026-12-18)“ eingetragen
- [x] 0.2 Nachtrag in `docs/ENTSCHEIDUNGEN.md`: F1–F9 und der Wunsch „allgemeine Themen mit Metapher, Wo der Vergleich hinkt, ein Bild je Begriff“
- [x] 0.3 Didaktik-Blick auf D4 (Inhalt der Karten), D5 (Spoiler-Schutz), D15 (Bilderliste) und D16 (Themen und Metaphern der Videos) vor Schritt 1 — erledigt 2026-12-18, `docs/reviews/2026-12-18-didaktik-themen-einfuehrungen.md`; 4 Muss, alle Sollte und kostenlose Kann-Punkte eingearbeitet, Rest in Abschnitt 8

## 1. Schritt 1: Einführungen, Handbuch „Terminal“, Bilderliste (≈ 1,5 Tage)

- [x] 1.1 Prüfen, dass `persistence.ts` Chat-Nachrichten nur über `textKey` prüft und neue Schlüssel `intro.*` ohne Versionswechsel lädt (Test mit gespeicherter Nachricht `intro.terminal`)
- [x] 1.2 Tests zuerst: `src/content/intros.content.test.ts` mit Schrittzahl 3–4, ≤ 2 Sätze, Wortgrenzen admin 25 / user 18, Karte ≤ 80 Wörter (admin), Titel ≤ 5 Wörter, Doppelpunkt-Gendern wo Personen genannt werden. Spoiler-Suche nach D5: `-a`, `/versteck/i`, „unsichtbar“, „nicht angezeigt“, Namen mit Punkt, `.skingen`; Terminal-Karte nur mit Befehlen aus Mission 1; Dateien-Karte ohne „Fotos“, „Dokumente“, „privat“; Netzwerk-Karte ohne `10.0.0.x`, ohne 192.0.2.0/24, ohne Portnummern aus `KISTE_DEVICES`, Beispiele nur aus 198.51.100.0/24 und 203.0.113.0/24; Verschlüsselungs-Karte ohne Verschiebungen 7, 11, 15, 19 (mod 26 aus `NOTE_SHIFT`/`GRUSS_SHIFT` berechnet), ohne Notiz-/Grußwörter, Schlüssel und „Tresor“ (`CLUE_TRESOR`); Grooming-Wortliste („Freund:innen“, „Eingeweihte“, „Geheimbund“) in der Verschlüsselungs-Karte; „Tippfehler machen nichts kaputt“ kommt nirgends vor
- [x] 1.3 `src/content/de/intros.ts` mit `INTROS` und `introByText` nach D3, Texte nach D4 in drei Fassungen (zitierte Sätze aus dem Didaktik-Review als Vorgabe für admin, Beispielpfad /home/kim/Musik), Kartentitel `intro.*` in `texts.ts`
- [x] 1.4 `src/ui/IntroCard.tsx`: im Stil user aufgeklappt, in admin/root zugeklappt (D2, F2), Zurück/Weiter, „Schritt n von m“ mit `aria-live="polite"`, Chips im Stil user über den bestehenden Terminal-Vorschlagsweg (`requestOpenApp`/`onTerminalSuggest`), kein Fokuswechsel beim Erscheinen. `Chat.tsx` rendert die Karte bei `introByText(m.textId)`. Tests: Stilwechsel, Tastatur, Fokus bleibt im Terminal, nichts wird gespeichert
- [x] 1.5 `story.ts`: Nachricht `intro.terminal` nach `nyx.terminal` in `m12-whoami`, `intro.dateien` nach `raptor.m2.hello`, `intro.netzwerk` nach `pixel.m3.hello`, `intro.verschluesselung` nach `kiwi.m4.hello`. Story-Tests: Karte erscheint, `until` unverändert, Direkteinstieg M2–M4 zeigt die Themen-Karte, `DirectIntro.tsx` unverändert (F7)
- [x] 1.6 Handbuch-Eintrag `terminal` nach D7 in `handbook.ts` („unbekannter Befehl macht nichts kaputt“, „Im echten Leben“ mit zwei Sätzen inkl. „Frag eine erwachsene Person“) (vor `dateien-pfade`), `unlockHandbook` in `m12-whoami`, Startprofile M2–M4 in `missions.ts`, Ableitung beim Laden alter Stände (`whoami` frei → `terminal` frei, ohne Versionswechsel). Tests: Zählung „x von 18“ in `ui.test.tsx` und `encyclopedia.test.tsx` bewusst umstellen, Spoiler-Suche auch über diesen Eintrag
- [x] 1.7 `nyx.terminal` neu fassen nach D4 (admin: „… Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami“), user/root analog
- [x] 1.8 Terminal: `term.welcome` neu, Fußzeile `term.help.footer` nur nach `help` ohne Argument (D8). Tests in `terminal.test.ts`: Fußzeile genau einmal, nicht nach `help ls`, keine Option darin
- [x] 1.9 Lesebudgets (F1): Kartentitel und Fußzeile mitzählen (Hilfsfunktionen in `src/test/budget.ts` prüfen), danach kürzt das Lektorat in M2–M4 je so viel, dass ≤ 900 bleibt (Kandidaten: doppelte Prüfcode-Sätze `nyx.m2.raptor`/`raptor.m2.hello`, `nyx.m3.pixel`, `nyx.m4.kiwi`; Tipps `tip.m*.chat`). M1 mit neuem `nyx.terminal` ≤ 900. Werte vorher/nachher notieren
- [x] 1.10 `styles.css`: Karte im Chat (Abstand, Rahmen in Panel-Farbe, Gelesen-Puls wie jede Nachricht, kein eigener Hinweis-Rahmen, kein Glow, `forced-colors`), Platz bei 1024 × 768 „Sehr groß“
- [x] 1.11 `src/content/de/metaphern.ts` nach D15 (Begriff, verbindliches Bild, Formel, ausgeschlossene Bilder; inklusive Verschlüsselung, Terminal/Befehl, `ping` als Antwortkarte, Port ohne „Wohnungstür“) und `src/content/metaphern.content.test.ts`: Satzsuche über Lexikon, Handbuch, Hinweise, Eltern-Seite (`adults.ts`), Karten (später auch Videos). Ausnahmeliste mit Begründung, von Anfang an mit „Gateway“ (`handbook.ts:152`)
- [x] 1.12 Bilder im Bestand angleichen (D15-Befunde): Router als „Tür“ an `handbook.ts:150` (core `ip-router`), `texts.ts:667` (Hinweisstufe 3 `where`), Lexikon `ip-dns.ts:66` (Gateway) auf die Postamt-Formel; `adults.ts:27` „Adressbuch“ → Telefonbuch-Formel; `handbook.ts:210` (Vertiefung `pruefsummen`) und betroffene Stellen in `hashes-pruefsummen.ts` auf „nur Fingerabdruck“ mit der Einbahnstraße als Eigenschaft; `ip-dns.ts:54` „Brief“ → „Postkarte“. Prüfen, dass kein Lesebudget sich ändert oder es ≤ 900 bleibt, Lexikon-Lektoratsregeln einhalten
- [ ] 1.13 `npm test`, `npm run build`, Code-Review, Lektorat (Ton Nyx, 10-Jährige), Browser-Check: M1 bis `whoami` in user/admin/root nur mit Tastatur, Direkteinstieg M2/M3/M4, Versteck-Rätsel ohne Hinweis lösbar über `help ls`. Befunde nach `docs/reviews/`
  - Stand Developer (2026-12-18): `npx vitest run` (1823 Tests), `npx tsc -b` und `npm run build` grün; eigener kurzer Browser-Check (Direkteinstieg M2, admin, 1024 × 768, nur Tastatur: Karte auf, Weiter bis Schritt 4, Fokus bleibt auf „Weiter“, keine Konsolenfehler). Offen für den Orchestrator: Code-Review, Lektorat, Browser-Check M1 bis `whoami` in allen Stilen, Direkteinstieg M3/M4, Versteck-Rätsel über `help ls`.

**Umsetzungsnotizen Schritt 1 (Developer, 2026-12-18)**

- **Lesebudgets (admin, Pflichtweg), vorher → nachher:** M1 877 → 883 (Titel +3, neues `nyx.terminal` +3), M2 899 → 898 (Titel +5, Raptors Gruß ohne den doppelten Prüfcode-Satz −6), M3 900 → 899 (Titel +3, Pixels Gruß ohne „Netze sind mein Ding“ −4), M4 899 → 899 (Titel +3, Kiwis Gruß ohne „und mag Geheimschriften“ −3). Gekürzt wurden jeweils die Grüße der Figuren, weil Nyx' Vorstellung dasselbe schon sagt; die Prüfcode-Sätze von Nyx bleiben (Tests `Teamseite`). Feste Werte in `mission2/3/4.content.test.ts` bewusst umgestellt. Die `help`-Fußzeile zählt nicht, weil kein Durchspiel `help` tippt.
- **Karten (Wörter admin/user/root):** Terminal 58/47/106, Dateien 64/50/110, Netzwerk 65/46/110, Verschlüsselung 59/48/108. Chips nur im Stil user: `whoami`, `help`, `help whoami`, `lexikon terminal`, `pwd`, `ls`, `ipconfig`; keine Chips in der Verschlüsselungs-Karte (`caesar` braucht eine Datei).
- **Bedienung (1.4):** Der Kartentitel ist selbst der Auf-/Zuklapp-Knopf (`aria-expanded`), statt Titel plus eigenem Knopf „Kurz erklärt“. So bleibt der Fokus beim Aufklappen auf demselben Knopf und der Text wiederholt sich nicht. Zurück/Weiter nutzen `aria-disabled` statt `disabled`, damit der Fokus am Anfang und Ende nicht verloren geht. Zähler und Schritt stehen in einem höflichen Live-Bereich.
- **Leuchten (1.10, entschieden):** Die Karte trägt den kurzen Gelesen-Puls (`attn`) wie jede neue Nachricht, sonst keinen Hinweis-Rahmen und keinen Schein (Regel „Zahl am Symbol = leuchtende Blasen“, `orientierung.ui.test.tsx` 7.4). Entscheidung nach Review: so bleibt es (design.md D1).
- **Stelle in Mission 4 (1.5):** `intro.verschluesselung` steht nach `kiwi.m4.hello` **und** `pixel.m4.hello`, damit die Karte nicht zwischen Kiwis und Pixels Gruß steht.
- **Spielstand (1.1, 1.6):** `persistence.ts` prüft Chat-Nachrichten nur über `textKey`, `intro.*` lädt ohne Versionswechsel (Test). Beim Laden wird `terminal` ergänzt, wenn `whoami` freigeschaltet ist, ohne „Neu“. Die Karte wird alten Ständen nicht nachgereicht.
- **Terminal (1.8):** Lange `help`-Listen werden über 20 Zeilen gekürzt; die Fußzeile bleibt dabei als letzte Zeile stehen. Vorbefund: Mit allen Befehlen (Mission 4 nach vollem Durchspiel, 23 Zeilen) kürzt `help` schon heute und verschluckt `pruefsumme`, `entschluessele` und `lexikon`. Eigener Fix nötig (nicht Teil dieses Schritts).
- **Muss 2 „nirgends“:** Auch der Lexikon-Artikel `terminal` sagte „Ein Tippfehler macht nichts kaputt“; jetzt „Ein unbekannter Befehl macht nichts kaputt“.
- **Bilder (1.11, 1.12):** `metaphern.ts` mit `erkennen` (Wortanfänge) und `fremd` (ganze Wörter, auch Mehrzahl). Die Satzsuche prüft je zwei aufeinanderfolgende Sätze, damit „Einen Hash … Er ist wie eine Einbahnstraße“ auffällt. Die Ausnahme „Gateway“ gilt nur für das Bild „Tor“, damit „Gateway … die Tür nach draußen“ (Lexikon `ip-dns`) trotzdem gefunden wurde. Zusätzlich zu den geplanten Stellen angeglichen: Lexikon `verschluesselung` (Hash als Einbahnstraße). `ports-begriff.content.test.ts`: veraltete Ausnahme „Der Router ist die Tür zum Internet.“ gestrichen, `metaphern.ts` wie Handbuch und Lexikon als Erklärungsdatei zugelassen. Das Stichwort „Einbahnstraße“ ist in der Lexikon-Suche durch „nicht zurückrechnen“ ersetzt (Lektorat).
- **Spoiler:** `reachableTexts` (Direkteinstieg-Lösungsprüfung) zählt jetzt auch die Schritte einer Karte mit.

**Nacharbeit nach Code-Review und Lektorat (Developer, 2026-12-18)**

- **Barrierefreiheit:** Karte als `role="group"` mit dem Titel als Namen (`aria-labelledby`, `useId`). `forced-colors`: Rahmen um den Titelknopf. Gesperrte Zurück/Weiter-Knöpfe bleiben bei `:hover`/`:active` neutral.
- **Gelesen-Schwelle:** Im Browser geprüft (Stil user, „Sehr groß“, 1024 × 768): Karten in M2–M4 sind je Schritt 185–262 px hoch, der Chat-Bereich 336 px; sie werden ganz sichtbar und gelesen, die Zahl am Symbol verschwindet. Trotzdem abgesichert für kleinere Fenster: `isSeen` zählt ein Element auch, wenn es höher als der halbe Bereich ist und diesen zur Hälfte füllt; Schwellen in 5-%-Schritten (Test `useVisibleUpTo.test.ts`).
- **Tests nachgeschärft:** `until` von `m2-auftrag`/`m3-auftrag` exakt; Netzwerk-Karte ohne Dienstnamen der Kiste und nie `ping` und „Router“ im selben Schritt; `metaphern.ts` in `ports-begriff` als eigene Ausnahme „keine Spieltexte“.
- **Lektorat übernommen:** „überallhin“; Postkarten-Bild in Netzwerk-Schritt 2; Netzwerk-Schritt 4 (user) mit Verbot ohne Erlaubnis; Terminal-Schritt 3 (user) „Tab ergänzt angefangene Namen …“; Grüße von Raptor (user), Pixel und Kiwi auf „Hi {name}! Ich bin …“; `nyx.terminal` (user); Handbuch `terminal` ohne Link auf „lexikon“; Erwachsenen-Text DNS als Telefonbuch „wie die Kontakte im Handy“; `term.unknown` „Diesen Befehl kenne ich nicht: … help zeigt deine Befehle.“ **Abweichung:** Dateien-Schritt 2 (user) lautet „Ein Pfad beschreibt den Weg zu einem Ordner, etwa /home/kim/Musik. pwd zeigt, wo du bist.“, weil der Lektoratsvorschlag 19 Wörter hat (Grenze user 18).


## 2. Schritt 2: Player und Video „Terminal: Mit dem Computer in Befehlen sprechen“ (≈ 2 Tage)

- [ ] 2.1 Tests zuerst: `src/content/videos.content.test.ts` (Spoiler- und Grooming-Suche wie 1.2 für alle Videos, Gesamtdauer 30–90 s, Szenendauer ≥ 1500 + 600 × Wörter und ≤ 15 s, Untertitel ≤ 25 Wörter, keine `[[…]]`, Rollenfolge `konzept` → genau ein `hinkt` → optional `spiel` (D16), jedes Bild aus `metaphors` in den Konzept-Szenen genannt, keine Figurennamen aus `people.ts` (F5), Spoiler-Suche wie 1.2, Spielteil des Videos „Terminal“ nur mit Befehlen aus Mission 1). Videos in den Bilder-Test aus 1.11 aufnehmen
- [ ] 2.2 `src/content/de/videos.ts` mit Typen nach D11 und dem Video „Terminal: Mit dem Computer in Befehlen sprechen“ (etwa 8 Szenen, etwa 60–70 s): Konzept mit der Metapher „Bestellen an der Eisdiele“ (kurz und genau sagen, was man will; `help` ist die Eiskarte, eine Option ein Extrawunsch mit Platzhalter); Hinkt-Szene „Der Computer führt nur aus, was genau dasteht, und rät nicht.“; dann Spielteil: `whoami`, `help`, `help whoami`, Tab ergänzt `wh` zu `whoami`, Pfeil hoch, unbekannter Befehl `whoamu` mit „Meintest du“ und dem Satz „Ein unbekannter Befehl macht nichts kaputt“ (nie „Tippfehler machen nichts kaputt“). Player-Texte `video.*` in `ui.ts`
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

- [ ] 3.1 `TreeScene.tsx` (Schubladen in Schubladen werden zum Ordnerbaum, Pfad als Wegbeschreibung leuchtet ruhig) mit Tests bei `progress` 0/0,5/1
- [ ] 3.2 Video `dateien` nach D16: Konzept Dateisystem, Baum, Pfad mit der Metapher Schubladen, Beispielbaum /home/kim mit Musik, Schule, Spiele (kein „Fotos“, „Dokumente“, „privat“); Hinkt-Szene „Eine Schublade wird irgendwann voll, ein Ordner kaum. Er ist nur eine Liste von Namen, die Daten liegen woanders auf dem Speicher.“; Spielteil `pwd`/`ls`/`cd`/`cat`, Optionen nur als Form (F3), ohne versteckte Einträge. Am Eintrag `dateien-pfade`, Brücke in der Karte `dateien`
- [ ] 3.3 Inhalts-, Bilder- und Spoiler-Tests grün, fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 4. Video „Wie das Internet Nachrichten zustellt“ (≈ 1–1,5 Tage)

- [ ] 4.1 `PacketScene.tsx` (Häuser mit Hausnummern, Postamt, nummerierte Postkarten wandern über mehrere Postämter, Antwortkarte zurück) mit Tests
- [ ] 4.2 Video `internet` nach D16: Netz als Postsystem, IP-Adresse als Hausnummer, Router als Postamt, Datenpakete als nummerierte Postkarten, die getrennt reisen und am Ziel wieder sortiert werden; `ping` als Antwortkarte, „Echo“ nur als Fachwort; Hinkt-Szene (Millisekunden statt Tage, Postkarten kann jede:r lesen, darum Verschlüsselung); Spielteil `ipconfig`, `ping`, „nur mit Erlaubnis“. Adressen aus 198.51.100.0/24 bzw. 203.0.113.0/24. Am Eintrag `ip-router`, Brücke in der Karte `netzwerk`
- [ ] 4.3 Inhalts-, Bilder- und Spoiler-Tests (keine Adresse, kein Port, keine Einstellung aus `kiste.ts`, nichts aus 192.0.2.0/24), fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 5. Video „DNS: Das Telefonbuch des Internets“ (≈ 1 Tag)

- [ ] 5.1 `BookScene.tsx` (Telefonbuch bzw. Kontaktliste: Name nachschlagen, Adresse kommt zurück) mit Tests
- [ ] 5.2 Video `dns` nach D16: DNS als Telefonbuch wie die Kontakte im Handy, Formel „schlägt zum Namen die Nummer nach, hier die Adresse des Geräts“ (nie „Telefonnummer“); Hinkt-Szene: nicht ein Telefonbuch, sondern viele DNS-Server, die sich Antworten eine Weile merken; Spielteil höchstens `nslookup` mit Namen aus `.example`. Kein falscher oder veränderter Eintrag. Am Eintrag `dns`, ohne Karte
- [ ] 5.3 Inhalts-, Bilder- und Spoiler-Tests (gegen `kiste.ts` und das Rätsel `dns`), fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 6. Video „Ports: Die Türen eines Geräts“ (≈ 1 Tag)

- [ ] 6.1 `HouseScene.tsx` (Haus mit nummerierten Türen, hinter jeder Tür ein Dienst, Anklopfen) mit Tests
- [ ] 6.2 Video `ports` nach D16: Ports als nummerierte Türen eines Hauses (nicht „Wohnungstür“), hinter jeder ein Dienst; Hinkt-Szene „Ein Haus hat wenige Türen, ein Gerät über 65.000 Ports. Offen heißt nur: Dahinter wartet ein Programm auf Anfragen.“; Spielteil: `scan` nur im Auftrag, „Wie bei echten Türen: offen heißt nicht eingeladen.“ Keine Portnummer und kein Gerät aus Mission 3. Am Eintrag `ports`, ohne Karte
- [ ] 6.3 Inhalts-, Bilder- und Spoiler-Tests (gegen `KISTE_DEVICES` und das Rätsel `ports`), fachliche Prüfung, Didaktik-Abnahme (Rechtsrahmen, § 202a-Bezug wie im Lexikon), Browser-Check, Code-Review

## 7. Video „Geheimschrift und Schlüssel“ (≈ 1 Tag)

- [ ] 7.1 `WheelScene.tsx` (zwei Ringe, äußerer dreht sich um `shift`, Buchstaben-Paare) mit Tests
- [ ] 7.2 Video `geheimschrift` nach D16: Postkarte in Geheimschrift (Adresse lesbar, Text nur für die Empfänger:in), Verschlüsselung schützt vor Fremden, die mitlesen; den Schlüssel kennen nur Absender:in und Empfänger:in; Caesar-Scheibe mit eigenem Beispielwort und einer Verschiebung außer 7, 11, 15 und 19; kein „Tresor“; Grooming-Leitplanke (kein „unter Freund:innen“, keine „Eingeweihten“); Hinkt-Szene (Caesar ist in Sekunden geknackt, heute rechnen Computer mit riesigen Schlüsseln); Spielteil Kryptolabor und `caesar`. Am Eintrag `caesar`, Brücke in der Karte `verschluesselung`. Prüfsummen, falls sie vorkommen, nur als Fingerabdruck
- [ ] 7.3 Inhalts-, Bilder-, Grooming- und Spoiler-Tests gegen `uebergabe.ts`, fachliche Prüfung, Didaktik-Abnahme, Browser-Check, Code-Review

## 8. Kann (nach Entscheidung bzw. Playtest)

- [ ] 8.1 Weitere Karten (Prozesse, Passwort-Manager, Phishing) erst nach dem Kinder-Playtest entscheiden (F8)
- [ ] 8.2 Video „Versteckte Dateien“ nach dem Aha, als Fortsetzung des Schubladen-Bilds (F9)
- [ ] 8.3 „Tresor“ ist doppeldeutig (Passwort-Manager und Rätselwort in Mission 4): im Kinder-Playtest beobachten, ob Kinder beides verwechseln, gegebenenfalls ein anderes Bild für den Passwort-Manager (Didaktik-Review, Kann)

## 9. Abschluss

- [ ] 9.1 Abbildungen in den Karten (D1) aus dem Szenen-Baukasten ergänzen, sobald die jeweilige Szenenart existiert (Endbild, statisch)
- [ ] 9.2 `docs/ARBEITSWEISE.md` Zwischenstand, Liste für den Kinder-Playtest ergänzen: Wird die Karte geöffnet? Findet ein Kind `help ls` ohne Hinweisstufe? Werden Videos freiwillig angesehen und verstanden? Bleiben aus den Metaphern falsche Vorstellungen hängen (kurz nachfragen)? VoiceOver-Stichprobe Player
- [ ] 9.3 Change archivieren, Specs `topic-intros` und `explainer-videos` nach `openspec/specs` übernehmen
