# Review: Themen-Einführungen Schritt 2, Erklärvideo-Player und Video „Terminal“ (2026-12-18)

Change: `add-themen-einfuehrungen-und-erklaervideos`, Abschnitt 2 in tasks.md. Branch `claude/funny-chaplygin-8f0814`, Commits 62a9193 und d680fc6.

Inhalt:
- Player im Handbuch: kein Autoplay, Pause, Wiederholen, Bildfolge bei reduzierter Bewegung oder „Effekte aus“, Untertitel, „Alles als Text“.
- Video „Terminal: Mit dem Computer in Befehlen sprechen“: 8 Szenen, 1:18, Metapher Eisdiele.
- Brücke aus der Karte „Kurz erklärt“ ins Handbuch.

## 2.10 Fachliche und didaktische Abnahme (Subagent)
Freigegeben, kein Muss. Sechs Sollte-Formulierungen wurden übernommen, unter anderem:
- „macht einen Vorschlag“ statt „fragt nach“, damit die Szene nicht der Hinkt-Szene widerspricht.
- Die Bestellung heißt ausdrücklich Befehl.
- Die Option-Form steht auch im Untertitel.
- `lexikon` ist aus der Konzept-Szene raus.

Die Länge von 1:18 ist vertretbar: Die Spec erlaubt 30–90 s, die Lesezeit-Regel bestimmt die Dauer.

## 2.11 Code-Review (Subagent)
- **Muss, behoben:** Der Cursor blinkte in der Pause und am Ende weiter (Spec und WCAG 2.2.2). Jetzt blinkt er nur mit `is-playing`.
- **Sollte, behoben:**
  - Ein zweiter Klick auf die Brücke blieb wirkungslos. Jetzt zählt ein Zähler in einer Ref.
  - Der Key des Players hängt jetzt von Eintrag und Video ab.
  - Der Gendern-Test fängt jetzt auch gebeugte Formen.
- **Kann, übernommen:** gleiche Ansagen werden wiederholt, `never` im Bild-Switch, Texte des Gruppennamens und Hinweis zur Bildfolge.
- **Zurückgestellt:** Lazy-Loading des Players, erst wenn weitere Videos dazukommen.

## Browser-Check (Orchestrator, gebaut, 1280 × 800)
- **Effekte aus:** Bildfolge mit Hinweis.
- **Effekte an:**
  - Abspielen läuft, Pause hält Zeit und Cursor an (`animation-name: none`).
  - Bühne und Steuerung sind sichtbar. Der erste Durchgang hatte den Befund, dass die Bühne außerhalb lag, das ist behoben.
- **Brücke aus Mission 1:**
  - Erster Klick: Das Handbuch öffnet sich, der Fokus liegt auf „Abspielen“, nichts startet.
  - Zweiter Klick nach dem Zuklappen: Der Player klappt wieder auf, der Fokus liegt wieder auf „Abspielen“.
- **Konsole:** keine Fehler.

Nicht im Browser geprüft: Tab-Wechsel im echten Browser, Schriftgrößen „Normal“ und „Groß“, `forced-colors`, Screenreader.

Prüfung: 1909 Tests grün, `tsc -b` und Build grün.
