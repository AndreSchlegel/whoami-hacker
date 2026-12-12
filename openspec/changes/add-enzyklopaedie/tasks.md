# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung. Gruppe 1 legt die Verträge fest. Danach laufen Gruppe 2 (`src/content/de/encyclopedia`) und Gruppe 3 (`src/ui`) parallel; jede ändert nur ihren Dateibereich. Gruppe 4 prüft die Integration. Die Fragen F1–F4 sind entschieden (design.md, „Entschiedene Fragen“). Dieser Change wird vor dem Hervorhebungs-Change umgesetzt; der baut auf dem Startbildschirm-Knopf auf. Sichtbarer Name: „Lexikon“; Code- und Capability-Name bleiben `encyclopedia`.

## 1. Verträge

- [x] 1.1 `src/content/de/encyclopedia/types.ts` mit `EncyclopediaArticle`, `ExternalLink`, `ArticleBlock` nach design.md D1 sowie `index.ts` mit leerer `ENCYCLOPEDIA`-Liste und Blocknamen; Prüfung: `npm run build` grün, Typ-Test mit einem Beispielartikel
- [x] 1.2 `src/content/de/encyclopedia/links.ts` mit `ALLOWED_HOSTS` (D6) und reiner Funktion `isAllowedLink(url)`; Prüfung: Unit-Tests für https/http, erlaubten/fremden Host, Subdomain-Trick (`de.wikipedia.org.example.com`), Query-Parameter, Benutzerinfo in der URL
- [x] 1.3 UI-Textschlüssel `enc.*` in `src/content/de/ui.ts` (Knopf, Reiter, Suche, kein Treffer, Dialogtexte, Zielgruppen, Screenreader-Hinweis); Prüfung: bestehender Test „alle UI-Schlüssel vorhanden“ grün

## 2. Inhalte (`src/content/de/encyclopedia`)

- [x] 2.1 Inhaltstest `encyclopedia.test.ts` anlegen (zunächst rot): je Artikel Kernsatz vorhanden, Kurzfassung 80–150 Wörter, kein Satz über 20 Wörter in der Kurzfassung, `realLife` nicht leer, 2–4 Links, alle Links `isAllowedLink` und gültiges `checkedAt`, IDs eindeutig, Stichwörter nicht leer, jeder Themenblock hat mindestens einen Artikel; Prüfung: Test läuft
- [x] 2.2 Spoiler-Test: `spoilers.ts` sammelt Lösungs-Token aus den Missionsinhalten (Passwort-Antworten, Prüfcodes, Pfade, Prozessnamen) plus handgepflegte Liste (D7); Test durchsucht alle Artikeltexte normalisiert und mit Wortgrenzen (D7); Prüfung: Test schlägt mit einem absichtlich eingefügten `Kruemel2014` fehl, „Einstellungen“ und „Kilo“ lösen keinen Treffer aus, ohne Einfügung grün
- [x] 2.3 Sicherheits- und Sprachtest: Hacking-Artikel enthalten „Erlaubnis“ und „§ 202a“; Angriffs-Wortliste mit begründeter Ausnahmeliste; Gendern mit Doppelpunkt (D9, Ausnahme für „Hacker“ als zitierten Begriff, Stichwort und in Linktiteln); keine Altersangaben zu Figuren; keine Missionsnamen; Prüfung: Test grün mit allen Artikeln
- [x] 2.4 Artikel aus `openspec/changes/add-enzyklopaedie/inhalte/*.md` übertragen: `osint`, `terminal`, `betriebssystem`, `dateien-ordner`, `prozesse`, `netzwerk-internet`, `ip-dns`, `passwoerter`, `verschluesselung`, `phishing-social-engineering`, `ethik-recht`, inkl. Links mit Prüfdatum aus `inhalte/QUELLEN.md`; Prüfung: Tests 2.1–2.3 grün
- [x] 2.5 Zuordnung `handbook` in den Artikeln (nur IDs, die es in `handbook.ts` gibt; Einträge aus Mission 2 ergänzt erst deren Change) und umgekehrt `encyclopedia`-Verweis in `src/content/de/handbook.ts` (z. B. `passwoerter` ↔ `passwoerter`, `osint` ↔ `osint`); Prüfung: Test, dass jede referenzierte ID existiert
- [x] 2.6 Linkprüfung vor dem Merge erneut manuell durchführen und `checkedAt` aktualisieren; `docs/ENZYKLOPAEDIE-PFLEGE.md` mit Checkliste anlegen; Warn-Test für Prüfdaten älter als 12 Monate (nur `console.warn`, kein Fehlschlag); Prüfung: Dokument liegt vor, Test grün

