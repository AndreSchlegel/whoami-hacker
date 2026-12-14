# Review: GitHub-Links auf Start- und Elternseite (2026-12-14)

Branch `feat/github-link`, gemergt nach main.

## Änderung
- Startseite: dezenter Knopf „Quellcode auf GitHub ↗ extern“. Der echte Link steht erst im Hinweis „Du verlässt das Spiel“ (neue gemeinsame Komponente `LeaveDialog`, auch vom Lexikon genutzt). Kinder werden an eine erwachsene Person verwiesen (GitHub-Konto erst ab 13).
- Elternseite: Abschnitt „Vorschläge und Feedback“ mit Links zu Issues und Repo, Hinweis, dass Issues öffentlich sind und keine Angaben zum Kind hineingehören.
- URLs zentral in `src/content/project.ts`.

## Review (Subagent)
Kein Muss. Eingearbeitet: `aria-describedby` statt sr-only-Text im Namen, „↗ extern“ an den Eltern-Links, `returnFocus` für Safari (auch in `ExternalLink`, älteres Problem), Klickziel ≥ 24 px, Kommentar zur Issue-URL, CSS-Reihenfolge, Hinweis „ab 13“.

## Prüfung
1771 Tests grün, `tsc -b` und Build grün. Browser-Check (vite preview): Startseite, Hinweisdialog, Elternseite; keine Konsolenfehler, keine Netzwerkanfragen.
