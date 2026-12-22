# Festlegungen nach der Gegenprüfung der Pläne (Orchestrator, 2026-12-22)

Grundlage: [pruefung-technik](pruefung-technik.md) (dort M1–M6, S1–S11, Kann) und `pruefung-jugendschutz.md` (liegt wegen der zitierten Texte nur auf dem lokalen Branch `lokal/missionen-7-8`) (U1–U12, S1–S25, K1–K5). Alle Muss- und Soll-Punkte werden eingearbeitet. Wo Befunde sich überschneiden oder widersprechen, gilt:

1. **Eingefrorener Stand statt Aufräumen (löst Technik M1–M3 und Jugendschutz U1, U2.1).** Solange eine heikle Mission läuft, bleibt der dauerhafte Spielstand auf dem Stand am Tor der Mission. Export-Code und localStorage enthalten nur diesen Stand. Der laufende Stand liegt im sessionStorage und endet mit dem Tab. Am Ende gilt auf allen Wegen (spielen, lesen, überspringen): Stand am Tor plus dieselben festen Effekte (`mission.closed:<id>`, Handbuch-Einträge, Blatt in der Mappe). Einstellungen wie Schriftgröße werden übernommen. Kein Aufräumen nach Präfix. Beim Direkteinstieg entsteht kein `start.direct:<id>`. Schließt man den Tab, beginnt die Mission wieder am Tor; das sagt der Pausentext.
2. **Letzte Mission:** Jede Mission endet auf einem Beat mit `until: mission.closed:<id>`. Das Ende ist auch dann sauber, wenn danach keine Mission folgt, und eine später ergänzte Mission wird angeboten.
3. **Reihenfolge der Veröffentlichung:** 5, 6, 7, 8. Keine spätere Mission erscheint vor 7 und 8.
4. **Hilfe-Telefon Sexueller Missbrauch steht von Anfang an im Panel „Hilfe für dich“** (Vorarbeit), unabhängig vom Spielstand, mit den geprüften Zeiten samt 24. und 31. Dezember. Grenze 190 Wörter. „Anonym“ nur, wo belegt.
5. **Weitere Spuren:** `clearLocal` löscht auch die Sicherungskopie. Suchwörter von `lexikon` und `man` werden nicht gespeichert. Das Panel sagt ehrlich, dass der Browser geöffnete Webseiten kennt.
6. **Mission 6, Geldweg:** Im Stil user stehen die Beträge fertig da, zugeordnet wird, wer wofür zahlt. In admin und root werden auch die Beträge zugeordnet. Herkunft nur noch mit vier Karten. „Nutzung für Werbung teilen“ gehört ausdrücklich zu „Was niemand braucht, ist aus“, damit genau eine Schalterstellung löst. U12 (strengere Regeln für Kinder) kommt in den Pflichtweg.
7. **Mission 5:** Vor dem Berechnen eine kurze Vorhersage ohne Strafe. Freiwillige root-Aufgabe im Terminal.
8. **Mission 7:** Die erste erwachsene Person hilft (U9). Mission 8 behält den Trainer, der abwinkt.
9. **Übertrag ins echte Leben (S18, S19):** Der freiwillige Schritt am eigenen Gerät und „Alle akzeptieren“ gehören zu Mission 6.
10. **Texte von Mission 7 und 8 bleiben lokal**, bis die Nutzerin bzw. der Nutzer über das öffentliche Repo entschieden hat.
11. Reicht das Lesebudget nicht, wird anderer Text gekürzt, nie Schutztext. Mission 7 darf bis 900, Mission 8 bis 750 Wörter Pflichttext haben.
12. **Schnittstelle, Restpunkte:** Das Abschlussfenster erscheint nur nach dem Spielen. „Noch einmal lesen“ zeigt auf jedem Weg Lesetext, Schutzkarte und Abschlusstext. Lesen oder Überspringen beim Direkteinstieg ändert einen vorhandenen Stand nicht.
13. **Entschieden vom Orchestrator:** Mission 6 bekommt die App „Prüfstand“. Der Knopf „Hilfe“ behält bis zum Kinder-Playtest seinen Namen. Adressen in „Hilfe für dich“ sind Text, keine Links; die Fachstelle wird dazu gefragt. Das Testkonto in Mission 5 stellt Feedcorp der AG für die Recherche.
