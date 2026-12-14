# Review: Lernziele auf der Seite für Eltern und Lehrkräfte

- **Branch:** `fix/eltern-lernziele`, gemergt in `main`
- **Reviewer:** Subagent (Opus, lesend, Didaktik und Sachstand)

## Anlass

„Was lernt Ihr Kind?“ beschrieb nur Prolog und Mission 1 („ca. 20–30 Minuten“). Vor der Veröffentlichung wäre das falsch gewesen.

## Befunde und Umsetzung

- **Muss (umgesetzt):** Der Passwort-Manager kommt schon in Mission 1 (Beat `m9-pwmanager`), nicht erst ab Mission 2.
- **Soll (umgesetzt):** Gratis-Generatoren als Schadprogramm (M2) und Zwei-Faktor-Anmeldung (M1) ergänzt. Freiwilliger Check gilt für M2 bis M4, überspringbar, nichts gespeichert. „Nicht zurückschlagen“ zu Mission 4 verschoben. DNS, Prüfsumme, Linkziel und § 202a/§ 202c für Eltern erklärt. Gesprächsanlässe Phishing und WLAN ohne Übergriff formuliert, mit dem Hinweis „kein Ärger“ aus dem Spiel. Test prüft zusätzlich, dass keine `solutionMarkers` auf der Seite stehen.
- **Kann (umgesetzt):** Überschrift gekürzt („je etwa eine halbe Stunde“, gedeckt durch die Schätzungen 20–31 Min.), Punkte einheitlich als ganze Sätze, klarerer Testkommentar.

## Prüfung

1769 Tests grün, `tsc -b` und Build grün. Im Browser (1280×800) geprüft.
