# Review: add-lexikon-verweise (Branch worktree-agent-a26816a2317fff617)

Datum: 2026-12-13 · Rolle: Code- und Didaktik-Review, nur lesend · Grundlage: `git diff main...HEAD` (7 Commits, 61 Dateien)

**Läufe im Worktree:** `npx vitest run` grün (Exit 0, keine Warnungen im Log), `npx tsc -b` grün (Exit 0).

**Ergebnis:** 1 Muss, 5 Soll, 11 Kann.

---

## Muss

### M1 Nyx: Die Kategorie „Begriff“ fängt auch Hilfe-Anfragen ab und verdrängt die Standantwort
- **Fundstellen:** `src/logic/ask.ts:55` (`if (termOf(input)) return 'term';`), `src/logic/ask.ts:76-79`, `src/content/de/ask.ts:68-85` (Stichwörter)
- **Befund:** `termOf` prüft nur, ob irgendwo in der Nachricht ein Stichwort steht. Das Muster aus design.md D11 („was ist/heißt/macht …“, „wie funktioniert …“) wird nicht geprüft. Die Begriffe stehen in `categorize` vor Gruß, Dank und **Stand**. Dazu sind die Stichwörter sehr häufige Missionswörter: `router`, `scan`, `scannen`, `port`, `ports`, `dns`, `prozess`, `schluessel`, `hash`, `versteckt`.
  - „Ich komme beim Router nicht weiter“ (M3) → Router-Definition statt Aufgabe.
  - „Wo finde ich den Schlüssel?“ (M4) → „Ohne den richtigen Schlüssel bleibt …“.
  - „scan geht nicht“ → Portscan-Satz.
  - Vor der Freischaltung kommt sogar nur „Dazu kommen wir noch.“

  Die Standantwort (`standParts`, aktuelle Aufgabe) ist aber der Hilfeweg für Kinder, die feststecken. Das ist eine Regression gegenüber `chat-free-text` und weicht von D11 ab. Die Spec-Delta `specs/chat-free-text/spec.md:6` nennt ausdrücklich Begriffs**fragen**.
- **Fix:**
  - Die Kategorie „term“ nur bei einem Fragemuster auslösen, z. B. normalisiert `was ist|was sind|was heisst|was bedeutet|was macht|wie funktioniert|erklaer` oder Stichwort + `?` ohne Hilfe-Wörter.
  - Alternativ Hilfe-Signale (`weiter`, `haenge`, `hilfe`, `wo`, `wie komme`, `geht nicht`, `finde`) vor die Begriffe stellen und dann `stand` liefern.
  - Tests ergänzen: Die drei Beispiele oben ergeben `ask.stand`, „Was ist ein Router?“ ergibt `ask.term.router`.

---

## Soll

### S1 Smartphone-Dialog: Die Fokus-Rückgabe hängt an `document.activeElement` statt am übergebenen Auslöser
- **Fundstellen:** `src/ui/Phone.tsx:33` (`open: (target, _opener, …)` verwirft den Auslöser), `src/ui/Modal.tsx:31`
- **Befund:** Der Desktop gibt `e.currentTarget` ausdrücklich weiter, das Smartphone nicht. Das Modal merkt sich das Element, das beim ersten Rendern fokussiert ist. In Safari (macOS/iOS) bekommt ein angeklickter `<button>` keinen Fokus. Dann ist `activeElement` gleich `body`, und nach Escape landet der Fokus auf der Szene statt auf dem Verweis. Der jsdom-Test (`src/ui/lexikon.test.tsx:95`) bildet das nicht ab.
- **Fix:** `opener` im Smartphone-Zustand speichern (`setLex({…, opener})`) und dem Modal eine optionale Prop `returnFocus?: HTMLElement | null` geben, die Vorrang vor `activeElement` hat.

