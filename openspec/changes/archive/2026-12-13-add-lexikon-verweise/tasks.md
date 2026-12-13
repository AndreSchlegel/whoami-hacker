# Tasks

Voraussetzung: `add-orientierung-und-hinweise` und `add-anmeldung-fremde-geraete` sind auf `main` gemergt (design.md D13/D14). Erst danach mit Gruppe 1 beginnen.

## 1. Ausgangslage festhalten

- [x] 1.1 Lesebudgets von Mission 2, 3 und 4 (Stil admin, Pflichtweg) auf dem Stand nach beiden Vorgänger-Changes messen und als feste Erwartungswerte in die drei Content-Tests schreiben (`toBe(n)` zusätzlich zu `≤ 900`). Prüfen: `npm test -- content` grün, Werte im Testlog notiert.
- [x] 1.2 ID des Anmelde-Artikels („Passwort-Manager und Fernzugriff“) und seines Handbuch-Eintrags aus `main` übernehmen und in design.md D13 eintragen. Fehlt der Artikel, Task 6.2 ohne `verbinde`/`trennen` umsetzen und das im Review vermerken. Prüfen: Eintrag in design.md.

## 2. Logik und Datenmodell

- [x] 2.1 `EncyclopediaTerm` und `terms?` in `encyclopedia/types.ts` ergänzen; `findTerm(articleId, termId)` in `encyclopedia/index.ts`. Test: Begriff-IDs eindeutig je Artikel, kebab-case.
- [x] 2.2 `src/logic/lexikon.ts` mit `parseLexLinks`, `plainText`, `resolveTarget`, `isTargetUnlocked` (design.md D1, D5) zuerst als Tests schreiben: unvollständiges Markup bleibt Text, Platzhalter im Linktext verboten, Prototyp-Namen (`__proto__`, `constructor`) lösen nicht auf, Freischaltung über `state.handbook`. Prüfen: `npm test -- lexikon` grün.
- [x] 2.3 `src/content/de/lexikon-verweise.ts` mit `LEX_GATES` und `COMMAND_TERMS` für alle Befehle aus `GAME_COMMANDS` (plus `ip`, `ifconfig`, `verbinde`, `trennen` nach 1.2) anlegen. Test: jedes Ziel löst auf, jeder Befehl ist zugeordnet (Spec „Jeder Spielbefehl hat ein Ziel“), jedes `gate` ist eine Handbuch-ID.
- [x] 2.4 `searchArticles` um Begriffe erweitern (Treffer mit `termId`), Umlaut-Normalisierung wie bisher. Test: „ping“ → `ip-dns#ping`, „haeufigkeit“ → `verschluesselung#haeufigkeitsanalyse`, leere Suche unverändert.

## 3. Lexikon-UI: Fenster, Begriffe, Sprung

- [x] 3.1 `ArticleView`: Abschnitt „Begriffe“ nach der Vertiefung, je Begriff `<section id>` mit fokussierbarer Überschrift; Sprung zu `termId` mit `scrollIntoView` (ohne `smooth` bei „Bewegung reduzieren“) und statischer Markierung `.enc-term-target`. Test: Fokus liegt nach Sprung auf der Begriffs-Überschrift, Markierung verschwindet bei nächster Navigation.
- [x] 3.2 `AppId` `lexikon`, `DESKTOP_APPS`-Eintrag „Lexikon“ (📚), sichtbar sobald `handbook` in `state.apps`, nie in `state.apps` gespeichert, nie `attn`/„Neu“, kein Tipp-Ziel. Test: erster Desktop zeigt Symbol ohne „Neu“; `persistence` unverändert (Fixture-Test v1 → aktuell grün).
- [x] 3.3 `LexikonContext` mit `openLexikon(target, opener)` im Desktop: öffnet oder holt das einzige Lexikon-Fenster nach vorn, navigiert, merkt `opener`; beim Schließen Fokus an `opener`, sonst bisherige Desktop-Fokusregel. Test: zweiter Aufruf erzeugt kein zweites Fenster; Escape → Fokus auf Verweis; entfernter `opener` → Fokus nach Desktop-Regel.
- [x] 3.4 `Phone.tsx` stellt `LexikonContext` mit `Modal` bereit (Fokusfalle, Escape, Rückgabe). Test: Verweis im Prolog-Chat öffnet Dialog, Escape gibt Fokus zurück.
- [x] 3.5 Handbuch-App ohne Reiter; „Mehr dazu im Lexikon“ ruft `openLexikon` mit `artikel` oder `artikel#begriff` (`HandbookEntry.encyclopedia`, `scannen` → `ports-dienste#portscan`). Handbuch-Verweise im Artikel fokussieren das Handbuch-Fenster. Tests in `ui.test.tsx`/`encyclopedia.test.tsx` anpassen; Szenarien aus Spec `handbook` „Brücke zum Lexikon“ grün.
- [x] 3.6 Lexikon-Fenster gehört zum eigenen Laptop (keine Fremdgerät-Markierung aus `device-context`), auch während einer Sitzung am fremden Gerät. Test mit angemeldetem Zustand aus der Anmelde-Fixture.

