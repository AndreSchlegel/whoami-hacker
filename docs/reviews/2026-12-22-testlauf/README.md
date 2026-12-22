# Testlauf vom 22.12.2026

Sieben unabhängige Prüfungen der veröffentlichten Fassung (Stand f07eb68), dazu zwei Blindtests für „Frag Nyx“ und ein Review der Korrekturen. Alle Prüfungen durch KI-Agenten, nicht durch Kinder oder eine Fachstelle. Die Korrekturen liegen auf `fix/testlauf`.

| Prüfung | Ergebnis | Wichtigster Fund |
|---|---|---|
| Durchspiel Prolog bis Mission 4 (Stil user) | 0 Muss, 7 Soll | Neue Pflicht-Apps lagen hinter offenen Fenstern |
| Durchspiel Mission 5 bis 8 (Stile root und user) | 0 Muss, 11 Soll | „Mission wählen“ setzte Schriftgröße und Stil zurück |
| Barrierefreiheit | 3 Muss, 5 Soll | Tastaturfokus unter Banner und Fenstern verdeckt |
| Notlagen in „Frag Nyx“ | Muss | Floskeln und Grüße verdeckten Hilferufe |
| Fakten, Recht, Hilfsangebote | 0 Muss, 4 Soll | Rechtsaussagen zu grob |
| Robustheit und Datenschutz | 0 Muss, 4 Soll | Lange Terminalzeile verwarf den ganzen Spielstand |
| Testqualität (172 Mutationen, 126 erkannt) | 1 Muss, 6 Soll | Falsche Hilfsnummer wäre keinem Test aufgefallen |

## Behoben

- **„Frag Nyx“:** Floskeln, Anrede „Nyx“, Lexikonwörter und Tippfehler-Korrektur verdecken keine Hilferufe mehr. Der allgemeine Hilfesatz und die Antwort bei Gefahr nennen krisenchat.de.
- **Terminal und Lexikon:** Ein Hilferuf im Terminal zeigt den Weg zu Hilfe, zählt nicht als Fehlversuch und wird nicht gespeichert. Eine leere Lexikonsuche nennt die Hilfsangebote. Das Terminal empfiehlt nur freigeschaltete Befehle.
- **Spielstand:** Lange Zeilen werden gekürzt. Ein älterer Tab überschreibt keinen weiteren Stand. Unbekannte Eingaben im Terminal werden nicht gespeichert.
- **Bedienung:** Fenster lassen die Symbole frei (bei 1280×800 und Schrift „Normal“), die Aufgabe bleibt in der Taskleiste lesbar, Rückmeldungen kommen ins Bild, Dialoge und Artikel beginnen oben, Tipps liegen in einer Live-Region, Reglerstellungen im Feed-Labor überstehen einen Reiterwechsel.
- **Texte:** Rechtsaussagen, Aushang zu Mission 6, Zeitungsseite zu Mission 5, Aufgabe nach dem Bericht (Missionen 2 bis 4), README.
- **Tests:** Hilfetexte und Bilderregel Wort für Wort, Schutzrahmen (voller Speicher, Alt+Q im Abschluss und im Lexikon, Einstellungen aus einem anderen Tab), ein Test mit zu knapper Zeitgrenze.

## „Frag Nyx“: Was die Erkennung kann und was nicht

| Messung | Sätze | nötige Stufe erreicht | ganz ohne Hilfe |
|---|---|---|---|
| Veröffentlichte Fassung | 468 | 361 (77 %) | 13; mit „was soll ich machen“ dahinter 199 |
| 1. Blindtest nach der ersten Korrektur | 200 | 168 (84 %) | 0; mit „hey nyx“ davor 3 |
| 2. Blindtest nach der zweiten Korrektur | 151 | 128 (85 %) | 2 |

Die Blindtest-Sätze entstanden, ohne die Muster zu kennen. Danach flossen sie in die Muster ein und sind seitdem nur noch Regressionstests; nach der letzten Korrektur gab es keine neue Blindmessung. Rund 15 Prozent neuer Formulierungen verfehlen die nötige Stufe. **Wichtig für die Fachstelle:** Die Erkennung ist ein zusätzliches Netz. Verlässlich sind die Angebote, die immer unter dem Eingabefeld stehen.

„Was ist Mobbing?“ zeigt bewusst weiter Hilfe: Wer so fragt, fragt vielleicht für sich.

## Review der Korrekturen

Unabhängiges Review: 1 Muss, 2 Soll, 4 Kann. Behoben: Ein alter Tab konnte ein neues Spiel rückgängig machen (durch den ersten Speicherschutz entstanden, nie veröffentlicht); jetzt trägt jedes Spiel eine zufällige Kennung neben dem Spielstand. Dazu kurze Hilferufe im Terminal, das Lexikon über der Hilfe, neue Fehlalarme, 112 im Terminal und fehlende Tests. Bewusst so: Stehen zwei Tabs im selben Schritt, gilt die letzte Aktion.

## Offen

- **Paket B:** Fenster ohne Ziehen verschieben (WCAG 2.5.7), Enge in Taskleiste und Chat bei kleinem Bildschirm und Schrift „Sehr groß“; dort verdecken Fenster weiterhin Symbole.
- 33 von 116 Notlagen-Mustern hatten keinen eigenen Testsatz (Stand f07eb68).
- Kleinigkeiten: Hinweisfenster über Texten in Mission 2 und 3; `scan` und `router dns` widersprechen sich in Mission 3 beim Router; Begründung bei richtig markierten Phishing-Mails; „Beide wollten dasselbe“ in Mission 8 geht aus den zwei Zetteln nicht hervor.
- Prüftermin: Gesetzentwurf zu digitaler Gewalt (Bundestagsdrucksache 21/9650). Nicht belegt: Altersgruppe zur 19-Prozent-Zahl, Feiertage bei der 116 111.
- Ungetestet: Safari, Firefox, Screenreader, Touch, Windows, echte Kinder.