### S2 Neue Wikipedia-URL braucht eine Prüfung von Hand und eine Entscheidung zur Zielgruppe
- **Fundstelle:** `src/content/de/encyclopedia/ip-dns.ts:43-49` (`https://de.wikipedia.org/wiki/Ping_(Datenübertragung)`, `audience: 'jugendliche'`)
- **Befund:** Der Abruf war möglich, der Inhalt ist zusammengefasst über WebFetch geprüft.
  - Die Einleitung ist verständlich. Der Abschnitt „Round Trip Delay“ ist für 10- bis 16-Jährige schwer (ICMP, Orthodrome, Verkürzungsfaktor).
  - Es gibt keine Angriffsanleitung und keine Optionen wie `-f`/`-l`/`-t`.
  - „Ping of Death“ steht nur unter „Siehe auch“. Unter „Verwandte Programme“ steht `hping` (Manipulation von Flags und Ports, ohne Befehle).
  - Das Beispiel nutzt einen echten Host (`www.google.de`, Screenshot).
  - Unter **Weblinks stehen Online-Ping-Dienste**. Ein Kind kommt damit zwei Klicks weiter zu einem Werkzeug, das beliebige echte Ziele anpingt.
- **Urteil:** Für Jugendliche (etwa ab 14) vertretbar, für das untere Ende der Zielgruppe zu technisch. Die Online-Ping-Dienste widersprechen dem Geist von „keine Werkzeuge gegen echte Ziele“, liegen aber außerhalb unserer Kontrolle.
- **Fix:**
  - Die Prüfung von Hand in `docs/ENZYKLOPAEDIE-PFLEGE.md` (Prüfprotokoll) mit Datum vermerken.
  - Empfehlung: `audience: 'erwachsene'` setzen oder den Link streichen, weil der Begriff „Ping“ das Thema schon gut abdeckt.
  - Wenn er bleibt, `checkedAt` erst nach der Prüfung von Hand setzen (Kommentar in Zeile 43 sagt „nur HTTP 200“).

### S3 `term.example.ls` ist für das Budget gekürzt und dabei für Kinder unverständlicher geworden
- **Fundstelle:** `src/content/de/ui.ts:479` („ls -a zeigt auch versteckte Dateien (.name).“), Gegenrechnung in `src/content/mission2.content.test.ts:51`
- **Befund:** Die Rechnung stimmt: −5 Wörter (15 → 10) und +5 Wörter („Mehr im Lexikon: lexikon ls“), M2 bleibt bei 900. „(.name)“ ist für 10-Jährige aber ein Rätsel, „deren Name mit einem Punkt beginnt“ war klar.
- **Fix:** „Beispiele: ls Dokumente · ls -a zeigt auch versteckte Punkt-Dateien.“ (9 Wörter, also 1 Wort Puffer). Den Festwert im M2-Test anpassen oder bei 900 lassen, falls an anderer Stelle 1 Wort dazukommt.

### S4 Browser-Abnahme 7.4 steht aus, und die Taskleiste kann Fensterknöpfe abschneiden
- **Fundstellen:** `openspec/changes/add-lexikon-verweise/tasks.md:57`, `src/ui/styles.css:244` (`.taskbar-windows { overflow: hidden }`)
- **Befund:** Mit dem Lexikon kommt ein weiterer Fensterknopf dazu. design.md (Tabelle, Zeile 209) behauptet einen „scrollenden Bereich“, das CSS hat aber `overflow: hidden`. Bei 1024 × 768 „Sehr groß“ mit vielen Fenstern kann ein Knopf unerreichbar abgeschnitten werden (Tastatur und Maus). Der Dev-Bericht nennt das selbst als offen.
- **Fix:**
  - 7.4 durchführen.
  - Falls ein Knopf abgeschnitten wird: `overflow-x: auto` mit schmalem Scrollbalken, oder die Labels unter einer Breite nur als Symbol zeigen.
  - design.md Zeile 209 korrigieren.

