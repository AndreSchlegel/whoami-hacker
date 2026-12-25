# Arbeitsweise

So entwickeln mehrere Claude-Sessions und Subagents „whoami: Hacker“ gemeinsam weiter.

## Rollen

| Rolle | Art | Modell / Effort | Auftrag |
|---|---|---|---|
| Orchestrator | Session | Opus | Plant, entscheidet, merged. Einzige Rolle mit Commits auf `main` |
| Game-Designer | Subagent, lesend | Opus, high | Spielfluss, Motivation, Schwierigkeitskurve, Konzept Mission 2 |
| Didaktik & Jugendschutz | Subagent, lesend | Opus, high | Lernziele, Altersgerechtheit 10–16, Grooming-, Sucht- und Rechtsrisiken (§ 202a StGB), Texte für Eltern |
| Grafik & UX | Subagent (Prüfung) bzw. Session im Worktree (Umsetzung) | Sonnet, medium | Neon-Look, Lesbarkeit, Barrierefreiheit, Screenshots |
| Developer | Session im Worktree | Sonnet, high (Architektur: Opus) | Umsetzung beschlossener Changes, Tests zuerst |
| Code-Reviewer | Subagent, lesend | Opus, high | Diff-Review je Branch: Korrektheit, Einfachheit |
| Security & Datenschutz | Subagent, lesend | Opus, high | Keine Datenabflüsse, CSP, `npm audit`, keine Geheimnisse, Pages-Workflow mit minimalen Rechten |
| QA / Playtester | Session, lesend plus Browser | Sonnet, medium | Durchspielen aller Stile, nur Tastatur, Zeitmessung, Fehlerliste |
| Text & Lektorat | Subagent, lesend | Sonnet, medium | Deutsch, Gendern mit Doppelpunkt, Lesbarkeit für 10-Jährige, Nyx' Ton |

Opus für Urteile und Design, Sonnet oder Haiku für mechanische Prüfungen und Durchspielen.

## Regeln

- **Nur der Orchestrator entscheidet und merged.** Agents liefern Befunde oder Branches, nie Commits auf `main`.
- **Lesende Rollen ändern keine Dateien.** Der Orchestrator legt ihren Bericht kurz in `docs/reviews/<datum>-<rolle>.md` ab: Befunde mit Schweregrad, `Datei:Zeile` und Vorschlag.
- **Schreibende Rollen** arbeiten je in einem eigenen Git-Worktree und Branch (`feat/…`, `fix/…`, `design/…`).
- **Ein Dateibereich hat zu jeder Zeit genau einen Schreiber** (Tabelle unten).
- Keine Geheimnisse, Tokens oder persönlichen Daten ins Repo oder in Agent-Briefs.
- Nichts pushen, veröffentlichen oder bei GitHub anlegen ohne ausdrückliche Zustimmung der Projektverantwortlichen.

## Neue Missionen ab Mission 5

- **Reihenfolge:** 5, 6, 7, 8, 9, dann alle weiteren. Ein Test prüft die Missionsliste. Beats kommen nur ans Ende: Einen Beat, der vor dem Stand laufender Spiele eingefügt wird, sieht dort niemand.
- **Dateien:** je eine in `src/content/de/story/`, `texts/` und `ui/`, eingetragen in der jeweiligen `index.ts`. Doppelte Schlüssel meldet ein Test.
- **Ende:** letzter Beat mit `missionEnd` und `until: ['mission.closed:<id>']`, Inhalt in `missionEnds.ts`. Kein Rang.
- **Spielstand:** keine neue Version. Markierungen und Regler heißen `<mission>-<aufgabe>` bzw. `<mission>-<aufgabe>-<teil>` und stehen in `registers.ts`. Einträge dort nie entfernen oder enger fassen.
- **Heikle Missionen:** `sensitive` in `MISSIONS`, Beats `<id>-tor` und `<id>-ende`, nie `start.direct:<id>`. Vorbild ist die Test-Mission in `src/test/m99.ts`.
- **Tests für jede Mission:** Satz- und Zeichengrenzen der Texte, dazu der Kettentest „Direktstart, dann nächste Mission“. Durchspiel in `src/test/plays.ts` eintragen.

## Vom Befund zum Merge

