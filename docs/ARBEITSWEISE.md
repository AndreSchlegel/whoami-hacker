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

## Vom Befund zum Merge

1. Befunde aus Reviews werden zu Tasks mit Priorität **Muss / Soll / Kann** und werden einem Schreiber zugeteilt.
2. Größere Änderungen laufen als OpenSpec-Change (propose → apply → archive). Kleine Fixes reichen als Branch mit Test.
3. Vor jedem Merge: `npm test` und `npm run build` grün, Reviewer-Subagent auf dem Diff, bei UI-Änderungen ein kurzer Browser-Check.
4. Konflikte zwischen Rollen (etwa Design gegen Didaktik) entscheidet der Orchestrator. Grundsatzfragen gehen an die Projektverantwortlichen.

## Wer arbeitet gerade woran

| Rolle | Branch | Dateibereich | Status |
|---|---|---|---|
| Developer A (Engine) | – | – | M1, M2 gemergt; Export-Kompression/Terminal-Verlauf erst nach Merge von Developer B (Überschneidung `src/engine`) |
| UX | – | – | M3 gemergt; offen: Skip-Link, Anzeige gesicherter Spielstände (nach Developer B) |
| Developer B (Inhalte) | `feat/inhalte-jugendschutz` | `src/content/de/**`, `src/logic/**`; minimal `src/engine/reducer.ts`, `persistence.ts`, StartScreen, Login-Felder | M4, M5, M7, E5, R6, Lektorat in Arbeit |

## Zwischenstand

- 2026-12-12: Repository angelegt, Pages-Workflow vorbereitet (Rechte je Job, Actions per SHA gepinnt).
- 2026-12-12: Erste Prüfrunde mit sieben Rollen abgeschlossen, siehe [reviews/2026-12-12-uebersicht.md](reviews/2026-12-12-uebersicht.md). GitHub-Repo noch nicht angelegt (Freigabe ausstehend).
- 2026-12-12: Entscheidungen E1–E8 per Interview geklärt, siehe [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md).
- 2026-12-12: `claude/persistenz-basis-a82319` (M1, M2) und `claude/desktop-fokus-9333d2` (M3) nach Review gemergt; 160 Tests grün, Browser-Check (Fokus bei Mausklick, Escape, Fokus-Rückgabe) ok.