### S5 Fehlende Tests zu M1 und S1
- **Fundstellen:** `src/logic/ask.test.ts` (nur Positivfälle, Zeilen ~150-180), `src/ui/lexikon.test.tsx:95`
- **Fix:**
  - Negativfälle zu M1 („Ich komme beim Router nicht weiter“ → `ask.stand`).
  - Smartphone-Test, in dem der Verweis per `fireEvent.click` ohne vorherigen Fokus ausgelöst wird (simuliert Safari). Danach Escape und Fokus auf dem Verweis prüfen.

---

## Kann

| # | Fundstelle | Befund | Fix |
|---|---|---|---|
| K1 | `openspec/changes/add-lexikon-verweise/specs/encyclopedia/spec.md:72` | „Kein Begriff MUST Aufrufe oder Optionen echter Werkzeuge zeigen“ passt wörtlich nicht zum Inhalt: `cd ..`, `ipconfig`, `ip`/`ifconfig`, `nslookup`, `grep`, die Pipe `\|` (`dateien-ordner.ts:55`, `ip-dns.ts:74`, `terminal.ts:44`). Gemeint sind offensichtlich Angriffswerkzeuge (Test prüft `BLOCKED_COMMANDS`). | Spec präzisieren: „keine Angriffs- oder Scan-Werkzeuge (Liste `BLOCKED`), keine Ziele außerhalb reservierter Adressen“. |
| K2 | `src/content/de/texts.ts:186-188` | Der Verweis „Neustart“ → Autostart in der freiwilligen M2-Challenge beantwortet die Challenge-Frage („Kommt er nach einem Neustart wieder?“) vorweg. Lösung (Datei/Zeile) bleibt verborgen, also unkritisch. | Optional den Verweis auf „systemhelper“/„Programm“ legen oder in der Challenge-Nachricht ganz weglassen. |
| K3 | `src/ui/Desktop.tsx:211` | Ein Klick auf das Symbol, während das Lexikon offen ist, setzt `lexikon.open(null)` und springt aus dem gelesenen Artikel zur Übersicht. | Bei offenem Fenster nur nach vorn holen (`open('lexikon')` ohne neuen `nav`). |
| K4 | `src/ui/styles.css:305` | Die angesprungene Begriffs-Überschrift hat `outline: none`. Die Markierung `.enc-term-target` (Rand links) ersetzt das, verschwindet aber nicht beim Weitertabben. Damit stimmen Fokus und Markierung nicht überein. Konsistent mit `styles.css:288`. | Hinnehmbar; optional dezenten Fokusring auf `[data-term-heading]:focus-visible`. |
| K5 | `src/ui/useT.ts:30` | `rich()` füllt Platzhalter nur im Klartext, nicht im Linktext. Ein `{name}` im Linktext bliebe roh stehen. Abgesichert durch den Test „kein Platzhalter im Linktext“ (`lexikon-verweise.content.test.ts:75`). | Kommentar in `useT.ts` ergänzen oder `label` ebenfalls mit `fillParams` füllen. |
| K6 | `src/content/de/encyclopedia/hashes-pruefsummen.ts:59` | „Die Absender:in“: Gendern mit Doppelpunkt, aber mit festem Artikel „die“. | „Wer die Datei verschickt, nennt dir …“ (neutral, kindgerechter). |
| K7 | `src/content/de/encyclopedia/dateien-ordner.ts:62` | „Windows merkt es sich stattdessen als Eigenschaft der Datei.“ Unklar, worauf sich „es“ bezieht. | „Windows speichert stattdessen ein Merkmal ‚versteckt‘ an der Datei.“ |
| K8 | `src/content/de/ask.ts:131` | „Im Deutschen ist E vorn.“ ist umgangssprachlich und mehrdeutig (das Lektorat hat „H vorn“ aus demselben Grund geändert). | „Im Deutschen ist E der häufigste Buchstabe.“ |
| K9 | `src/content/de/encyclopedia/ip-dns.ts:59` | „Viele Pings auf einmal … kann strafbar sein“ ohne Paragraf. Das Handbuch nennt für Lahmlegen § 303b. | Optional „(§ 303b StGB, Computersabotage)“ anhängen, falls die Wortgrenze reicht. |
| K10 | `src/content/de/encyclopedia/ip-dns.ts:64` | Traceroute: Das Stichwort „Lebensdauer“ steht in den Keywords, im Text fehlt das Wort (die Erklärung selbst ist korrekt). | Einen Halbsatz „Diese Zahl heißt Lebensdauer (TTL).“ ergänzen. |
| K11 | `openspec/changes/add-lexikon-verweise/design.md:13,187,251` | Dort steht M4 = 895, der Test pinnt 899 (`mission4.content.test.ts:101`). | design.md auf 899 aktualisieren. |

