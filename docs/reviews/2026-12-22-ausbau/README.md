# Ausbau und Bewertung (2026-12-22): Zusammenführung

Anlass: Wunsch nach einem „Social Part“ (Feeds, Daten, Gruppen, Mobbing, Grooming) sowie eine Bewertung des Spiels durch eine Informatiklehrkraft und einen Spieletest. Alle Berichte stammen von KI-Agenten, kein Kind hat mitgespielt. Status: **Empfehlungen des Orchestrators, noch nicht entschieden.**

Berichte: [fakten](fakten.md), [didaktik](didaktik.md), [gamedesign](gamedesign.md), [technik](technik.md), [informatiklehrkraft](informatiklehrkraft.md) (I1–I19), [spieletest](spieletest.md) (S1–S23, F1–F9).

„Bestätigt“ heißt: vom Orchestrator am Code oder durch Nachrechnen geprüft. Alles andere ist die Aussage des jeweiligen Berichts.

## Paket A: Fehler und falsche Aussagen (empfohlen, zuerst)

| Nr. | Punkt | Prüfung |
|---|---|---|
| N1 | „Frag Nyx“ antwortet auf „ich werde gemobbt“ mit der Aufgabe statt mit Hilfe | bestätigt (`src/logic/ask.ts`, `categorize`) |
| S1 | Postfach der Kiste: Antwort auf falsches Markieren nur für Screenreader | bestätigt (`Mail.tsx:180`, `sr-only`) |
| S2 | Bericht und Netzwerkkarte: Antwort außerhalb des sichtbaren Bereichs | Bericht |
| S3 | Prolog: „Auf der Teamseite prüfen“ öffnet den Handy-Browser nicht | bestätigt (`Phone.tsx`, `ConvView` in „NEON“ ohne `onLink`) |
| S4 | Handbuch: untere Einträge zeigen eine leere Fläche | Bericht |
| F5 | Spielende verweist auf „Mission wählen“, im Spiel führt kein Weg dorthin | bestätigt (`App.tsx`, nur vom Startbildschirm) |
| S13, F7 | Terminal schneidet letzte Zeile an; Lob für `ls -a` zu früh | Bericht |
| I1 | Knackzeiten gelten nur für eine Login-Seite, das steht nirgends | bestätigt; 4 Wörter aus 2.000 bei 10 Mrd./s: 27 Minuten statt 507 Jahre |
| I3 | Phishing: „ein einzelnes Zeichen reicht nicht“ senkt die Vorsicht | plausibel, Text wird neu gefasst |
| I4 | Öffentlicher Prüfcode entlarvt Fakes, beweist aber nichts | plausibel, nur Text |
| I2, I5, I6, I10, I11, I13 | Ungenauigkeiten in einzelnen Sätzen (Schlüssel M4, `ip` am Mac, Traceroute, `kill`, „Werkseinstellung“, „kein Internet“) | Schweregrad auf Soll gesenkt |

## Paket B: Spielgefühl (empfohlen, danach)

S7 und S8 (Finale mit Rückblick, Export-Code nach hinten), S6 (Aufgabe in der Taskleiste hat Vorrang), S12 (Symbole bei 1280 × 800), S14 (Chat springt zur ersten ungelesenen Nachricht), S5 (Handbuch hilft je Mission bei einem Rätsel), I9 (beim Markieren einen Grund wählen), S11 (Schluss von Mission 1), S15, S16, S18, S20–S23.

## Paket C: Inhalte vertiefen (empfohlen, neben den neuen Missionen)

I7 (Seite „Spiel und echtes Terminal“), I14 und S19 (Lexikon: Schadsoftware, Bits und Hexadezimal, Täuschung mit KI), I15 (Material für Lehrkräfte), I18 (Angebote für Ältere, Quellen vorher prüfen).

## In die neuen Missionen übernehmen

- I8 (Algorithmen als größte Lücke): Das Feed-Labor in Mission 5 schließt sie zuerst.
- S9 (andere Abläufe und Enden) und S10 (spürbarere Folgen, im Rahmen von E5: kein Game Over, keine Punkte).

## Zurückstellen

- I16 (Mission 3 und 4 im Stil user entzerren): erst nach dem Kinder-Playtest, wie bei F8 vom 2026-12-18.
- I17 (freies Üben, Abschlussfall): groß, nach den neuen Missionen.
- I12 (Prüfsumme liegt neben der Datei): als Denkfrage in root, geringe Priorität.
- S17 (Port 23 farbig): widerspricht der Hilfe für Jüngere; nur in root prüfen.

## Neue Missionen: Empfehlung

| Nr. | Titel | Thema | Rahmen |
|---|---|---|---|
| 5 | Die Endlosschleife | Feed und Aufmerksamkeit | Testlabor mit künstlichen Konten, Algorithmus nachbauen |
| 6 | Der Preis von gratis | Daten und Geschäftsmodell | Mitschnitt eines Testgeräts, Profil, Abfluss kappen |
| 7 | Der Gruppenchat | Mobbing | nachgestellter Fall, Perspektive der Zuschauenden, melden |
| 8 | Nur unter uns | Grooming | kurz, überspringbar, Warnzeichen und Hilfe |

- Gamedesign schlägt drei Missionen vor (Mobbing und Grooming zusammen), Didaktik vier. Empfehlung: **vier**, weil Mission 7 schon ohne Reserve geplant ist und beide Themen eigenen Raum brauchen.
- Whistleblower:in als Erlaubnis entfällt (Widerspruch zum Kodex).
- Neon bleibt der letzte Rang, weitere Missionen landen in einer „Auftragsmappe“.
- Vorarbeit: Missionsende im Code vom Rang lösen. Spielstand 12 gemeinsam für alle neuen Missionen.
- Mission 7 und 8 erscheinen erst nach Prüfung durch eine Fachstelle.
- „Glitzerkristalle“ (bisher Nr. 6 im Konzept) und die folgenden Missionen rücken nach hinten.
