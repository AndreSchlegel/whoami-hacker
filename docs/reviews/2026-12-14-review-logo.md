# Review: Neon-Logo (2026-12-14)

Branch `claude/design-logo-3aa9c6` (Design-Session), gemergt nach main.

## Änderung
- Startseite: Wortmarke A („whoami:“ Cyan, „Hacker“ Magenta, Cursor „_“ Lime) als Linienzeichnung statt des Glitch-Schriftzugs. Glüht einmal auf (1,2 s), atmet dann (6 s je Zug), der Cursor pulsiert dreimal. `h1` behält den Namen „whoami: Hacker“.
- Favicon C (`public/favicon.svg`), Logo B auf der Elternseite (ruhig) und im README.
- Daten `src/ui/logo.ts`, Komponente `src/ui/GameLogo.tsx`, Tests `src/ui/logo.test.tsx`, Entwürfe und Generator unter `docs/design/`.

Entscheidungen der Nutzerin bzw. des Nutzers: Der Cursor bleibt, der Schein atmet weiter, es gibt ein Favicon.

## Review (Subagent)
Kein Muss. Eingearbeitet: Entscheidungen im Konzept eingetragen, Alt-Text im README gekürzt.
Offen (Sollte): Auf der Startseite atmet der Schein endlos, „Effekte aus“ gibt es dort nicht, nur `prefers-reduced-motion` (WCAG 2.2.2, geringes Risiko bei 0,17 Hz). Dazu kommen kleinere Kann-Punkte: Farben und Animation im Generator doppelt gepflegt, kleine Zeile im Elternlogo, spröder Regex-Test.

## Prüfung
Konflikt mit dem GitHub-Symbol in `StartScreen.tsx` (Importe) gelöst. 1782 Tests grün, `tsc -b` und Build grün. CSP unverändert, Favicon `./favicon.svg` lädt (16 × 16). Browser-Check (vite preview): Startseite, Elternseite, Animationen und „Effekte aus“ blendet den Schein aus. Keine CSP-Verstöße. Nicht geprüft: Safari und Firefox, Forced Colors, README auf GitHub.