## 4. Lexikon-Inhalte: 16 Begriffe

- [x] 4.1 Netz-Begriffe in `ip-dns.ts` (`ping`, `traceroute`, `nslookup`, `eigene-adresse`), `ports-dienste.ts` (`portscan`), `wlan-heimnetz.ts` (`router-verwaltung`) nach den Leitlinien in design.md (Inhaltsprüfung): was, wie technisch, wozu, Grenze; Rechtsrahmen bei Portscan/Router/Ping; nur reservierte Adressen. Den bisherigen ping/traceroute-Absatz aus `deep` in die Begriffe verschieben. Prüfen: Spec-Szenarien „Was macht ein Ping?“, „Portscan mit Rechtshinweis“ als Inhaltstests.
- [x] 4.2 System-Begriffe in `dateien-ordner.ts` (`ordner-ansehen`, `versteckte-dateien`), `prozesse.ts` (`prozesse-beenden`), `terminal.ts` (`hilfe`, `suchen-verketten`), `betriebssystem.ts` (`autostart`), ohne die Token `kill`, `ls -a`, `ps | grep`. Prüfen: Spoiler-Test über alle Begriffe grün.
- [x] 4.3 Krypto-Begriffe in `verschluesselung.ts` (`caesar`, `haeufigkeitsanalyse`, `entschluesseln`) und `hashes-pruefsummen.ts` (`pruefsumme-vergleichen`); Caesar- und Kerckhoffs-Sätze aus `deep` verschieben statt doppeln. Prüfen: Test „kein Satz eines Begriffs steht in short/deep desselben Artikels“, Kurzerklärungen weiter 80–150 Wörter.
- [x] 4.4 Test-Erweiterungen in `encyclopedia.test.ts`: 16 Pflichtbegriffe vorhanden, je 50–100 Wörter, Spoiler-Token und Lösungsadressen (`KISTE_SOLUTION_MARKERS`, `UEBERGABE_SOLUTION_MARKERS`) in keinem Begriff, keine Aufrufe echter Werkzeuge (Wortliste aus `BLOCKED` in `terminal.ts`).
- [x] 4.5 Link „Ping (Datenübertragung)“ (de.wikipedia.org, Zielgruppe jugendliche) in `ip-dns.ts` nach manueller Prüfung mit `checkedAt` ergänzen. Prüfen: `links.test.ts` grün, höchstens vier Links. — Nach Review (S2) gestrichen: keine neue externe URL; Ablehnung im Prüfprotokoll von `docs/ENZYKLOPAEDIE-PFLEGE.md`.
- [x] 4.6 Lektorat (Sonnet-Subagent) über alle 16 Begriffe: Lesbarkeit für 10-Jährige, kurze Sätze, Gendern mit Doppelpunkt; Befunde einarbeiten. Prüfen: Bericht in `docs/reviews/`.

## 5. Verweise in Spieltexten

- [x] 5.1 Komponente `GameText` (rendert `parseLexLinks` mit `LexLink`-Knopf, aktiv nur bei `isTargetUnlocked`, sonst Klartext) und `.lex-link`-Stil (gepunktete Unterstreichung, 📖 `aria-hidden`, `aria-label` „{Linktext}, im Lexikon nachschlagen“, Fokusring). Test: Name, Enter/Leertaste, inaktiver Verweis ohne Knopf; `theme.test.ts` prüft AA-Kontrast auf Blasen-, Mail- und Fensterfläche.
- [x] 5.2 `GameText` in Chat (erst nach fertigem Tippen), Mail-Ansicht, Handbuch-Eintrag (`short`, `deep`) einsetzen; `plainText` an allen String-Ausgängen (Mail-Liste, Smartphone-Benachrichtigung, Ansagen, Aufgabenanzeige, Fenstertitel). Test: Szenen Prolog bis Mission 4 rendern, kein `[[`/`]]` im DOM-Text (Spec „Keine Auszeichnung sichtbar“).
- [x] 5.3 Markup in `texts.ts`, `mails.ts`, `handbook.ts` nach D2 setzen (M1: Passwort, OSINT, Fake-Kontakt, Passwort-Manager am Ende von M1; M2: Pfad, versteckte Dateien, Prozess, Autostart; M3: IP-Adresse, Ping, Router, DNS, Port, Scan; M4: Caesar, Häufigkeit, Prüfsumme, Schlüssel, Phishing), nur am ersten Vorkommen je Mission und Kanal, nie in `choice.*`. Prüfen: Liste der gesetzten Verweise im PR-Text.
- [x] 5.4 Content-Tests: Markup nur in erlaubten Feldern (nicht in `postfach.ts`, `ui.ts`, Tipps, Hinweisen, `task`, Bericht-Formular in der Mail-App, Pinnwand, Dateien); Dichte-Regeln je Stilfassung (≤ 1 je Chat-Nachricht, ≤ 3 je Mail/Handbuch-Eintrag, erstes Vorkommen je Mission und Kanal); jedes Ziel löst auf; kein Platzhalter im Linktext.
- [x] 5.5 Freischaltungs-Test: Prolog/M1-Helfer (inklusive Passwort-Manager am Ende von M1), `playM2`, `playM3`, `playM4` in allen Stilen; an jeder neuen Nachricht und Mail ist jedes `gate` in `state.handbook`. Zusätzlich Direkteinstieg M3/M4: Verweise früherer Missionen bleiben inaktiv.
- [x] 5.6 Lesebudgets mit `plainText` zählen; Erwartungswerte aus 1.1 müssen unverändert gelten. Prüfen: `npm test -- content` grün mit identischen Zahlen.

