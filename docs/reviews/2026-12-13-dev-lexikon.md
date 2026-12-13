# Dev-Bericht: add-lexikon-verweise (2026-12-13)

Branch `worktree-agent-a26816a2317fff617`, ein Commit je Task-Gruppe. Nicht gepusht, nicht gemergt. Offen sind 7.3 (Code- und Didaktik-Review) und 7.4 (Browser-Abnahme).

## Umsetzung

- **Datenmodell und Logik:** `EncyclopediaTerm` (`terms?` im Artikel), `findTerm`, Suche über Begriffe mit Sprung (`SearchHit.termId`). `src/logic/lexikon.ts`: `parseLexLinks`/`plainText` (sicherer Parser, ungültiges Markup bleibt Text, kein HTML), `resolveTarget`, `targetGate`, `isTargetUnlocked`, `lexikonRequest`. `src/content/de/lexikon-verweise.ts`: `LEX_GATES`, `COMMAND_TERMS`, Ziele der Werkzeug-Knöpfe.
- **16 Begriffe** in neun Artikeln, Lektorat (Sonnet) eingearbeitet: `docs/reviews/2026-12-13-lektorat-lexikon-begriffe.md`. Der ping/traceroute-, Portscan-, Router-, Prozess-, Caesar-/Häufigkeits- und Kerckhoffs-Absatz wurde aus `deep` in die Begriffe verschoben.
- **Lexikon-Fenster** (`AppId` `lexikon`, Symbol 📚): sichtbar, sobald das Handbuch da ist. Nie in `state.apps`/`newApps`, nie „Neu“, nie leuchtend, kein Tipp-Ziel, nicht in `REMOTE_APPS`. `LexikonContext` im Desktop (ein Fenster, nach vorn holen, Fokus zurück an den Verweis, sonst an das Symbol) und auf dem Smartphone (`Modal`, Fokus zurück). Die Handbuch-App hat keine Reiter mehr. „Mehr dazu im Lexikon“ öffnet das Fenster, „Passt zu deinem Handbuch-Eintrag“ zeigt den Eintrag in der Handbuch-App.
- **Verweise im Spieltext:** `GameText`/`LexLink` (Knopf, Name „{Linktext}, im Lexikon nachschlagen“, 📖 `aria-hidden`, gepunktete Unterstreichung, Fokusring). `useT`: `t()`/`t.def()` liefern immer Klartext, `t.rich()`/`t.richDef()` Teile mit Verweisen. Das Markup wird vor den Platzhaltern gelesen, deshalb erzeugt ein Spielername nie einen Verweis. Eingebaut in Chat (auch Nyx-Antworten), Mail-Ansicht und Handbuch-Eintrag. Die Spoiler-Prüfung beim Missionsstart nutzt Klartext.
- **Gesetzte Verweise:** 26 Textschlüssel in `texts.ts` (je Stilfassung, 44 Zeilen) (Prolog, M1–M4, drei Antwort-Mails) und 15 in `handbook.ts`. `scannen` → „Mehr dazu“ führt zu `ports-dienste#portscan`.
- **Terminal:** `lexikon`/`man`, abgeleitet aus `help`. Kein Ereignis, kein Fehlversuch, Zeilen `lexikon.open`/`lexikon.search`, beim Laden geprüft. `help` listet `lexikon`, `help <befehl>` hängt „Mehr im Lexikon: lexikon <befehl>“ an (im Stil user anklickbar). Tab-Ergänzung und Tippfehler-Vorschlag kennen `lexikon`. Das Terminal öffnet das Fenster mit der Eingabezeile als Auslöser.
- **Knöpfe 📖** im Kryptolabor (je Reiter) und in der Netzwerkkarte (Anpingen, Scannen, Einstellungen, DNS ändern). Das Detailfeld ist in Karte und Liste dasselbe.
- **Nyx:** Kategorie „Begriff“ nach den Schutzkategorien, 16 feste Antworten mit Verweis. Ist das Ziel gesperrt, kommt „Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.“
- **Doku:** `docs/ENZYKLOPAEDIE-PFLEGE.md` (Begriffe, Markup, Dichte, Gates, Tests, Prüfprotokoll), `docs/ENTSCHEIDUNGEN.md` (Umsetzungsvermerk zu L2), Erwachsenen-Hinweis `enc.adultsNote` in `ui.ts` (kein Lesebudget berührt).

## Abweichungen

