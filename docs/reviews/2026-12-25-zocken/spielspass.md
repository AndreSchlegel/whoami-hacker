# Zocker:innen gewinnen: Konzept Spielspaß

**Geprüft:** Code-Stellen mit Datei:Zeile (Lesekopie). Die Spielregeln unten habe ich als Skript nachgebaut und alle Reglerkombinationen durchsuchen lassen. **Einschätzung:** alles zu Spaß, Dauer und Wirkung. Kein Kind hat getestet.

## 1. Kern

Eine Zahl ändern, und die Katze springt übers Dach: Das Kind tut nach zehn Sekunden etwas, das ein normales Spiel nie erlaubt. In „Der Cheat“ fälscht es mit Erlaubnis einen Punktestand, sieht, was das kaputt macht, und baut die Prüfung selbst. Danach gehört ihm das Spiel: Der Baukasten bleibt offen, und die Geschichte geht mit den „Gratis-Skins“ aus Mission 2 weiter.

## 2. Das Mini-Spiel „Dachkatze“

(Arbeitstitel; vor dem Bau prüfen, ob ein echtes Spiel so heißt.) Katze Byte sammelt nachts Funken auf den Dächern der NEON-Stadt. Jeder Funke lässt im NEON-Raum eine Lampe leuchten: **eine gemeinsame Lichterkette mit 40 Lampen statt einer Rangliste.**

**Die Welt bewegt sich nur, wenn du dich bewegst.** Taste halten fühlt sich flüssig an (höchstens 8 Züge pro Sekunde), einzeln tippen ist Knobeln. Das gilt für alle und ist keine Schonfassung.

**Feld:** 14 × 7, `K` Katze, `T` Tür, `*` Funke, `#` fest. Ränder sind fest.

```
..............
......*.......
.....###...*..
..*.......##..
.##.....*.....
K...*#......*T
##############
```

**Aktionen:** links, rechts, springen, warten (Pfeile oder A/D, hoch oder Leertaste, runter). `R` startet neu. Alles auch als Knöpfe.

**Ein Zug, immer in dieser Reihenfolge:**
1. Sprung (nur mit festem Boden): `steig = Sprungkraft`.
2. Links/rechts: ein Feld, wenn frei. Auch in der Luft.
3. `steig > 0`: ein Feld hoch, `steig − 1`; an der Decke `steig = 0`. Sonst ohne Boden: bis zu `Schwerkraft` Felder fallen.
4. Funken auf allen berührten Feldern einsammeln.
5. Jede Drohne fliegt `Tempo` Felder und dreht am Streckenende um.

Berührt eine Drohne die Katze (nach jedem Teilschritt prüfen), geht es zum Start zurück. Funken bleiben. Kein Leben, kein Game Over, kein Zeitlimit. An der Tür endet die Runde, auch mit null Funken.

| Wert | Standard | Bereich |
|---|---|---|
| `sprungkraft` | 3 | 1–6 |
| `schwerkraft` | 1 | 0–3 |
| `drohnen` | 1 | 0–3 |
| `drohnentempo` | 1 | 0–2 |

Drohnen (x ab 0 von links, y ab 0 von unten; Strecke, Start, Richtung): y1 x7–11, 9, rechts · y4 x8–12, 10, links · y5 x1–4, 2, rechts.

**Nachgerechnet (Standard):** Tür in 15 Zügen, alle 6 Funken in 27 Zügen: `RRRRSLLSSRRRRRRLLRSRRRRRLSR` (S = Sprung). Mit Sprungkraft 2 sind höchstens 4 Funken drin. Manche Mischungen sind ohne Drohnentreffer unlösbar, bei Schwerkraft 0 schwebt man fest. Deshalb wirken Regler sofort, mitten in der Runde.

**Zugänglich:**
- „Umschauen“ liest vor: „Rechts: Wand. Drohne: 3 Felder rechts. Nächster Funke: 2 rechts, 3 hoch.“ Die Live-Region meldet nur Änderungen.
- „Vorspielen lassen“ spielt die Zugfolge oben ab. Das zählt voll.
- Ohne Effekte springt die Figur ohne Gleiten. Nichts blitzt. Drohnen erkennt man auch an der Form.