## 6. Terminal, Kryptolabor, Netzwerkkarte, Nyx

- [x] 6.1 `lexikon`/`man` in `terminal.ts`: verfügbar wenn `help` verfügbar (abgeleitet, nicht gespeichert), Auflösung `COMMAND_TERMS` → Suche (eindeutig) → Übersicht mit Suchwort, gesperrtes Ziel → Übersicht; Zeile `lexikon.open`; kein Fehlversuch, keine Story-Ereignisse. `Terminal.tsx` ruft `openLexikon` mit dem Eingabefeld als `opener`. Tests: Spec-Szenarien „lexikon ping“, „man kill“, „Unbekannter Begriff“; Tab-Vervollständigung kennt `lexikon`.
- [x] 6.2 `help <befehl>` hängt „Mehr im Lexikon: lexikon <befehl>“ an, wenn `COMMAND_TERMS` einen Eintrag hat (im Stil user als anklickbarer Vorschlag); `help` listet `lexikon`. Test: „help ping“; Lesebudget unverändert (5.6).
- [x] 6.3 Kryptolabor: Knopf 📖 je Reiter (Caesar-Rad, Häufigkeit, Prüfsumme, Schlüssel) mit zugänglichem Namen, nur bei freigeschaltetem Ziel, Fokus-Rückgabe. Test: Spec-Szenario „Häufigkeit nachschlagen“.
- [x] 6.4 Netzwerkkarte: Knopf 📖 bei „Anpingen“, „Scannen“, „Einstellungen“, „DNS ändern“, auch in der Listenansicht. Test: Spec-Szenario „Scannen nachschlagen“, Listenansicht gleichwertig.
- [x] 6.5 Kategorie „Begriff“ in `answerFor` (`ask.ts`) nach den Schutzkategorien und vor „Grüße“; Antworten je Stil mit Markup; gesperrt → Antwort ohne Verweis. Tests: drei Spec-Szenarien aus `chat-free-text`, Spielstand vor/nach unverändert.

## 7. Abschluss

- [x] 7.1 Export-Test: drei Verweise öffnen, `lexikon ping`, Fenster schließen → Export-Code bis auf die Terminal-Zeile identisch; ohne Terminal-Befehl vollständig identisch. `SAVE_VERSION` unverändert.
- [x] 7.2 `docs/ENZYKLOPAEDIE-PFLEGE.md` um Begriffe, Markup-Regeln, `LEX_GATES`/`COMMAND_TERMS` und Dichte-Regeln ergänzen; Erwachsenenseite (`adults.ts`) um „Begriffe im Spiel führen ins Lexikon“ ergänzen, falls kein Lesebudget berührt. In `docs/ENTSCHEIDUNGEN.md` F1–F5 vom 2026-12-13 nachtragen, mit dem Vermerk, dass F2 die Entscheidung „kein eigenes Desktop-Symbol“ vom 2026-12-12 aufhebt. Prüfen: Review-Diff.
- [x] 7.3 `npm test` und `npm run build` grün; Code-Review (Opus) und Didaktik-Review (Rechtsrahmen, keine Anleitungen) auf dem Diff, Befunde behoben. Review 2026-12-13 (docs/reviews/2026-12-13-review-lexikon.md): 1 Muss, 5 Soll behoben; Wikipedia-Ping-Link gestrichen
- [x] 7.4 Browser-Check nur mit Tastatur (admin und root, 1024 × 768 „Sehr groß“, Notebook-Rahmen an): Verweis im Chat M3 → Lexikon springt zu „Ping“ → Escape → Fokus zurück; Smartphone-Dialog im Prolog; `lexikon scan`; Kryptolabor-Knopf; Taskleiste mit Lexikon-Fenster ohne Überlauf; Screenreader-Stichprobe (VoiceOver) für Verweis-Namen. Screenshots in `docs/reviews/`. Browser-Abnahme Orchestrator 2026-12-13: M3 root Sehr groß 1024×768 Verweis/Fokus-Rückkehr, Taskleiste +N, lexikon-Fokus; Smartphone-Dialog und VoiceOver offen → Kinder-Playtest

## Workflow follow-up

- Nach Merge: Change archivieren, Specs nach `openspec/specs` übernehmen (neue Capability `encyclopedia-links`; `chat-free-text` existiert dann bereits durch den Orientierungs-Change).
- Kinder-Playtest: beobachten, wie oft Verweise genutzt werden und ob sie vom Spiel wegführen.