## 3. Oberfläche (`src/ui`)

- [ ] 3.1 `src/ui/encyclopedia/ArticleList.tsx`: Gruppierung nach Themenblöcken, Suchfeld mit Normalisierung (D3), Trefferzahl `aria-live`, „Suche leeren“; Prüfung: Komponententest „verschluesselung“ findet „Verschlüsselung“, kein Treffer zeigt Hinweis
- [ ] 3.2 `src/ui/encyclopedia/ArticleView.tsx`: Kernsatz, Kurzfassung, `<details>` Vertiefung (root offen, ohne Spielstand admin), „Im echten Leben“, „Weiterlesen“ mit Quelle und Zielgruppe; Handbuch-Verweis nur bei freigeschaltetem Eintrag; Prüfung: Komponententests je Stil und mit/ohne Freischaltung
- [ ] 3.3 `src/ui/encyclopedia/ExternalLink.tsx` + Dialog: Knopf im Artikel öffnet `Modal` mit Domain, Quelle und Hinweistext; „Seite öffnen“ ist ein `<a>` mit `target="_blank"`, `rel="noopener noreferrer"`, `referrerpolicy="no-referrer"`; Fokus beim Öffnen auf „Abbrechen“; Abbrechen/Escape gibt Fokus zurück; Prüfung: Komponententest auf Attribute und Anfangsfokus, dass vor dem Dialog kein `<a href>` nach außen im Artikel steht, und Tastaturtest in `keyboard.test.tsx`
- [ ] 3.4 Reiter „Handbuch“ | „Lexikon“ in `src/ui/apps/Handbook.tsx` (ARIA-Tabs, Pfeiltasten), Verweis „Mehr dazu im Lexikon“ im Handbuch-Eintrag; Zählung „x von y entdeckt“ unverändert; Prüfung: bestehende Handbuch-Tests grün, neue Tests für Reiterwechsel und Verweis
- [ ] 3.5 Startbildschirm (Spec `missions/prolog`): Knopf „Lexikon“ öffnet Vollbild-Ansicht mit „Zurück zum Start“, ohne Spielstand anzulegen; Satz im Panel „Für Erwachsene“; Prüfung: Komponententest, dass `localStorage` unverändert bleibt
- [ ] 3.6 Stile in `styles.css`: externe Links sichtbar anders (Symbol „↗ extern“ als Text), Lesebreite ≤ 70 Zeichen, Schriftgrößen-Variablen; Kontrastpaare in `theme.test.ts`; Prüfung: Theme-Test grün

## 4. Integration

- [ ] 4.1 Netzwerk- und Einbettungsprüfung: Beim Öffnen aller Artikel entstehen keine Netzwerkanfragen, kein `img`/`iframe`/`link rel=prefetch|preconnect` mit fremder Quelle; CSP-String in `vite.config.ts` unverändert (Snapshot); Prüfung: Test erweitert bestehenden Netzwerk-Test
- [ ] 4.2 Spielstand-Prüfung: Artikel lesen und suchen ändert weder Spielstand noch Export-Code; Prüfung: Test vergleicht Export-Code vor/nach
- [ ] 4.3 Manueller Durchlauf im Browser (Build mit CSP): Start → Lexikon → Suche → Artikel → Link-Dialog → neuer Tab; im Spiel Handbuch → Reiter; je Stil; Ergebnis in `docs/playtest.md`; Prüfung: Notiz liegt vor

## Workflow follow-up

- Didaktik-Review der Artikeltexte mit 2–3 Kindern (10 und 14 Jahre): verständlich, Länge ok?
- Neue Missions-Changes ergänzen ihre Lösungs-Token in `spoilers.ts` (Hinweis in deren tasks.md).
- Change nach Abnahme archivieren.