---

## Geprüft ohne Befund

**Sicherheit**
- `parseLexLinks` (`src/logic/lexikon.ts:15-33`): Ziel per Whitelist-Regex (kebab-case, optional `#begriff`). Ungültiges Markup bleibt Text, kein ReDoS (die Zeichenklasse endet an `[`).
- Kein `dangerouslySetInnerHTML`. `GameText` rendert nur Strings und `<button>`.
- Das Markup wird vor `fillParams` gelesen (`useT.ts:28-30`). Der Name ist zusätzlich auf `[A-Za-z0-9ÄÖÜäöüß_-]` begrenzt (`NameForm.tsx:8`).
- Verweise führen nie nach außen. Externe Links laufen weiter über `links.ts` (Whitelist) und den Hinweisdialog.

**`__proto__` und Co.**
- Abgefangen über `Object.hasOwn` (`lexikon.ts:75,102`, `terminal.ts:247`), die Array-Suche in `findArticle`/`findTerm` und den `TARGET`-Regex.
- `sanitizeTermLine` prüft `lexikon.open` (Ziel löst auf), `lexikon.search` (≤ 40 Zeichen) und `help.lexikon` (`COMMAND_TERMS`).
- Abgedeckt durch Tests (`lexikon.test.ts:49-56,136`, `terminal.test.ts:293`).

**Spoiler**
- Begriffe sind im Spoiler-Test (`encyclopedia.test.ts`: `prose`, `allText`, Lösungsmarker aus Kiste und Übergabe).
- Keine 3170, kein `kill`, kein `ls -a`, kein Lena-Pfad, kein `MOND-KICKER-TEE-42`, kein Krümel, keine Verschiebung 7 (Beispiele nutzen 3), keine Lösungs-IP.
- Nur 192.0.2/203.0.113 und `.example` kommen vor.
- Verweise sind erst ab dem Handbuch-Eintrag aktiv (`GameText`, `LexButton`, `lexikonRequest`, Nyx). Test 5.5 deckt alle Durchspiele samt Challenge und Direkteinstieg ab.
- Die nslookup-Aussage „anderen DNS-Server fragen“ steht schon im Handbuch-Eintrag `dns`.

**Inhalt**
- Technisch korrekt: Ping/ICMP, Traceroute/TTL-Prinzip, DNS, Gateway, private Bereiche (vereinfacht ohne 172.16/12, vertretbar), Portscan (offen/zu/keine Antwort), Prozesse/PID, grep/Pipe, Autostart (Task-Manager), Häufigkeitsanalyse (E, N, I, S, R), Prüfsumme, Kerckhoffs (Fix aus dem Lektorat umgesetzt).
- § 202a/§ 202c bei Portscan, § 202a bei Router, Auftrag/Erlaubnis bei Ping, Portscan und Router.
- Keine Anleitungen gegen echte Ziele.

**Lesebudgets**
- M2 = 900: Die neue help-Zeile (+5) ist durch das gekürzte `term.example.ls` (−5) ausgeglichen.
- M3 = 900 unverändert: Der Pflichtweg tippt kein `help <befehl>`, und Markup ist wortneutral, weil `[[ziel|wort]]` ein Token pro Wort bleibt (auch ohne `plainText`).
- Die neue `help`-Übersichtszeile „lexikon …“ zählt in keinem Pflichtweg.

