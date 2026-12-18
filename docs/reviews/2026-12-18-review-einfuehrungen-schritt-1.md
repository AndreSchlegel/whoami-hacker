# Review: Themen-Einführungen Schritt 1 (2026-12-18)

Change `add-themen-einfuehrungen-und-erklaervideos`, Tasks 1.1–1.13. Branch `claude/elated-moore-914463`, gemergt nach main.

## Umfang
- Karten „Kurz erklärt“ im NEON-Chat: Terminal (M1), Dateien und Ordner (M2), Netzwerk (M3), Verschlüsselung (M4), jeweils in den Fassungen user, admin und root.
- Handbuch-Eintrag „Terminal“, neue Begrüßung und Fußzeile unter `help`.
- Bilderliste `metaphern.ts` mit Test. Router als Postamt, DNS als Telefonbuch, Hash als Fingerabdruck, Paket als Postkarte.
- Lesebudgets (admin): M1 883, M2 898, M3 899, M4 899.

## Code-Review (Subagent)
Kein Muss. Eingearbeitet:
- Die Karte ist eine Gruppe mit dem Titel als Namen.
- `until` für M2/M3 wird exakt geprüft.
- Zusätzliche Spoiler-Prüfungen.
- Rahmen bei `forced-colors`, gesperrte Knöpfe ohne Hover-Effekt.
- `metaphern.ts` als eigene Ausnahme.
- Gelesen-Regel `isSeen` (`useVisibleUpTo.ts`) für sehr hohe Blasen, mit Test.

Entscheidung des Orchestrators: Die Karte behält den Gelesen-Puls (`attn`) wie jede Nachricht, ohne eigenen Hinweis-Rahmen. So bleibt Regel 7.4 erhalten, die Engine ändert sich nicht.

## Lektorat (Subagent)
Muss: „überallhin“. Alle Sollte- und Kann-Punkte sind übernommen:
- Postkarten-Bild für Pakete,
- Erlaubnis-Satz,
- DNS-Satz auf der Elternseite,
- kürzere user-Grüße,
- Handbuch-Satz ohne Link,
- `term.unknown` angeglichen.

Abweichung: Der Pfad-Satz im Stil user ist wegen der Wortgrenze von 18 Wörtern kürzer.

## Browser-Check (Orchestrator)
- Terminal-Karte in M1, Stil user: 4 Schritte per Tastatur, Fokus bleibt, der Chip schreibt `whoami` ins Terminal, die Mission schließt ab.
- Direkteinstieg M2 (root, Sehr groß): Begrüßung und Fußzeile von `help` stimmen.

Die Developer-Session hat Gelesen-Zählung und Höhe der Karten in M2–M4 (user, Sehr groß, 1024 × 768) im Browser geprüft.

## Offen
- `help` kürzt die Liste in M4 ab 20 Zeilen, dort fehlen `pruefsumme`, `entschluessele` und `lexikon`. Das ist ein älterer Fehler und braucht einen eigenen Fix.
- „Neu“ am Handbuch-Symbol in `m12-whoami` beim nächsten UX-Blick bewerten.

## Prüfung
1827 Tests grün, `tsc -b` und Build grün.
