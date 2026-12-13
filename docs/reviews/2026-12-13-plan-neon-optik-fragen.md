# Neon-Optik: Fragen an die Projektverantwortlichen

Zum OpenSpec-Change `add-neon-optik` (Planungsstand 2026-12-13). Hier stehen nur Geschmacks- und Richtungsfragen. Das Technische ist in `design.md` entschieden und begründet: Komponente `AppIcon`, `aria-hidden`, Kontrast, `forced-colors`, Tests, Reihenfolge nach dem Orientierungs-Change. Specs und Tasks setzen jeweils die Empfehlung um. Was sich bei einer anderen Antwort ändert, steht in `design.md` unter „Open Questions“.

Eine statische Vorschau mit allen Varianten nebeneinander liegt außerhalb des Repos (der Orchestrator nennt den Pfad). Sie enthält nur selbst gezeichnete Inline-SVGs. Lucide- und FontAwesome-Pfade sind dort aus Lizenzgründen nicht eingebettet, sondern nur ihr Stil.

## N1 Woher kommen die Symbole?

**Empfehlung: (A).**

- **(A) Eigene, schlichte Linien-Symbole im Repo.** Etwa 20 Stück, gleiche Strichstärke, eingefärbt per CSS. Keine neue Bibliothek und keine Lizenzpflicht, etwa 3–4 KB. Sie sehen einfacher aus als Profi-Sets, passen aber gut zum Neon-Röhren-Look. Eine neue App bedeutet, ein Symbol selbst zu zeichnen.
- **(B) Lucide (ISC-Lizenz), Pfade einmalig ins Repo kopiert.** Sehr ähnlicher Linienstil, professioneller gezeichnet und mit großer Auswahl. Pflicht: Lizenzhinweis mitliefern (Datei `THIRD_PARTY_NOTICES.md` plus eine Zeile „Symbole: Lucide (ISC)“ unter „Für Erwachsene“). Keine Laufzeit-Abhängigkeit.
- **(C) FontAwesome Free (Symbole unter CC BY 4.0).** Bekannt und vielseitig, aber überwiegend gefüllt („solid“). Mit Glow wirken sie eher wie Flecken als wie Leuchtröhren, und die Linienvariante ist in der freien Version stark eingeschränkt. Pflicht: sichtbare Namensnennung im Spiel („Für Erwachsene“) plus Datei. Nur Pfade, keine Web-Font, kein Kit-Skript.

## N2 Welche Farben bekommen die Symbole?

**Empfehlung: (A).**

- **(A) Fünf Farbgruppen.** Kommunikation in Cyan (Mail, Chat, NEON), Web in Himmelblau (Browser), Wissen in Magenta (Handbuch, Pinnwand, Lexikon), Werkzeuge in Lime (Terminal, Dateien, Netzwerkkarte) und Sicherheit in Violett (Passwort-Werkstatt, Kryptolabor, Passwort-Manager). Das ist bunt und neon und ordnet zugleich ein. Die Farben bleiben klar getrennt von Gelb (Hilfe), Rot (Fehler) und Orange (fremdes Gerät).
- **(B) Alle in Cyan.** Am ruhigsten und einheitlichsten, aber weniger „eingefärbt“ als gewünscht. Fenster lassen sich in der Taskleiste nur an der Form unterscheiden.
- **(C) Jede App eine eigene Farbe.** Am buntesten. Bei 15 Apps gibt es aber nicht genug klar unterscheidbare Neon-Töne, die nicht mit Hilfe, Fehler, fremdem Gerät oder den Chat-Farben der Figuren verwechselt werden. Manche Farben lägen sehr nah beieinander.

## N3 Wie stark leuchten die Symbole?

**Empfehlung: (B).**

- **(A) Kein Glow,** nur die Farbe. Am klarsten, aber weniger „neon“.
- **(B) Ruhiger Schein von 2 px** an den Linien (in Titel und Taskleiste 1 px). Er wirkt wie eine Leuchtröhre und unterscheidet sich klar vom pulsierenden Hervorhebungsrahmen. Mit „Effekte aus“ fällt er weg.
- **(C) Kräftiger Schein** (3 px + 8 px). Sehr neon, aber kleine Symbole werden unscharf, und ein hervorgehobenes Symbol fällt neben den übrigen weniger auf.

## N4 Wie viel Außenabstand bekommt der Notebook-Rahmen?

**Empfehlung: (B).**

- **(A) Dezent: fest 8 px.** Kaum ein Unterschied zu heute, der Rahmen bleibt schwer als Notebook zu erkennen.
- **(B) Mittel: wächst mit dem Bildschirm** (etwa 15 px bei 1024 × 768, 22 px bei Full HD, höchstens 32 px). Dazu eine breitere Einfassung, eine sichtbare Gehäusekante und eine kräftigere Unterseite. Bei 1024 × 768 bleibt die Zusage von mindestens 94 % × 90 % Desktop-Fläche erhalten.
- **(C) Kräftig** (etwa 23 px bei 1024 × 768, 32 px bei Full HD, höchstens 48 px). Am deutlichsten als Gerät zu erkennen, kostet bei 1024 × 768 aber mehr Fläche (etwa 92 % × 88 %). Dafür müsste die Zusage gesenkt werden, und bei „Sehr groß“ wird es auf kleinen Schulrechnern enger.

Für alle Varianten gilt: Bei „Sehr groß“ auf niedrigen Bildschirmen und unter 1024 px Breite wird der Rahmen automatisch schmal (4 px), aber nie ausgeblendet.

## Entscheidungen (2026-12-13)

Die Projektverantwortliche bzw. der Projektverantwortliche hat die Vorschau angesehen und jeweils die Empfehlung gewählt:

| # | Frage | Entscheidung |
|---|---|---|
| N1 | Quelle der Symbole | (A) eigene Linien-SVGs im Repo, keine Lizenzpflicht |
| N2 | Farben | (A) fünf Farbgruppen: Kommunikation, Web, Wissen, Werkzeuge, Sicherheit |
| N3 | Glow | (B) ruhiger Schein mit 2 px (inline 1 px), aus bei „Effekte aus“ |
| N4 | Rahmen-Abstand | (B) mittel, `clamp(8px, 2vmin, 32px)`, Zusage 94 % × 90 % bei 1024 × 768 bleibt |

Folge aus `add-orientierung-und-hinweise`: Die App „Bericht“ entfällt, das Formular steht als „Bericht verfassen“ in der Mail-App. Die Gruppe Wissen besteht damit aus Handbuch, Pinnwand und Lexikon. Das frühere Bericht-Symbol bleibt als UI-Symbol am Knopf „Bericht verfassen“, in Textfarbe und ohne Glow.