**Integration**
- `lexikon` ist nicht in `REMOTE_APPS` (`device.ts:16`), getestet für die Fernsitzung.
- Nicht in `apps`/`newApps`, kein `openedApp` (`Desktop.tsx:137`), kein `attn`.
- Das Handbuch ohne Reiter ist konsistent: Die Brücke über `showHandbookEntry` puffert, wenn die Handbuch-App noch nicht offen ist.
- Startprofile M3/M4 enthalten die Handbuch-Einträge der früheren Missionen (`missions.ts:82,101`). Verweise sind beim Direkteinstieg richtig frei bzw. gesperrt (Test).

**Barrierefreiheit**
- Name „{Linktext}, im Lexikon nachschlagen“ (Label-in-Name erfüllt), 📖 `aria-hidden`, Fokusring `:focus-visible`.
- Desktop gibt den Fokus an den Auslöser bzw. an das Symbol zurück, das Terminal an die Eingabezeile.
- Smartphone-Modal mit `max-height: 90vh; overflow: auto`, Escape und Schließen-Knopf.

**Tests**
- Keine vakuösen Tests gefunden. Die Freischaltungs- und Erstvorkommen-Tests zählen ihre Treffer (`> 0`, `> 30`).
- Der Rückweg-Test startet mit „Kodex“ als erstem Eintrag, prüft also wirklich den Sprung zu „Passwörter“.
# Browser-Abnahme Lexikon (Orchestrator, 2026-12-13)
Getestet: M3-Direkteinstieg, Stil root, Schrift "Sehr groß", 1024×768, Port 4179. Keine Konsolenfehler.

OK:
- Im Chat erscheint der Verweis „Passwort-Manager📖“, aria-label „…, im Lexikon nachschlagen“.
- Klick öffnet das Lexikon-Fenster bei „Passwort-Manager und Fernzugriff“, der Fokus liegt auf der h3.
- Nach dem Schließen springt der Fokus zurück auf den Verweis.
- `lexikon __proto__` liefert sauber „keinen Artikel“.
- `help ping` zeigt eine kurze Erklärung und „Mehr im Lexikon: lexikon ping“.

Befunde:
- B1 (Soll, Taskleiste): Bei 10 offenen Fenstern (Sehr groß, 1024×768) bleiben die Fensterknöpfe bei min. 57 px stehen. Die Zone ist 236 px breit, der Inhalt 673 px, `overflow: hidden`. Sichtbar sind nur Terminal, Mail, Handbuch und ein halbes Lexikon. Sechs Fenster sind per Taskleiste nicht erreichbar. Kein Scrollbalken, aber abgeschnitten. Fix-Idee: Ab Platzmangel nur das Symbol zeigen (ca. 32 px). Reicht das nicht, ein „+N“-Überlaufmenü bzw. eine Liste anbieten. Alternativ umbrechen ist nicht erlaubt (eine Zeile). Mit Test: Alle offenen Fenster sind über die Taskleiste erreichbar (ggf. über das Überlaufmenü).
- B2 (Soll, Fokus): `lexikon <wort>` im Terminal öffnet das Lexikon-Fenster und setzt den Fokus in dessen Suchfeld. Weitertippen landet in der Lexikon-Suche statt im Terminal (passiert mir beim Test). Vorschlag: Bei Aufruf aus dem Terminal bleibt der Fokus im Terminal und das Lexikon öffnet sich daneben bzw. vorn ohne Fokus. Oder: Der Fokus geht auf die Artikel-Überschrift (nicht auf das Eingabefeld), und der Terminal-Text sagt „Lexikon geöffnet – Esc bringt dich zurück“. Entscheide; Hauptsache, Tastaturnutzer:innen verlieren keine Eingaben.

## Nachabnahme (Orchestrator)
Taskleiste: 12 Fenster, Sehr groß, 1024×768 → 3 Symbole + „+9“, Liste mit Fokus und Escape zurück auf den Knopf. `lexikon ping` fokussiert die Überschrift „Ping“, Escape zurück ins Terminal-Eingabefeld. Offen fürs Lektorat: „Laptop“ (Story) vs. „Notebook“ (Taskleiste).