1. Befunde aus Reviews werden zu Tasks mit Priorität **Muss / Soll / Kann** und werden einem Schreiber zugeteilt.
2. Größere Änderungen laufen als OpenSpec-Change (propose → apply → archive). Kleine Fixes reichen als Branch mit Test.
3. Vor jedem Merge: `npm test` und `npm run build` grün, Reviewer-Subagent auf dem Diff, bei UI-Änderungen ein kurzer Browser-Check.
4. Nach grünem Review, grünen Tests/Build und Browser-Check merged der Orchestrator selbstständig und startet die nächsten geplanten Pakete, ohne nachzufragen. Gefragt wird nur bei echten Entscheidungen (Inhalt, Gestaltung, Grundsätze) und bei Außenwirkung (GitHub, Push, Veröffentlichung).
5. Konflikte zwischen Rollen (etwa Design gegen Didaktik) entscheidet der Orchestrator. Grundsatzfragen gehen an die Projektverantwortlichen.

## Wer arbeitet gerade woran

| Rolle | Branch | Dateibereich | Status |
|---|---|---|---|
| Developer A (Engine) | – | – | Export-Kompression (3.388 → 1.090 Zeichen), Terminal-Verlauf, `loadRejected` gemergt |
| UX | – | – | Skip-Link, Sicherungs-Hinweis, Tastatur-Audit gemergt |
| QA | – | – | Abnahme Task 12.1 bestanden |
| Developer B (Inhalte) | – | – | M4–M7, E1–E8, R6 gemergt |

## Zwischenstand