1. **M2-Budget:** „help ls“ zählt im Budget von Mission 2 mit. Die neue Zeile „Mehr im Lexikon: lexikon ls“ (5 Wörter) zählt ehrlich mit, dafür ist `term.example.ls` um 5 Wörter gekürzt. Vermerkt in design.md D7.
2. **D2 „Fake-Kontakt“ in M1 nicht verlinkt:** Das Wort steht vorher schon unverlinkt (Regel „erstes Vorkommen“). Der Kodex-Verweis im Prolog liegt deshalb auf „Hacker-Arbeit“.
3. **Erwachsenenseite:** Der Satz steht in `enc.adultsNote` (ui.ts, Panel „Für Erwachsene“), nicht in `adults.ts`.
4. **`ENTSCHEIDUNGEN.md`:** L1–L5 standen schon dort (statt F1–F5). Ergänzt ist nur der Umsetzungsvermerk zur Aufhebung vom 2026-12-12.
5. **Nyx-Antworten:** Die Antwort zu „Port“ läuft über den Portscan-Begriff mit dem Linktext „Scan“. Die bestehende Regel „kein ‚Port‘ in Nyx-Antworten“ bleibt so erhalten. Der Test prüft jetzt den sichtbaren Klartext statt der Rohdaten.
6. **Modal:** merkt sich den Auslöser schon beim ersten Rendern und setzt den Startfokus nur, wenn der Inhalt ihn nicht selbst gesetzt hat. Grund: Sprung zum Begriff im Dialog.

## Tests und Budgets

- `npx vitest run`: 57 Dateien, **1627 Tests** grün (vorher 1538). `npx tsc -b` und `npm run build` grün. `openspec validate add-lexikon-verweise --strict` gültig.
- Lesebudgets (admin, Pflichtweg, bisherige Zählregel mit `plainText`): **M1 877, M2 900, M3 900, M4 899**, unverändert und festgeschrieben.
- Neu: `src/logic/lexikon.test.ts`, `src/content/lexikon-verweise.content.test.ts` (Felder, Dichte, erstes Vorkommen je Stil, Freischaltung in allen Durchspielen mit und ohne Challenge, Direkteinstieg), `src/ui/lexikon.test.tsx` (Knopf, Fenster, Dialog, Terminal, Labor, Karte, Export). Erweitert: Begriffs-Tests in `encyclopedia.test.ts`, Terminal-, Nyx- und Kontrast-Tests.

## Neue externe URL (bitte prüfen)

- `https://de.wikipedia.org/wiki/Ping_(Datenübertragung)` im Artikel „IP-Adresse und DNS“, Zielgruppe „für Jugendliche“. Host steht schon auf der Liste. Am 2026-12-13 erreichbar (HTTP 200). **Inhalt und Zielgruppe sind noch nicht von Hand geprüft.**

## Offene Punkte

- 7.3 Code-Review (Opus) und Didaktik-Review (Rechtsrahmen, keine Anleitungen) auf dem Diff.
- 7.4 Browser-Abnahme nur mit Tastatur.
- Taskleiste bei 1024 × 768 „Sehr groß“: Die Fensterknöpfe schrumpfen (`min-width: 2.6rem`, Ellipse) in einem Bereich mit `overflow: hidden`. Ein Scrollbalken entsteht so nicht, bei sehr vielen offenen Fenstern kann aber ein Knopf abgeschnitten werden. Das gilt schon vor diesem Change, im Browser prüfen.
- Optik: 📚 als Zeichen. Die Neon-Linien-Symbole kommen mit dem Change Neon-Optik.

## Browser-Wegweiser (7.4)

1. Admin, Direkteinstieg Mission 3: Pixel-Nachricht „Adresse“ → Enter öffnet das Lexikon bei „Eigene Adresse und Gateway“ mit Fokus auf der Überschrift → Escape → der Fokus liegt wieder auf dem Verweis.
2. Neues Spiel bis Kodex: NEON → Nyx → „Hacker-Arbeit“ öffnet den Dialog, Escape gibt den Fokus zurück.
3. Terminal: `lexikon scan` vor und nach dem Freischalten (Übersicht mit Suchwort bzw. Portscan), `man kill`, `help ping`. Im Stil user die Zeile anklicken.
4. Kryptolabor (Mission 4): Reiter „Häufigkeit“ → 📖. Netzwerkkarte: Detailfeld cam-werkstatt → 📖 neben „Scannen“, dasselbe im Reiter „Liste“.
5. Root, 1024 × 768, „Sehr groß“, Notebook-Rahmen an: mehrere Fenster plus Lexikon offen, Taskleiste ohne Scrollbalken. Während einer Fernsitzung hat das Lexikon-Fenster keine Fremdgerät-Markierung.
6. VoiceOver-Stichprobe: Name „…, im Lexikon nachschlagen“, 📖 wird nicht vorgelesen.
