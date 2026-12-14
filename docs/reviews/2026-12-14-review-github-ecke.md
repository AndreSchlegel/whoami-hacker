# Review: GitHub-Symbol auf der Startseite (2026-12-14)

Branch `feat/github-ecke`, gemergt nach main. Ersetzt den Textlink „Quellcode auf GitHub“ unter dem Menü.

## Änderung
- GitHub-Mark (Primer Octicons `mark-github`, inline-SVG, `src/ui/GithubMark.tsx`) unscheinbar oben rechts, 40 px Klickfläche, Farbe `--c-muted` (etwa 10:1), heller bei Hover/Fokus, `aria-label` und Tooltip.
- Klick öffnet weiter den Hinweis „Du verlässt das Spiel“.
- Lizenz: `THIRD_PARTY_NOTICES.md` mit MIT-Text von Octicons, Hinweis zur Marke im README.

## Review (Subagent)
Kein Muss. Eingearbeitet: vollständiger Lizenztext, README-Formulierung, genauere Beschreibung am Symbol. Dabei selbst gefunden und behoben: Die Eltern-Links verwiesen auf dieselbe Beschreibung, haben jetzt eine eigene. Bewusst so gelassen: Das Symbol steht in der Tab-Reihenfolge zuletzt. Nicht im Browser geprüft: sehr flache Fenster (etwa 400 px Höhe) und Forced Colors.

## Prüfung
1771 Tests grün, `tsc -b` und Build grün. Browser-Check (vite preview): Symbol oben rechts, keine Überlappung, keine Konsolenfehler.
