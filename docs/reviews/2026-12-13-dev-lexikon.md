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

1. **M2-Budget:** „help ls“ zählt im Budget von Mission 2 mit. Die neue Zeile „Mehr im Lexikon: lexikon ls“ (5 Wörter) zählt ehrlich mit, dafür ist `term.example.ls` kürzer. Nach Review S3 heißt es kindgerecht „… zeigt auch versteckte Punkt-Dateien.“, M2 steht damit bei 899. Vermerkt in design.md D7.
2. **D2 „Fake-Kontakt“ in M1 nicht verlinkt:** Das Wort steht vorher schon unverlinkt (Regel „erstes Vorkommen“). Der Kodex-Verweis im Prolog liegt deshalb auf „Hacker-Arbeit“.
3. **Erwachsenenseite:** Der Satz steht in `enc.adultsNote` (ui.ts, Panel „Für Erwachsene“), nicht in `adults.ts`.
4. **`ENTSCHEIDUNGEN.md`:** L1–L5 standen schon dort (statt F1–F5). Ergänzt ist nur der Umsetzungsvermerk zur Aufhebung vom 2026-12-12.
5. **Nyx-Antworten:** Die Antwort zu „Port“ läuft über den Portscan-Begriff mit dem Linktext „Scan“. Die bestehende Regel „kein ‚Port‘ in Nyx-Antworten“ bleibt so erhalten. Der Test prüft jetzt den sichtbaren Klartext statt der Rohdaten.
6. **Modal:** merkt sich den Auslöser schon beim ersten Rendern und setzt den Startfokus nur, wenn der Inhalt ihn nicht selbst gesetzt hat. Grund: Sprung zum Begriff im Dialog.

## Tests und Budgets

- `npx vitest run`: 57 Dateien, **1627 Tests** grün (vorher 1538). `npx tsc -b` und `npm run build` grün. `openspec validate add-lexikon-verweise --strict` gültig.
- Lesebudgets (admin, Pflichtweg, bisherige Zählregel mit `plainText`): **M1 877, M2 900, M3 900, M4 899**, unverändert und festgeschrieben.
- Neu: `src/logic/lexikon.test.ts`, `src/content/lexikon-verweise.content.test.ts` (Felder, Dichte, erstes Vorkommen je Stil, Freischaltung in allen Durchspielen mit und ohne Challenge, Direkteinstieg), `src/ui/lexikon.test.tsx` (Knopf, Fenster, Dialog, Terminal, Labor, Karte, Export). Erweitert: Begriffs-Tests in `encyclopedia.test.ts`, Terminal-, Nyx- und Kontrast-Tests.

## Externe URL

- Keine neue externe URL. Die zuerst ergänzte Seite `Ping_(Datenübertragung)` ist nach Review S2 entfernt worden (siehe Review-Fixes).

## Offene Punkte

- 7.3/7.4: Review und Browser-Abnahme sind gelaufen. Die Befunde sind behoben (siehe Review-Fixes). Eine Nachabnahme im Browser durch die Koordination steht aus.
- Optik: 📚 als Zeichen. Die Neon-Linien-Symbole kommen mit dem Change Neon-Optik.

## Browser-Wegweiser (7.4)

1. Admin, Direkteinstieg Mission 3: Pixel-Nachricht „Adresse“ → Enter öffnet das Lexikon bei „Eigene Adresse und Gateway“ mit Fokus auf der Überschrift → Escape → der Fokus liegt wieder auf dem Verweis.
2. Neues Spiel bis Kodex: NEON → Nyx → „Hacker-Arbeit“ öffnet den Dialog, Escape gibt den Fokus zurück.
3. Terminal: `lexikon scan` vor und nach dem Freischalten (Übersicht mit Suchwort bzw. Portscan), `man kill`, `help ping`. Im Stil user die Zeile anklicken.
4. Kryptolabor (Mission 4): Reiter „Häufigkeit“ → 📖. Netzwerkkarte: Detailfeld cam-werkstatt → 📖 neben „Scannen“, dasselbe im Reiter „Liste“.
5. Root, 1024 × 768, „Sehr groß“, Notebook-Rahmen an: mehrere Fenster plus Lexikon offen, Taskleiste ohne Scrollbalken. Während einer Fernsitzung hat das Lexikon-Fenster keine Fremdgerät-Markierung.
6. VoiceOver-Stichprobe: Name „…, im Lexikon nachschlagen“, 📖 wird nicht vorgelesen.

## Review-Fixes (2026-12-13)

Je Punkt ein Commit mit Test, auf `worktree-agent-a26816a2317fff617`.