**Technik:** reine Funktion `step(zustand, aktion, werte)` in `src/logic/`, Feld als SVG. Gleiche Züge, gleiches Ergebnis; das braucht die Mission.

## 3. Die Mission „Der Cheat“

**Auftraggeber: Raptor**, denn das Spiel und der Übungsserver gehören ihm. Seine Abkürzung ist die Lücke: Der Server glaubt jede Zahl. Etwa 10–12 Minuten, Ziel 450 Wörter Pflichttext (Schätzung).

| Beat | Was ich TUE | Überraschung | Verstehen |
|---|---|---|---|
| `lag-spielen` | „Dachkatze“ leuchtet auf dem Desktop. Eine Runde bis zur Tür. | Meine Funken schalten echte Lampen an. 12 brennen schon, die sind von Pixel. | Spiel und Server sind zwei Dinge. |
| `lag-erlaubnis` | Erlaubniskarte annehmen: nur Raptors Übungsserver, nur dieses Spiel. | Raptor: „Ich wette, da geht nichts.“ | Erst Erlaubnis, dann Hack. |
| `lag-zettel` | Nach der Runde liegt ein Zettel zwischen Spiel und Server: `funken = 4`. Zahl ändern, abschicken. | Alle 40 Lampen gehen an. „999.999 Lampen. Wir HABEN nur 40.“ Mit −5 gehen welche aus. | Der Server prüft nicht. |
| `lag-folge` | Entscheiden: alles auf null, oder nur die gefälschte Runde streichen? | Pixel: „Und meine 12?“ | Cheaten trifft Leute, die ehrlich gespielt haben. |
| `lag-wohin` | Prüfkarte einbauen: ins **Spiel** oder auf den **Server**? Danach nochmal fälschen. | Im Spiel eingebaut, kommt die Fälschung trotzdem durch: Der Zettel wird erst danach geändert. | Prüfen muss, wer nicht in fremder Hand ist. |
| `lag-regel` | Regel füllen: `wenn funken > [ ] dann ablehnen`. Vier Testzettel laufen durch: 4, 6, 999.999, −5. | Bei 3 beschwert sich Pixel: „Die 6 war echt!“ | Zu streng ist auch falsch. |
| `lag-nachspielen` | Selbst eine 6 fälschen. Sie geht durch! Dann Schalter „Züge mitschicken“. | Der Server spielt meine Runde als Geisterkatze nach. Der gefälschte Zettel hat keine Züge: abgelehnt. | Nicht das Ergebnis glauben, sondern nachrechnen. |
| `lag-ende` | Abschluss. Baukasten geht auf. | „Jetzt gehört es dir.“ | Ohne Auftrag wäre es verboten und unfair. |

- **Kein Bericht, keine Eröffnungsmail.** Bisher startet fast alles mit Mail (`story/m2.ts:19`, `story/m5.ts:34`). Das galt schon im letzten Gremium als Schwäche (`2026-12-23-gremium/spielspass.md`, Punkt 8).
- **Falscher Einbau in `lag-wohin` ist kein Fehlversuch**, sondern der Weg zum Aha. Beide Wege enden am Server.
- **`lag-folge`** hat kein Richtig oder Falsch (wie E5 in `ENTSCHEIDUNGEN.md`). Bei „auf null“ sagt Pixel: „Schade. Dann sammle ich neu.“ Bei „streichen“ bleiben die 12.
- **Eingaben:** nur ganze Zahlen von −999.999 bis 999.999, kein Freitext.

| | user | admin | root |
|---|---|---|---|
| Zettel | Knöpfe 6, 40, 999.999, −5 | Zahl tippen | Zahl tippen |
| Regel | Auswahl 3, 6, 999 | Zahl tippen, Tipp „Zähl die Funken“ | Ober- **und** Untergrenze, kein Tipp |
| Nachspielen | Schalter | Schalter | vorher tippen, welcher von drei Zetteln gelogen ist (Funken und Züge passen nicht) |

