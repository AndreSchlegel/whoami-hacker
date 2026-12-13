# Review: Aufräumen vor der ersten Veröffentlichung

- **Branch:** `chore/release-aufraeumen` (3 Commits), gemergt in `main`
- **Reviewer:** Subagent (Sonnet, lesend)

## Änderungen

- README: Umfang (Prolog und vier Missionen, Lexikon, Spielstile), Ordnertabelle und Node-Voraussetzung aktualisiert.
- `package.json` und Lockfile: `engines` mit `^22.22.2 || ^24.15.0 || >=26.0.0`, abgeleitet aus den Anforderungen von Vitest und jsdom.
- Vier Review-Notizen: absolute lokale Pfade auf relative gekürzt.

## Befunde

- **Soll (umgesetzt):** Die erste Node-Angabe „22.22 oder neuer“ schloss Node 23, 24.0–24.14 und 25 fälschlich ein. Jetzt genau nach den `engines`-Feldern, zusätzlich als `engines` im Projekt.
- **Kann (umgesetzt):** Doppelter Doppelpunkt im Umfang-Satz aufgelöst.
- **Kann (offen):** `KONZEPT.md` beschreibt noch den Stand des ersten Prototyps.
- **Kann (offen, Entscheidung):** Fehlende `LICENSE`, Impressum und Datenschutz, voller Name in der Git-Historie. Die alten Commits der vier Review-Notizen enthalten die lokalen Pfade weiterhin.

## Prüfung

1767 Tests grün, `tsc -b` und Build grün. Keine UI-Änderung, daher kein Browser-Check.

## Nachtrag

Impressum und Datenschutzerklärung entfallen (ENTSCHEIDUNGEN V1). Lizenz: MIT. Damit sind auch D1 in `2026-12-12-didaktik.md` und M7 in `2026-12-12-uebersicht.md` erledigt.