| Punkt | Commit | Änderung | Test |
|---|---|---|---|
| M1 | `c6dde49` | Nyx antwortet mit einem Begriff nur auf ein Fragemuster („Was ist/heißt/bedeutet/macht …“, „Wie funktioniert …“, „Erklär …“, kurze Frage mit „?“). Hilferufe wie „Ich komme beim Router nicht weiter“ landen bei der Aufgabe. Die Muster stehen in `ask.ts` (`ASK_QUESTION_PATTERNS`, `ASK_HELP_SIGNALS`). | `ask.test.ts` „Review M1“, positive und negative Fälle |
| S1 | `463942d` | Dialog am Telefon: Der Fokus geht nach dem Schließen an den Auslöser zurück (`Modal` hat jetzt `returnFocus`). | `lexikon.test.tsx` „Review S1“ |
| S2 | `05f3f72` | Die Wikipedia-URL „Ping_(Datenübertragung)“ ist entfernt (Entscheidung der Koordination: zu technisch für 10-Jährige, verlinkt Online-Ping-Dienste für echte Ziele). Keine neue externe URL. Das Pflege-Protokoll führt sie als „abgelehnt“. | `encyclopedia.test.ts` „Review S2“ |
| S3 | `568c5ff` | `term.example.ls`: „Beispiele: ls Dokumente · ls -a zeigt auch versteckte Punkt-Dateien.“ M2-Budget 899 (vorher 900). | `terminal.test.ts` (help ls), `mission2.content.test.ts` |
| B2 | `332300c` | `lexikon`/`man` aus dem Terminal setzt den Fokus auf den Inhalt (Überschrift von Artikel bzw. Begriff, in der Übersicht die Trefferzahl), nie ins Suchfeld. Die Ausgabe nennt den Rückweg: „… Esc bringt dich zurück ins Terminal.“ Escape schließt und gibt den Fokus an die Eingabe zurück. Der Klick aufs Symbol fokussiert weiter die Suche. | `lexikon.test.tsx` „Browser-Befund B2“ (3 Aufrufe), Terminal-Ausgaben |
| S4/B1 | `7118c7f` | Taskleiste in einer Zeile, ohne Scrollbalken. Bei Platzmangel nur Symbole (Name als `aria-label`/`title`). Reicht das nicht, gibt es „+N“ mit einer Liste der übrigen Fenster: Enter öffnet, Pfeiltasten wählen, Escape schließt, der Fokus geht zurück auf „+N“. Das aktive Fenster bleibt direkt sichtbar. Die reine Regel steht in `src/ui/taskbarFit.ts`, die Komponente in `src/ui/TaskbarWindows.tsx`. Im Browser geprüft: 12 Fenster, 1024 × 768, „Sehr groß“ ergibt 3 Symbole und „+9“, kein waagerechtes Scrollen. | `taskbar.test.tsx` (Regel und „jedes offene Fenster erreichbar“) |
| Kann | `b1fd4a2` | K1 Spec präzisiert (Angriffs-/Scan-Werkzeuge laut `BLOCKED_COMMANDS`, nur reservierte Ziele). K3: Das Symbol holt ein offenes Lexikon nur nach vorn. K6 „Wer die Datei verschickt, …“. K7 „Merkmal ‚versteckt‘“. K8 „E der häufigste Buchstabe“. K10 „Lebensdauer (TTL)“. K11 design.md M4 = 899. | `lexikon.test.tsx` „Review K3“, `encyclopedia.test.ts` „Review Kann-Punkte“ |

**B2, Entscheidung:** Fokus auf die Überschrift statt im Terminal. Würde der Fokus im Terminal bleiben, holte das Fokussieren das Terminal-Fenster gleich wieder nach vorn und verdeckte das Lexikon. Außerdem bekämen Screenreader-Nutzer:innen den geöffneten Inhalt nicht mit. Mit der Überschrift landen Tastendrücke nicht in der Suche, und Escape führt in einem Schritt zurück zur Eingabezeile.

**Nicht übernommen (mit Grund):**
- K2: Der Verweis „Neustart“ in der freiwilligen M2-Challenge verrät die Lösung (Datei oder Zeile) nicht. Er bleibt.
- K4: Kein Fokusring auf der angesprungenen Begriffs-Überschrift. Die Randmarkierung ersetzt ihn, wie bei `styles.css:288`. Optisch zu entscheiden im Change Neon-Optik.
- K5: Platzhalter im Linktext verhindert der bestehende Content-Test „kein Platzhalter im Linktext“. Kein Code nötig.
- K9: Kein Paragraf beim Ping-Hinweis. Der Begriff liegt nahe an der Wortgrenze, und der Rechtsrahmen-Test verlangt dort nur den Störungshinweis.

Prüfungen: `npx vitest run` zweimal grün (1655 Tests), `npx tsc -b`, `npm run build`, `openspec validate add-lexikon-verweise --strict`.