- 2026-12-12: Repository angelegt, Pages-Workflow vorbereitet (Rechte je Job, Actions per SHA gepinnt).
- 2026-12-12: Erste Prüfrunde mit sieben Rollen abgeschlossen, siehe [reviews/2026-12-12-uebersicht.md](reviews/2026-12-12-uebersicht.md). GitHub-Repo noch nicht angelegt (Freigabe ausstehend).
- 2026-12-12: Entscheidungen E1–E8 per Interview geklärt, siehe [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md).
- 2026-12-12: `claude/persistenz-basis-a82319` (M1, M2) und `claude/desktop-fokus-9333d2` (M3) nach Review gemergt; 160 Tests grün, Browser-Check (Fokus bei Mausklick, Escape, Fokus-Rückgabe) ok.
- 2026-12-12: `claude/inhalte-jugendschutz-793452` nach Code- und Didaktik-Review gemergt (175 Tests); Domain `neon-kollektiv.example`; KONZEPT und OpenSpec-Design an E1–E8 angeglichen. Offen vor Veröffentlichung: Impressum und Datenschutzerklärung (2026-12-13 entschieden: entfallen, siehe ENTSCHEIDUNGEN V1).
- 2026-12-12: `claude/export-terminal-c95d7c` nach Review gemergt (194 Tests): Export-Format 2 mit deflate-raw, Zip-Bomben-Schutz, Terminal-Verlauf (Speicherversion 4).
- 2026-12-12: `claude/skiplink-fokus-audit-8d8d7a` nach Review gemergt (203 Tests); Browser-Check Skip-Link/Fokusring ok. Nächster Schritt: QA-Abnahme Task 12.1, danach `add-prolog-mission-1` archivieren und Mission 2 vorschlagen.
- 2026-12-12: QA-Abnahme Task 12.1 bestanden (alle Stile nur mit Tastatur, Bericht `reviews/2026-12-12-qa-abnahme.md`). `add-prolog-mission-1` archiviert, Specs nach `openspec/specs` übernommen. Begleiteter Kinder-Playtest steht weiter aus.
- 2026-12-12: Soll-Paket gemergt (209 Tests; UI-Texte in `content/de/ui.ts`/`world.ts`, CSP nur im Build, im Preview ohne Konsolenmeldungen). Mission-2-Change nach Game-Design-/Didaktik-Review und Entscheidungen O1–O9 auf main. Nächstes: Change für O7/O8 (vor Mission 2), danach Umsetzung Mission 2 nach Dateibereichen.
- 2026-12-12: O7/O8 gemergt und archiviert (223 Tests). Drei weitere Pläne reviewt (Lexikon, Hervorhebung/Ränge/Missionsauswahl, Notebook-Rahmen/Hintergründe); Entscheidungen in ENTSCHEIDUNGEN.md. Planungs-Branches `claude/optimistic-pasteur-1f2a2e` (Lexikon) und `claude/vibrant-lalande-0bc753` (Hervorhebung + Notebook) werden nachgebessert, dann auf main gemergt.
- **Umsetzungsreihenfolge:** 1. Lexikon → 2. Hervorhebung/Ränge/Missionsauswahl → 3. Notebook-Layout (Container-Einheiten) → 4. Mission 2 (Spielstand v6) → 5. Notebook-Spielstand (nächste freie Version). Parallel nur, wo sich Dateibereiche nicht überschneiden (fast alle teilen `styles.css`, `ui.ts`, `theme.test.ts`).
- 2026-12-12: Lexikon, Hervorhebung/Ränge/Missionsauswahl, Notebook-Rahmen/Hintergründe (Spielstand v6) und Mission 2 (Spielstand v7) umgesetzt, reviewt, im Browser geprüft, gemergt und archiviert. 698 Tests, 15 Capabilities, keine offenen OpenSpec-Changes. Offen: begleiteter Kinder-Playtest (Prolog bis Mission 2), Impressum/Datenschutz vor Veröffentlichung, GitHub-Repo nach Freigabe, Prolog-Schluss p7–p9 straffen (Entscheidung offen), Datenstrom-Hintergrund ggf. kräftiger, alte Worktrees aufräumen.
- 2026-12-12: Mission 3 „Wege durchs Netz“ (Spielstand v8, Netzwerkkarte, Rang Flare) geplant, F1–F5 entschieden, umgesetzt, reviewt (1 Muss, 5 Soll behoben), im Browser geprüft (admin/root, 1024×768 Sehr groß), gemergt und archiviert. 906 Tests, 17 Specs, keine offenen OpenSpec-Changes. Offen zusätzlich: Kinder-Playtest bis Mission 3 inkl. Screenreader-Stichprobe Netzwerkkarte und Zeitmessung; ein einmaliger Test-Flake nach dem Merge (2 Tests, danach 3× grün) beobachten.
- 2026-12-13: Mission 4 „Geheimbotschaften“ (Spielstand v9, Kryptolabor, Postfach der Kiste, Kiwi, Rang Neon) geplant, F1–F5 entschieden, umgesetzt, reviewt (1 Muss, 6 Soll, 15 Kann behoben), im Browser vollständig bis Neon gespielt (admin, 1024×768 Sehr groß), gemergt und archiviert. **MVP (Prolog bis Mission 4) komplett.** 1189 Tests, 20 Specs, keine offenen OpenSpec-Changes. Offen: Kinder-Playtest Prolog bis Mission 4 (inkl. Screenreader-Stichproben Netzwerkkarte/Kryptolabor, Zeitmessung), Impressum/Datenschutz, GitHub-Repo nach Freigabe, Prolog-Schluss p7–p9 (Entscheidung offen), CSS-Test in `mission3.ui.test.tsx` 5.5 liest leere CSS (wie in M4 behoben), Rückblick im Neon-Abschluss nennt bei Direkteinstieg Erlebnisse früherer Missionen, alte Worktrees aufräumen.
- 2026-12-13: Selbsttest durch die Nutzerin bzw. den Nutzer → vier Changes geplant (Orientierung, Anmeldung, Lexikon-Verweise, Neon-Optik), 22 Fragen entschieden (F7 Bericht in Mail-App, A2 Passwort-Manager in M1 abweichend). `add-orientierung-und-hinweise` umgesetzt, reviewt (1 Muss, 6 Soll behoben), im Browser geprüft, gemergt und archiviert: Spielstand v10, 1379 Tests, 25 Specs. Offen: Screenreader/Tastatur im Accordion, Farbabnahme, Lektorat → Kinder-Playtest; Verbindung zum ag-pc bleibt nach M2 bestehen (→ Anmelde-Change).
- 2026-12-13: `add-anmeldung-fremde-geraete` umgesetzt (verbinde/trennen, Passwort-Manager ab Ende M1, Freigabe endet mit dem Auftrag), reviewt (4 Muss, u. a. Passwort-Argument im Klartext und Deadlock an der M2-Grenze, behoben), im Browser geprüft, gemergt, archiviert. Spielstand v11, 1538 Tests, 27 Specs. Lesebudgets admin: M1 877 (Zählung korrigiert), M2 900, M3 900, M4 899. Offen: M1-Einrichtung und M3/M4 im Browser, Didaktik/Lektorat → Kinder-Playtest.
- 2026-12-13: `add-lexikon-verweise` umgesetzt (16 Begriffe, Lexikon-Fenster, Verweise in Chat/Mail/Handbuch, `lexikon`/`man`, Nyx-Begriffsfragen), reviewt (1 Muss: Begriffsantwort nur bei Fragemuster; Wikipedia-Ping-Link gestrichen), Taskleiste mit Symbol-Modus und „+N“-Überlauf, im Browser geprüft, gemergt, archiviert. 1655 Tests, 28 Specs. Lesebudgets admin: M1 877, M2 899, M3 900, M4 899. Offen: Smartphone-Dialog, VoiceOver, Lektorat („Laptop“ vs. „Notebook“) → Kinder-Playtest.
- 2026-12-13: `add-neon-optik` umgesetzt (15 eigene Linien-Symbole als Inline-SVG, 5 Farbgruppen, ruhiger Linien-Glow getrennt vom Hinweis-Rahmen, Notebook-Rahmen mit Außenabstand), reviewt (0 Muss, 7 Soll behoben), im Browser geprüft, gemergt, archiviert. Alle vier Changes aus dem Selbsttest abgeschlossen. 1754 Tests, 29 Specs. Offen: forced-colors/reduced-motion im Browser, Farbabnahme → Kinder-Playtest.
- 2026-12-22: Missionen 5 bis 8 samt Vorarbeit (Auftragsmappe, Schutzrahmen, „Hilfe für dich“) umgesetzt, unabhängig geprüft und im Browser gespielt, Berichte unter [reviews/2026-12-22-ausbau](reviews/2026-12-22-ausbau/README.md). Notlagen-Erkennung in „Frag Nyx“ verbessert (Figurennamen schwächten sie ab). Offen: Fachstelle zu Mission 7 und 8 (B8: nach der Veröffentlichung), Kinder-Playtest, Screenreader, EU-Aussagen am Veröffentlichungstag. Die Changes bleiben bis dahin offen.
- 2026-12-22: Testlauf mit sieben unabhängigen Prüfungen und zwei Blindtests, Bericht unter [reviews/2026-12-22-testlauf](reviews/2026-12-22-testlauf/README.md). Wichtigster Fund: Floskeln verdeckten Hilferufe in „Frag Nyx“. Offen: Paket B (Bedienung bei großer Schrift), Fachstelle, Kinder-Playtest, Screenreader.
- 2026-12-23: Terminal-Befehle erklären, wofür ihr Name steht (Hilfe, Handbuch, Lexikon, Karten, Videos, „Frag Nyx“); Review unter [reviews/2026-12-23-review-befehlsnamen.md](reviews/2026-12-23-review-befehlsnamen.md).
- 2026-12-23: Gremium aus drei Agenten (Spielspaß, Lernen, Gestaltung), zehn Themen beschlossen und gebaut: fremde Rechner im eigenen Fenster „Fernwartung“, Weg eines Namens, Warnzeichen antippen, Geheimschrift live, Übungskiste, Missionsende mit Signets, Bilder in Handbuch, Lexikon und Fotobox. Bericht unter [reviews/2026-12-23-gremium](reviews/2026-12-23-gremium/README.md). Offen: Feed-Labor (S5), Übungsecke (L8), Übungskiste Stufe 2, Kinder-Playtest, Screenreader.
- 2026-12-25: „Hack in 60 Sekunden“, Mission 9 „Der Cheat“ mit Mini-Spiel „Dachkatze“, Spielwerkstatt und drei Einstiege (Zocken, Geschichte, Basteln) nach Dreier-Gremium umgesetzt, zweifach reviewt, im Browser geprüft und lokal gemergt; siehe [reviews/2026-12-25-zocken/README.md](reviews/2026-12-25-zocken/README.md). 3.786 Tests grün. Offen: Kinder-Playtest, Touch, Screenreader.
- 2026-12-25: Avatar-Auswahl nach Rückmeldung: Bild und Farbe in zwei getrennten Kästen mit eigener Überschrift, 15 neue Bilder (jetzt 24 mit Initiale). Tests grün; Tastatur, Einstellungen und „Sehr groß“ im Browser geprüft.
- 2026-12-25: Chat nach Rückmeldung: Hilfe aufklappbar und erklärt („Niemand da zum Reden?“), es antwortet, wer schon geschrieben hat (Direkteinstieg Mission 9: Raptor, bis Nyx sich vorstellt), Fragen bleiben an ihrer Stelle im Verlauf, Klick auf einen Namen öffnet das Profil mit Prüfcode.