In user und admin ist die Untergrenze 0 schon eingebaut.

## 4. Schnellstart „Hack in 60 Sekunden“

Neuer Knopf auf der Startseite. Keine Uhr, kein Setup, kein Name, keine Figur schreibt das Kind an, kein Spielstand entsteht. Vorbild im Code: das Lexikon läuft schon so (`StartScreen.tsx:105`).

Feld 12 × 7, keine Drohne, eine Wand über vier Felder zwischen Katze und Tür. Darunter groß: `sprungkraft = 3` mit − und +.

- **0–10 s:** Katze läuft, springt, knapp zu niedrig. Einziger Text: „Du kommst nicht drüber. Ändere die Zahl.“
- **10–20 s:** 3 → 4. Drüber. (Nachgerechnet: 1–3 reicht nie, 4–6 klappt.)
- **20–40 s:** „Und bei 9?“ Nur hier gehen Werte bis 9; ab 7 fliegt jeder Sprung aus dem Bild aufs Dach. Dort hängt ein Schild: „Hier sollte niemand hinkommen. – Raptor“
- **Danach:** „Du hast gerade ein Programm verändert. Das darfst du, weil es unser Übungsspiel ist.“ Dazu drei Türen (Abschnitt 6).

## 5. Baukasten

App „Baukasten“ nach der Mission, dazu als Tür nach dem Schnellstart.

- **Stufe 1:** vier Regler, die sofort wirken. Daneben dieselben Werte als Codezeilen; Zeile und Regler ändern sich gemeinsam.
- **Stufe 2, eine Wenn-dann-Karte:** Wenn [Funke gesammelt · Drohne berührt · gelandet], dann [Sprung +1 · Drohne dazu · Schwerkraft wechselt 1↔0 · zurück zum Start]. Zwölf Mischungen, viele davon albern. Echtes Programmieren in einem Satz. Werte bleiben in ihrem Bereich.
- **Stufe 3, Felder malen:** später.

Drei Anstöße statt Aufgaben: „Bau ein Spiel für jemanden, der noch nie gespielt hat.“ „Mach es unfair. Merkt man es?“ „Mach es wieder fair.“ Keine Punkte, kein Zähler, kein Teilen. Nach jeder Runde stehen „Nochmal“ und „Fertig“ gleich groß nebeneinander, nichts startet von selbst. Dazu „Zurücksetzen“.

## 6. Pfade und Einpassung

**Empfehlung: drei Türen, eine Geschichte.** Verzweigte Pfade würden die Entscheidung „Eine Hauptstory für alle“ (`KONZEPT.md`, Tabelle) brechen und jede Mission doppelt prüfpflichtig machen. Es wird kein Pfad gespeichert.

| Tür nach dem Schnellstart | Führt zu |
|---|---|
| **„Raptors Spiel hat eine Lücke“** (zuerst) | Direkteinstieg „Der Cheat“, dann Mission 2, 3 … |
| **„Wer ist NEON?“** | Prolog, Mission 1, „Der Cheat“, Mission 2 … |
| **„Erst mal weiterbasteln“** | Baukasten ohne Spielstand; oben bleibt die erste Tür sichtbar |

**Kinderschutz:** Die erste Tür läuft durch den vorhandenen Einstieg mit Fiktionshinweis, Kodex zum Annehmen und „Trau Fremden nicht blind“ (`DirectIntro.tsx:44–66`). Vorgewählt ist hier der Stil user (`SetupScreen` nimmt `initial` an, Zeile 16). Ehrlich: Dieses Kind klickt den Text womöglich weg und verpasst das Fake-Konto im Prolog. Darum steht die Prolog-Tür gleich groß daneben.

**Platz: zwischen Mission 1 und 2**, als „Zwischenauftrag: Der Cheat“, ohne Nummer und ohne Rang.
- Der erste Hack bleibt das schwache Passwort (`KONZEPT.md`).
- Mission 2 beginnt mit „Gratis-Skins!“ (`mails.ts:38`). Für dieses Kind die beste Fortsetzung: eben selbst gecheatet, jetzt die Falle dahinter.
- Startprofil wie Mission 2: Rang Spark, dieselben Apps (`missions.ts:59–68`).

**Weiter in die übrigen Missionen:** Nyx' Schlusssatz knüpft an: „Der Server hat jeder Zahl geglaubt. Als Nächstes hat jemand einem Programm geglaubt.“

**Was sich an Bestehendem ändert:**
- `MissionId` (`types.ts:782`) um `lag` erweitern, Beats `lag-…` einfügen. Spielstände merken sich die Beat-ID (`types.ts:236–238`), neue Beats verschieben also nichts.
- Taskleisten-Kürzel: `missionShort` baut „M“ + ID (`orientation.ts:103–105`) und ergäbe „Mlag“. Eigener Text nötig.
- Auftragsmappe: Der Einleitungssatz „Hier liegen deine Aufträge danach“ (`ui/common.ts:218`) stimmt mit einem Blatt vor Rang Neon nicht mehr. Blatt erst nach Mission 4 zeigen.
- Raptor stellt sich in Mission 2 vor (`story/m2.ts:45–46`). Nur noch, wenn „Der Cheat“ nicht gespielt wurde.
- Wer schon weiter ist, bekommt den Baukasten trotzdem: abgeleitet aus dem Beat, wie die Übungskiste (`uebungskiste.ts:47–50`). In Mission 7 und 8 bleibt er zu. Die Mission selbst gibt es dort nur über „Mission wählen“, und das ersetzt den Spielstand (`ui/common.ts:56`).
- Baukasten-Werte: ein optionales Feld im Spielstand, fehlend = Standard.
- Handbuch: ein Eintrag „Vertrau keiner Zahl von außen“. Lexikon: ein Artikel „Spiel und Server“. „Gratis-Cheats als Falle“ bleibt in Mission 2.
- Elternseite: ein Absatz, auch zum Schnellstart ohne Begleitung.
- Übungskiste: bleibt, wie sie ist.

## 7. Risiken und Weggelassenes

- **Cheat-Anleitung?** Der Zettel ist ein Bild. Es fallen keine Werkzeuge, Dateiformate oder Netzwerk-Tricks, die auf echte Spiele passen. Abschluss: „In fremden Spielen hast du keine Erlaubnis.“
- **Cheaten macht mehr Spaß als Schützen.** Deshalb fälscht man beim Schützen dreimal weiter: Angriff ist der Test der Abwehr.
- **Zugweise wirkt lahm?** Größte offene Wette. Früh mit zwei Kindern prüfen.
- **Titel „Lag“** passt nicht, es ruckelt nichts. „Der Cheater“ stempelt eine Person ab.
- **Bewusst weg:** Echtzeit, Rangliste, Bestwert, Leben, Freischalt-Figuren, Ton, Level teilen, gespeicherte Pfade, neuer Rang.

## 8. Priorität

1. **Spielkern** `step()`, Feld, Umschauen, Vorspielen. Zuerst, denn alles hängt daran.
2. **Schnellstart** mit drei Türen. Wirkt auch ohne den Rest.
3. **Mission** bis `lag-regel`, Abschluss, Einpassung.
4. **Baukasten Stufe 1.**
5. **`lag-nachspielen`.** Entfällt es, sagt Nyx ehrlich: „Eine gefälschte 6 käme noch durch.“
6. **Baukasten Stufe 2.**

Notfalls entfallen 6, dann 5. Nicht entfallen dürfen Erlaubniskarte, „Vorspielen lassen“ und die Kodex-Annahme.

**Aufteilung auf fünf:** Spielkern und Feld · Startseite und Baukasten · Mission und Texte · Engine, Spielstand, Einpassung · Handbuch, Lexikon, Bilder, Elternseite.
