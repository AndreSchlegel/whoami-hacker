# Design: Mission 5 „Die Endlosschleife“

## Context

Die Mission folgt auf Neon und nutzt die Bausteine aus `prepare-social-missionen`. Frau Demir und die Schülerzeitungs-AG sind aus Mission 2 bekannt, Swyp und Feedcorp stehen im Konzept. Verbindlich sind B2 bis B7 aus ENTSCHEIDUNGEN.md. Eine Whistleblower-Quelle gibt es deshalb nicht.

Zwei Schwächen der Vorentwürfe sind hier behoben: „zu abstrakt für Jüngere“ (D4) und die widersprüchliche Zahl der Gewichte (D3). Aus der Gegenprüfung kommen Vorhersage, root-Aufgabe, vollständige Texte und die Erlaubnis der zuständigen Personen dazu.

## Goals / Non-Goals

**Goals:** Das Kind erkennt die Regel hinter einem Feed, baut sie nach und verändert sie. Kritik trifft Entscheidungen der Firma, nie die Menschen vor dem Bildschirm. Der Nutzen von Swyp bleibt sichtbar.

**Non-Goals:** ein echter Feed im Spiel, Aussagen über Sucht oder das Gehirn, Ratschläge zu Minuten pro Tag, Messung des Kindes.

## Decisions

### D1 Rahmen und Erlaubnis

Frau Demirs AG recherchiert für einen Artikel. Feedcorp hat ihr dafür ein Testkonto geschickt, verrät aber nicht, wie der Feed sortiert. Die AG hat mit diesem Konto eine Woche lang Mo gespielt, eine ausgedachte Person. Das Protokoll gehört also der AG. NEON baut die Regel im eigenen Labor nach. Niemand dringt irgendwo ein.

> **ERLAUBNIS**
> Von Frau Demir (Leitung der AG): Mos Protokoll lesen.
> Von Nyx (NEON): im eigenen Testlabor einen Feed nachbauen und umbauen.
> Nicht erlaubt: Swyp selbst, die Server von Feedcorp oder echte Konten anfassen.

Jede Erlaubnis kommt von der Person, die dafür zuständig ist (Kodex-Punkt 1). Mo hat kein Alter, kein Bild und keinen Lebenslauf.

### D2 Lernziele

| Nr. | Das Kind … | geprüft durch |
|---|---|---|
| L1 | erkennt, dass eine App auch Hinschauen als Signal nutzt | Frage zum Protokoll, Nachbau |
| L2 | erklärt, warum ein Feed immer enger wird | drei Runden, Erklärkasten |
| L3 | findet Bauteile, die das Aufhören schwer machen, und baut sie um | Umbau, Entscheidung zur Serie |
| L4 | erklärt, womit die App Geld verdient | Erklärkasten |

Mitnehmen kann es zwei Fragen für jede App und die Handgriffe im Handbuch.

### D3 Ein Modell mit vier Gewichten

**Entscheidung:** vier Gewichte mit ganzen Stufen von 0 bis 3 („zählt nicht, wenig, mittel, stark“).

| Gewicht | Signal eines Beitrags | Wert |
|---|---|---|
| Hinschauen | wie lange Mo beim Thema hängen blieb | 0 bis 3 |
| Like | Likes von Mo beim Thema | 0 bis 2 |
| Folgen | Mo folgt dem Konto | 0 oder 2 |
| Aufreger | reißerischer Titel | 0 bis 2 |

`Punkte = Summe aus Gewicht × Wert`. Bei gleicher Punktzahl steht der neuere Beitrag oben. Diese Regel steht sichtbar im Labor. Stehen alle Gewichte auf 0, sortiert der Feed also einfach nach Zeit.

*Verworfen:* ein fünftes Gewicht „Ruhe“. Es bedeutet fast dasselbe wie „Aufreger auf 0“ und macht das Modell schwerer.

**Protokoll (Mos Woche):**

| Thema | Angeschaut | Wert | Likes |
|---|---|---|---|
| Zoff | sehr lang | 3 | 0 |
| Skaten | lang | 2 | 2 |
| Tiere | kurz | 1 | 1 |
| Musik | kurz | 1 | 0 |
| Basteln | kaum | 0 | 1 |
| Weltall | kaum | 0 | 0 |

**Die zehn Beiträge:**

| ID | Titel | Thema | Folgt | Aufreger | Alter (Min.) | Länge | Punkte bei Swyp |
|---|---|---|---|---|---|---|---|
| zoff-knall | UNFASSBAR!! Der Streit eskaliert total!! | Zoff | nein | 2 | 6 | 0:58 | 13 |
| skate-rekord | KRASSESTER Trick aller Zeiten!! | Skaten | nein | 2 | 5 | 0:41 | 12 |
| zoff-antwort | Zoff um den Skatepark: Jetzt antwortet die Stadt! | Zoff | nein | 1 | 1 | 1:20 | 11 |
| zoff-erklaert | Streit um den Skatepark, beide Seiten erklärt | Zoff | nein | 0 | 10 | 3:05 | 9 |
| skate-rampe | Rampe selbst bauen, Teil 1 | Skaten | nein | 0 | 9 | 2:40 | 8 |
| musik-hit | Dieses Lied ist VERBOTEN gut!! | Musik | nein | 2 | 3 | 0:35 | 7 |
| tier-kater | Kater trägt schon wieder Socken weg! | Tiere | ja | 1 | 4 | 0:30 | 6 |
| musik-probe | Erste Bandprobe, und alle sind zu laut! | Musik | nein | 1 | 7 | 1:15 | 5 |
| bastel-lampe | Lampe aus alten Dosen | Basteln | nein | 0 | 2 | 2:10 | 1 |
| all-mond | Mond neben Jupiter, heute Abend | Weltall | ja | 0 | 8 | 1:00 | 0 |

Jede Karte zeigt Thema mit Symbol, Länge und Titel. Nur die drei Beiträge mit Aufreger 2 sind absichtlich reißerisch, sie sind der Lerngegenstand. Die übrigen Titel sagen, was man sieht.

Swyps Regel: **Hinschauen 3, Like 1, Folgen 0, Aufreger 2.** Alle zehn Punktzahlen sind verschieden.

### D4 Was je Stil einstellbar ist

| Stil | Nachbau: Regler | fest | geprüfte Plätze | Umbau: Regler | fest |
|---|---|---|---|---|---|
| user | Hinschauen, Aufreger | Like 1, Folgen 0 | 1 bis 4 | Hinschauen, Folgen | Like 1, Aufreger 0 |
| admin | dazu Like | Folgen 0 | 1 bis 4 | dazu Aufreger | Like 1 |
| root | alle vier | – | 1 bis 5 | alle vier | – |

Feste Gewichte sind sichtbar, mit einem Satz von Nyx: „Like und Folgen hab ich schon herausgefunden.“ Alle freien Regler starten im Nachbau auf 0. Der Umbau startet mit Swyps Regel, im Stil user mit Aufreger 0.

Gegen die Abstraktion helfen außerdem:

- Jede Karte zeigt „Warum hier?“ mit ihrer Rechnung in Worten, z. B. „Mo schaut bei Zoff sehr lang hin: 9 Punkte. Reißerischer Titel: 4 Punkte.“
- Der Nachbau meldet einzelne Plätze zurück („Platz 1 und 2 stimmen“), nicht nur richtig oder falsch.
- Swyps Reihenfolge steht immer daneben.

**Vorhersage gegen blindes Probieren.** Vor den ersten zwei Berechnungen im Nachbau und vor der ersten Prüfung im Umbau fragt das Labor: „Was glaubst du: Was steht gleich ganz oben?“

- Zur Wahl stehen drei Beiträge und „Weiß ich nicht“. Die drei sind Platz 1 der neuen Rechnung, der bisherige Platz 1 und der nächste noch nicht genannte Platz der neuen Rechnung. Sie stehen alphabetisch, damit die Reihenfolge nichts verrät.
- Danach steht nur da: „Dein Tipp: … Jetzt oben: …“. Kein Richtig oder Falsch, kein Fehlversuch, keine Speicherung.
- Ab der dritten Berechnung entfällt die Frage, damit sie nicht nervt.

### D5 Lösbarkeit, nachgerechnet

Ein Skript hat alle 256 Kombinationen (vier Gewichte, je 0 bis 3) durchgezählt.

**Nachbau**

| Stil | mögliche Einstellungen | passende | welche |
|---|---|---|---|
| user | 16 | 1 | 3 / 1 / 0 / 2 |
| admin | 64 | 1 | 3 / 1 / 0 / 2 |
| root | 256 | 1 | 3 / 1 / 0 / 2 |

(Reihenfolge der Gewichte: Hinschauen / Like / Folgen / Aufreger)

- Kein Startzustand löst das Rätsel.
- In der Lösung gibt es keine Gleichstände.
- In 248 der 256 Einstellungen haben mindestens zwei Beiträge dieselbe Punktzahl. Weil alle Alter verschieden sind, ist die Reihenfolge trotzdem immer eindeutig. Ohne die Regel „neuer zuerst“ könnten 17 weitere Einstellungen passen. Sie gehört deshalb fest zum Modell und in einen Test.

**Umbau, Gewichte** (Wünsche 1 bis 3, bei root auch Wunsch 6)

| Stil | mögliche | passende | welche |
|---|---|---|---|
| user | 16 | 5 | 0/1/1/0, 0/1/2/0, 0/1/3/0, 1/1/2/0, 1/1/3/0 |
| admin | 64 | 5 | dieselben fünf |
| root | 256 | 3 | 1/1/2/0, 1/1/3/0, 1/2/3/0 |

**Umbau mit Bremsen:** Ende (2) × Autoplay (2) × Handy-Nachrichten (3) ergibt zwölf Kombinationen, drei davon passen.

| Stil | mögliche | passende |
|---|---|---|
| user | 192 | 15 |
| admin | 768 | 15 |
| root | 3072 | 9 |

- Swyps Regel erfüllt keinen der Wünsche 1 bis 3, der Startzustand löst also nie.
- Jede Lösung hat Aufreger 0, Folgen mindestens 1 und Hinschauen höchstens 1. Jeder Regler hat damit eine klare Richtung.
- Bei vier der sechs verschiedenen Lösungen entscheidet die Regel „neuer zuerst“ mit.

**Runden** (D6): Mit Swyps Regel sinkt die Zahl der Themen von 4 auf 3 auf 2. Mit jeder der sechs Umbau-Lösungen bleiben in allen drei Runden mindestens 4 Themen.

Diese Zählungen werden als Test übernommen. Er rechnet mit den echten Inhaltsdaten und schlägt an, sobald jemand einen Beitrag ändert.

### D6 Die Schleife

Drei Runden per Knopf „Nächste Runde“, nie von selbst. Jede Runde zeigt sechs Themen-Kacheln, keine neuen Beiträge zum Lesen.

Regel: Je Platz gewinnt das Thema mit den meisten Punkten. Jede Wiederholung in der Runde kostet das Thema 4 Punkte. Nach der Runde steigt „Hinschauen“ um 1 (höchstens auf 5) bei den gezeigten Themen, bei denen Mo im Protokoll „lang“ oder „sehr lang“ blieb. Aufreger-Wert je Thema: Zoff, Skaten, Tiere und Musik 1, sonst 0. Folgen zählt bei Tiere und Weltall. Bei Gleichstand gilt die feste Reihenfolge Zoff, Skaten, Tiere, Musik, Weltall, Basteln.

| Runde | Swyps Regel | Themen |
|---|---|---|
| 1 | Zoff, Skaten, Zoff, Skaten, Tiere, Musik | 4 |
| 2 | Zoff, Skaten, Zoff, Skaten, Zoff, Tiere | 3 |
| 3 | Zoff, Skaten, Zoff, Skaten, Zoff, Skaten | 2 |

Nach Runde 3 endet der Knopf mit „Mehr Runden zeigen nichts Neues.“ Nach dem Umbau kann das Kind dieselben drei Runden freiwillig mit dem eigenen Feed vergleichen.

### D7 Storyboard

| Beat | Min. | Was passiert | weiter mit |
|---|---|---|---|
| `m5-post` | 2 | Mail mit Erlaubnis. Chat, Browser und Teamseite sind frei. Annehmen schaltet Feed-Labor und Handbuch „Wie ein Feed sortiert“ frei | `mail.action:feed-anfrage` |
| `m5-protokoll` | 4 | Protokoll lesen. „Welches Thema hält Mo am längsten fest, ganz ohne Like?“ | `feed.signal` |
| `m5-nachbau` | 7 | Gewichte einstellen, bis die Plätze stimmen | `feed.match` |
| `m5-schleife` | 4 | Drei Runden, Interview mit Jo Hartmann, Raptor mag Swyp. Nur root: freiwillige Terminal-Aufgabe (D18) | `feed.loop` |
| `m5-umbau` | 6 | Mos Wunschzettel erfüllen | `feed.better` |
| `m5-serie` | 2 | Entscheidung zur Serie | `m5.serie.done` |
| `m5-kasten` | 4 | Erklärkasten für die Zeitung ordnen | `feed.kasten` |
| `m5-ende` | 1 | Abschluss mit „Eine Woche später“ | `mission.closed:m5` |

Pausenpunkte liegen nach `m5-schleife` und `m5-umbau`. Dort endet ein Schritt sichtbar, und der Stand ist gespeichert.

### D8 Rätsel und Hinweise

**R1 Protokoll.** Sechs Themen als Auswahl, richtig ist Zoff. Bei Skaten: „Lang, ja. Aber da hat Mo auch geliket.“ Sonst: „Schau in die Spalte „Angeschaut“.“

- H1: „Lies im Handbuch, was die App sich merkt. Welche Spalte im Protokoll passt dazu?“
- H2: „Such das Thema mit „sehr lang“ und 0 Likes.“
- H3: „Es ist Zoff.“

**R2 Nachbau.**

- H1: „Im Handbuch „Wie ein Feed sortiert“ steht, was ein Gewicht ist. Welches Signal war im Protokoll am stärksten?“
- H2: „Oben stehen Zoff-Beiträge. Hinschauen zählt also stark. Dann schau, wo die sehr reißerischen Titel stehen.“
- H3: „Hinschauen auf stark, Aufreger auf mittel, Like auf wenig, Folgen auf zählt nicht.“ (user nennt nur die eigenen zwei Regler)

**R3 Umbau.**

- H1: „Nimm dir einen Wunsch nach dem anderen vor. Welcher Regler gehört dazu?“
- H2: „Folgen hoch, Hinschauen runter. Aufreger braucht Mo nicht.“
- H3: „Folgen auf stark, Hinschauen auf wenig, Aufreger auf zählt nicht. Häkchen an bei „Ende nach zehn Karten“, Häkchen weg bei „Nächstes Video startet von selbst“.“

**R4 Erklärkasten.** Fünf Plätze, sechs Karten, eine passt nicht.

1. Mo bleibt bei einem Beitrag hängen.
2. Die App merkt sich das.
3. Sie zeigt mehr davon.
4. Mo bleibt länger.
5. Die App zeigt mehr Werbung und verdient mehr.

Kuckuckskarte: „Mo ist einfach zu schwach.“ Der Stapel startet in dieser Reihenfolge: Geld, bleibt länger, zu schwach, mehr davon, bleibt hängen, merkt sich. Die Kette ist leer. Im Stil user liegen Karte 1 und 5 schon richtig, die übrigen behalten ihre Reihenfolge. „Kasten prüfen“ geht erst mit fünf belegten Plätzen. Damit gibt es 24 Belegungen (user) oder 720 (admin, root), genau eine stimmt.

- H1: „Was passiert zuerst: Sieht Mo etwas, oder merkt sich die App etwas?“
- H2: „Es geht mit Mo los und hört mit Geld auf. Eine Karte gibt Mo die Schuld, die bleibt draußen.“
- H3: nennt die Reihenfolge.

Einstellen und Neuberechnen ist Probieren und zählt nicht als Fehlversuch. Damit trotzdem Hilfe angeboten wird, zählt jede vierte Berechnung ohne Lösung einmal. Nachbau und Umbau haben je einen eigenen Zähler, der beim Start des Rätsels auf 0 steht. Eine falsche Antwort in R1 und ein falsch gelegter Kasten zählen wie Wissensfragen.

### D9 Mos Wunschzettel

1. Unter den ersten drei: beide Beiträge von Leuten, denen ich folge.
2. Unter den ersten fünf: mindestens vier Themen.
3. Unter den ersten fünf: höchstens ein sehr reißerischer.
4. Nach zehn Karten ist Schluss.
5. Nichts startet von selbst.
6. Nur root: „Der Feed soll trotzdem wissen, was ich mag.“ (Hinschauen mindestens auf 1)

Handy-Nachrichten („alle“, „nur von Gefolgten“, „keine“) sind eine freie Wahl ohne Prüfung. Sie erscheint später auf der Zeitungsseite.

### D10 Entscheidung mit Folge

Raptor schlägt vor, in den guten Feed eine Serie einzubauen, für eine gute Sache. Das ist dieselbe Technik, die eben noch kritisiert wurde. Alle drei Antworten sind möglich. Es gibt keinen Fehlversuch und keine Punkte. Nyx bewertet nicht, die Folge spricht.

| Wahl | Flag | Nyx sofort | „Eine Woche später“ (Lena aus der AG) |
|---|---|---|---|
| Eine Serie einbauen | `m5.serie.an` | „Gut, wir probieren es aus und fragen nach einer Woche die Leser:innen.“ | „Viele kommen jeden Tag. Ich auch, aber nur, damit meine Serie nicht reißt. Wir bauen sie wieder aus.“ |
| Keine Serie, am Ende steht „Bis nächste Woche!“ | `m5.serie.aus` | „Gut, wir probieren es ohne. Ein Ende ist auch eine Einladung.“ | „Es kommen weniger Leute als gedacht, aber sie lesen bis zum Ende. Wir lassen es so.“ |
| Die AG abstimmen lassen | `m5.serie.wahl` | „Gute Idee. Es ist ihre Seite, also entscheiden sie.“ | „Wir haben abgestimmt: keine Serie. Zwei hätten sie gern gehabt. Wir reden nächsten Monat noch einmal.“ |

Die Folge steht im Abschluss und dauerhaft auf der Zeitungsseite. Mission 6 darf mit einem Satz daran erinnern. Nach einem Direkteinstieg entfällt dieser Satz.

### D11 Ende ohne Ankreuzbericht

Der Erklärkasten ersetzt Bericht und Check. Er prüft das Verständnis durch Handeln, und das Ergebnis bleibt: Der Reiter „Zeitungsseite“ zeigt danach die fertige Seite mit Kasten, Mos neuem Feed, den gewählten Bremsen und Lenas Satz. Dieselbe Seite liegt als Blatt in der Auftragsmappe.

### D12 Texte in drei Stilen

Verbindliche Vorlage für `texts.ts`, `ui.ts` und `mails.ts`. „wie admin“ heißt: kein eigener root-Text.

**Mail, Tipps und Aufgaben** (Aufgaben höchstens 70 Zeichen, root 50)

| Schlüssel | user | admin | root |
|---|---|---|---|
| `mail.subject` | Der Feed ohne Ende | wie user | wie user |
| `mail.body` | Hi {name}! Frau Demirs AG will wissen, warum man in der Video-App Swyp so schwer aufhört. Feedcorp hat ihr dafür ein Testkonto geschickt. Die AG hat damit eine Woche lang Mo gespielt, eine ausgedachte Person. Geplant waren fünf Minuten, am Freitag wurden es 47. Wir bauen den Feed nach und finden heraus, warum. | Hi {name}! Frau Demir schreibt: „Unsere AG will erklären, warum man in der Video-App Swyp so schwer aufhört. Feedcorp hat uns für die Recherche ein Testkonto geschickt. Damit haben wir eine Woche lang Mo gespielt, eine ausgedachte Person. Geplant waren fünf Minuten am Tag, am Freitag wurden es 47. Wie der Feed sortiert, verrät Feedcorp nicht.“ Das finden wir heraus, mit einem Nachbau in unserem Labor. | wie admin |
| `mail.permission` | ERLAUBNIS Von Frau Demir (Leitung der AG): Mos Protokoll lesen. Von Nyx (NEON): im eigenen Testlabor einen Feed nachbauen und umbauen. Nicht erlaubt: Swyp selbst, die Server von Feedcorp oder echte Konten anfassen. | wie user | wie user |
| `mail.action` | Auftrag annehmen | wie user | wie user |
| `tip.m5.mail` | Eine neue Mail! Schau in dein Postfach. | wie user | wie user |
| `tip.m5.labor` | Neu: das Feed-Labor. Öffne es. | wie user | wie user |
| `tip.m5.chat` | Raptor hat eine Idee. Schau in den Chat. | wie user | wie user |
| `task.m5-protokoll` | Lies Mos Protokoll und beantworte die Frage. | Finde heraus, was Mo festhält, ganz ohne Like. | Finde das Signal ohne Like. |
| `task.m5-nachbau` | Stell die Regler, bis die ersten vier Plätze stimmen. | Bau Swyps Regel nach, bis die ersten vier Plätze stimmen. | Bau Swyps Regel nach: fünf Plätze. |
| `task.m5-schleife` | Lass den Feed drei Runden laufen. | Lass den Feed drei Runden laufen und schau, was passiert. | Lass den Feed drei Runden laufen. |
| `task.m5-umbau` | Bau einen Feed, der Mos Wünsche erfüllt. | Bau einen Feed, der alle Wünsche von Mo erfüllt. | Bau einen Feed nach Mos Wünschen. |
| `task.m5-serie` | Sag im Chat, was du der AG rätst. | Überleg im Chat, was du der AG rätst. | Rate der AG etwas zur Serie. |
| `task.m5-kasten` | Leg die Karten im Erklärkasten richtig. | Leg den Erklärkasten für die Zeitung. | Leg den Erklärkasten. |

`m5-post` nutzt die vorhandene Aufgabe `task.post`, `m5-ende` den gemeinsamen Overlay-Text.

**Chat** (user höchstens zwei Sätze, sonst drei)

| Schlüssel | user | admin | root |
|---|---|---|---|
| `nyx.m5.start` | Dein neues Werkzeug ist das Feed-Labor. Lies zuerst Mos Protokoll. | Dein Werkzeug ist das neue Feed-Labor. Lies zuerst Mos Protokoll. | Dein Werkzeug ist das neue Feed-Labor. Das Protokoll liegt drin. |
| `nyx.m5.nachbau` | Genau, Hängenbleiben reicht. Jetzt bau Swyps Regel nach, im Handbuch steht, was ein Gewicht ist. | Genau. Die App braucht kein Like, Hängenbleiben reicht. Jetzt bau Swyps Regel nach, im Handbuch steht, was ein Gewicht ist. | Genau, Hängenbleiben reicht als Signal. Jetzt bau Swyps Regel nach, alle vier Gewichte sind offen. |
| `nyx.m5.schleife` | Geknackt: Hinschauen zählt am meisten, Aufreger auch viel! Lass den Feed ein paar Runden laufen. | Geknackt! Hinschauen zählt stark, Aufreger auch, Folgen gar nicht. Lass den Feed ein paar Runden laufen. | wie admin |
| `raptor.m5.swyp` | Ich mag Swyp, da hab ich meinen ersten Skate-Trick gelernt! Aber dass Mos Feed so eng wird, hätte ich nicht gemerkt. | Hey, ich mag Swyp! Da hab ich meinen ersten Skate-Trick gelernt. Aber dass Mos Feed so eng wird, hätte ich nicht gemerkt. | wie admin |
| `nyx.m5.umbau` | Das merkt kaum jemand, Raptor. Bau jetzt einen Feed, der für Mo arbeitet. | Das merkt kaum jemand, Raptor. Der Feed ist auf Minuten gebaut. Bau jetzt einen, der für Mo arbeitet. | wie admin |
| `nyx.m5.serie` | Stark! Die AG will deinen Feed auf ihrer Webseite nutzen. | Stark! Die AG will deinen Feed auf ihrer Webseite nutzen. | wie admin |
| `raptor.m5.serie` | Ich hab eine Idee: eine Serie! Wer jeden Tag kommt, sammelt Flammen. | Ich hätte da eine Idee: eine Serie! Wer jeden Tag kommt, sammelt Flammen. Ist doch für eine gute Sache. | Ich hätte da eine Idee: eine Serie! Wer täglich kommt, sammelt Flammen, wer fehlt, fängt bei null an. Ist doch für eine gute Sache. |
| `nyx.m5.frage` | Was rätst du der AG? | wie user | wie user |
| `choice.m5-serie-an` | Eine Serie einbauen | wie user | wie user |
| `choice.m5-serie-aus` | Keine Serie, am Ende steht „Bis nächste Woche!“ | wie user | wie user |
| `choice.m5-serie-wahl` | Die AG abstimmen lassen | wie user | wie user |
| `nyx.m5.serie.an` | Gut, wir probieren es aus. Nach einer Woche fragen wir die Leser:innen. | Gut, wir probieren es aus und fragen nach einer Woche die Leser:innen. | wie admin |
| `nyx.m5.serie.aus` | Gut, wir probieren es ohne. Ein Ende ist auch eine Einladung. | wie user | wie user |
| `nyx.m5.serie.wahl` | Gute Idee. Es ist ihre Seite, also entscheiden sie. | wie user | wie user |
| `nyx.m5.kasten` | Jetzt fehlt noch der Erklärkasten für die Zeitung. Du findest ihn im Feed-Labor. | Fehlt noch der Erklärkasten für die Zeitung. Du findest ihn im Feed-Labor unter „Zeitungsseite“. | wie admin |

**Freiwillige Terminal-Aufgabe** (nur root, D18)

| Schlüssel | user | admin | root |
|---|---|---|---|
| `nyx.m5.log` | – | – | Freiwillig, offen bis zur dritten Runde: Mos Freitag liegt als mo-freitag.log auf deinem Laptop. Wann hat Mo zum letzten Mal selbst etwas angetippt? Mit cat siehst du nicht alles, grep hilft. |
| `choice.m5-log-1703` | – | – | 17:03 Uhr |
| `choice.m5-log-1720` | – | – | 17:20 Uhr |
| `choice.m5-log-1745` | – | – | 17:45 Uhr |
| `nyx.m5.log.ok` | – | – | Stark gefiltert! Nach vier Minuten hat Mo nichts mehr ausgesucht. Die übrigen 20 Videos starteten von selbst. |
| `nyx.m5.log.nein` | – | – | Noch nicht. In der dritten Spalte steht, wie ein Video gestartet ist. |

**Feed-Labor: Protokoll und Nachbau**

| Schlüssel | user | admin | root |
|---|---|---|---|
| `lab.tab.protokoll` | Protokoll | wie user | wie user |
| `lab.tab.nachbau` | Nachbau | wie user | wie user |
| `lab.tab.umbau` | Umbau | wie user | wie user |
| `lab.tab.seite` | Zeitungsseite | wie user | wie user |
| `lab.log.head` | Mos Woche in Swyp | wie user | wie user |
| `lab.log.cols` | Thema · Angeschaut · Likes | wie user | wie user |
| `lab.log.rows` | Zoff: sehr lang, 0 · Skaten: lang, 2 · Tiere: kurz, 1 · Musik: kurz, 0 · Basteln: kaum, 1 · Weltall: kaum, 0 | wie user | wie user |
| `lab.log.frage` | Welches Thema hält Mo am längsten fest, ganz ohne Like? | wie user | wie user |
| `lab.log.skaten` | Lang, ja. Aber da hat Mo auch geliket. | wie user | wie user |
| `lab.log.sonst` | Schau in die Spalte „Angeschaut“. Wo steht „sehr lang“? | wie user | wie user |
| `lab.fest` | Like und Folgen hab ich schon herausgefunden. – Nyx | Folgen hab ich schon herausgefunden. – Nyx | wie admin |
| `lab.vorhersage.offen` | Noch kein Tipp | wie user | wie user |
| `lab.nachbau.auftrag` | Stell die Gewichte so ein, dass die ersten vier Plätze stimmen. | Stell die Gewichte so ein, dass die ersten vier Plätze stimmen. | Stell die Gewichte so ein, dass die ersten fünf Plätze stimmen. |
| `lab.links` | So sortiert Swyp für Mo | wie user | wie user |
| `lab.rechts` | Dein Nachbau | wie user | wie user |
| `lab.gewichte` | Hinschauen · Like · Folgen · Aufreger | wie user | wie user |
| `lab.stufen` | zählt nicht · wenig · mittel · stark | wie user | wie user |
| `lab.regel` | Bei gleicher Punktzahl steht der neuere Beitrag oben. | wie user | wie user |
| `lab.tipp.frage` | Was glaubst du: Was steht gleich ganz oben? | wie user | wie user |
| `lab.tipp.egal` | Weiß ich nicht | wie user | wie user |
| `lab.rechnen` | Neu berechnen | wie user | wie user |
| `lab.tipp.ergebnis` | Dein Tipp: {tipp}. Jetzt oben: {oben}. | wie user | wie user |
| `lab.plaetze` | Platz 1 und 2 stimmen, 3 und 4 noch nicht. | wie user | wie user |
| `lab.passt` (nur nach einem Stilwechsel) | Alles passt. Berechne noch einmal. (Umbau: Alles passt. Prüf noch einmal.) | wie user | wie user |
| `lab.alle` | Alle vier Plätze stimmen. So sortiert Swyp für Mo. | wie user | wie user |
| `lab.warum` | Warum hier? | wie user | wie user |
| `lab.marke` | folgt Mo · etwas reißerisch · sehr reißerisch | wie user | wie user |

Im Stil root heißt der Erfolgstext „Alle fünf Plätze stimmen. So sortiert Swyp für Mo.“ Die Platzangaben sind Muster und nennen die tatsächlichen Plätze. In root entfällt `lab.fest`.

**Feed-Labor: Runden, Umbau, Erklärkasten**

| Schlüssel | user | admin | root |
|---|---|---|---|
| `lab.runde.knopf` | Nächste Runde | wie user | wie user |
| `lab.runde.text` | Mo schaut weiter. Was zeigt der Feed danach? | wie user | wie user |
| `lab.runde.stand` | Runde 1: vier Themen. Runde 2: drei Themen. Runde 3: zwei Themen. | wie user | wie user |
| `lab.runde.ende` | Mehr Runden zeigen nichts Neues. | wie user | wie user |
| `lab.interview` | Jo Hartmann war früher bei Feedcorp und sagt im Interview mit der AG: „Unsere wichtigste Zahl hieß Minuten. Mehr Minuten, mehr Werbung.“ | wie user | wie user |
| `lab.geld` | Swyp kostet nichts. Geld kommt von der Werbung. Je länger Mo schaut, desto mehr Werbung. | Swyp kostet kein Geld. Verkauft wird Aufmerksamkeit, an Firmen, die werben. Mo selbst ist keine Ware. | Swyp verkauft Werbeplätze: mehr Minuten, mehr Plätze. Verkauft wird Aufmerksamkeit, Mo selbst ist keine Ware. |
| `lab.wunsch.head` | Mos Wunschzettel | wie user | wie user |
| `lab.wunsch.1` | Unter den ersten drei: beide Beiträge von Leuten, denen ich folge. | wie user | wie user |
| `lab.wunsch.2` | Unter den ersten fünf: mindestens vier Themen. | wie user | wie user |
| `lab.wunsch.3` | Unter den ersten fünf: höchstens ein sehr reißerischer. | wie user | wie user |
| `lab.wunsch.4` | Nach zehn Karten ist Schluss. | wie user | wie user |
| `lab.wunsch.5` | Nichts startet von selbst. | wie user | wie user |
| `lab.bremse.ende` | Ende nach zehn Karten | wie user | wie user |
| `lab.bremse.auto` | Nächstes Video startet von selbst | wie user | wie user |
| `lab.bremse.push` | Nachrichten aufs Handy: alle · nur von Leuten, denen Mo folgt · keine | wie user | wie user |
| `lab.umbau.tipp` | Was glaubst du: Was steht gleich ganz oben? | wie user | wie user |
| `lab.pruefen` | Umbau prüfen | wie user | wie user |
| `lab.status` | Erfüllt · Noch offen | wie user | wie user |
| `lab.umbau.ok` | Alle Wünsche erfüllt. Das ist Mos Feed, nicht der von Feedcorp. | wie user | wie user |
| `lab.kasten.auftrag` | Leg die Karten in die richtige Reihenfolge. Anfang und Ende liegen schon. Eine Karte passt nicht. | Leg die Karten in die richtige Reihenfolge. Eine Karte passt nicht. | wie admin |
| `karte.haengen` | Mo bleibt bei einem Beitrag hängen. | wie user | wie user |
| `karte.merkt` | Die App merkt sich das. | wie user | wie user |
| `karte.mehr` | Sie zeigt mehr davon. | wie user | wie user |
| `karte.laenger` | Mo bleibt länger. | wie user | wie user |
| `karte.geld` | Die App zeigt mehr Werbung und verdient mehr. | wie user | wie user |
| `karte.schwach` | Mo ist einfach zu schwach. | wie user | wie user |
| `lab.kasten.pruefen` | Kasten prüfen | wie user | wie user |
| `lab.kasten.ok` | Stimmt. Mo ist nicht zu schwach. Profis bauen Feeds so, dass man bleibt. | Stimmt. „Zu schwach“ gehört nicht hinein: An Feeds arbeiten Profis. Dass sie wirken, liegt nicht an Mo. | Stimmt. Mit Willenskraft hat das wenig zu tun: Ganze Teams testen, was Leute länger hält. Dass es wirkt, liegt nicht an Mo. |
| `lab.kasten.falsch` | Platz {n} passt noch nicht. Was muss vorher passiert sein? | wie user | wie user |
| `lab.kasten.falsch` (Platz 1) | Platz 1 passt noch nicht. Womit fängt alles an? | wie user | wie user |
| `lab.kasten.schuld` | Diese Karte gibt Mo die Schuld. Passt sie in eine Erklärung, wie der Feed funktioniert? | wie user | wie user |
| `lab.kasten.knoepfe` | in die Kette · nach oben · nach unten · zurück auf den Stapel | wie user | wie user |

Wunsch 6 (root): „Der Feed soll trotzdem wissen, was ich mag.“

**Abschluss**

| Schlüssel | user | admin | root |
|---|---|---|---|
| `end.m5.title` | Mission 5 geschafft | wie user | wie user |
| `end.m5.woche` | Eine Woche später schreibt Lena aus der AG: | wie user | wie user |
| `lena.an` | „Viele kommen jeden Tag. Ich auch, aber nur, damit meine Serie nicht reißt. Wir bauen sie wieder aus.“ | wie user | wie user |
| `lena.aus` | „Es kommen weniger Leute als gedacht, aber sie lesen bis zum Ende. Wir lassen es so.“ | wie user | wie user |
| `lena.wahl` | „Wir haben abgestimmt: keine Serie. Zwei hätten sie gern gehabt. Wir reden nächsten Monat noch einmal.“ | wie user | wie user |
| `end.m5.mappe` | Deine Zeitungsseite liegt in der Auftragsmappe. | wie user | wie user |
| `end.m5.fragen` | Zwei Fragen für jede App: Womit verdient sie Geld? Was macht mir das Aufhören schwer? | wie user | wie user |
| `end.m5.schluss` | Der Feed hat kein Ende. Du darfst eins setzen. | wie user | wie user |

Dazu Export-Code und Pausentext wie in den anderen Missionen. Das Spiel fragt die Antworten auf die zwei Fragen nicht ab. Mission 6 ergänzt die Fragen zu Daten und zum Melden im Handbuch-Eintrag „Vier Fragen an jede App“ und bringt den freiwilligen Schritt am eigenen Gerät. So wiederholt sich nichts.

### D13 Wortwahl

Nicht verwendet werden „süchtig“, „Droge“, „Dopamin“, „Zeitverschwendung“ und jede Form von „du solltest weniger“. Schutzinhalte sind in allen Stilen gleich vollständig: Mo hat keine Schuld, Geld kommt aus Werbung, ein Ende darf man selbst setzen.

### D14 Handbuch, Lexikon, Eltern-Seite

**Handbuch „Wie ein Feed sortiert“** (Pflicht): „Ein Feed gibt jedem Beitrag Punkte. Oben steht, was die meisten Punkte hat.“ Kurztext: „Die App merkt sich, wo du hängen bleibst, was du likst und wem du folgst. Jedes Signal hat ein Gewicht: 0 zählt nicht, 3 zählt stark. Echte Feeds nutzen viel mehr Signale, das hier ist vereinfacht.“

**Handbuch „Feeds selbst einstellen“** (freiwillig, nach dem Umbau). Im echten Leben:

- Nachrichten von Apps ausschalten, die nicht von Menschen kommen, die du kennst.
- Automatisches Abspielen ausschalten, wenn es geht.
- Sehr große Apps müssen in der EU einen Feed ohne Profil anbieten. Such in den Einstellungen nach „nicht personalisiert“.
- „Nicht interessiert“ antippen. Der Feed lernt auch daraus.
- Vorher festlegen, wann Schluss ist, und einen Wecker stellen.
- Reißerische Mutproben nicht nachmachen, sondern melden und jemandem zeigen.
- Findest du eine Einstellung nicht, such sie mit jemandem zusammen.

Dazu der Satz: „Fair bauen müssten es die Firmen, und dafür gibt es Gesetze.“

**Lexikon „Feeds und Empfehlungen“:** Punkte und Signale, Rückkopplung, endloses Scrollen, Autoplay, Handy-Nachrichten, Serien, Werbung. Links nur auf vorhandene Hosts: Klexikon „Soziale Medien“ und Wikipedia „Empfehlungsdienst“ (dieser für Erwachsene gekennzeichnet).

**Eltern-Seite:** Lernziele, Hinweis „vereinfachtes Modell“, Gesprächsanlässe und wo Einstellungen in den Apps ungefähr liegen. Nur hier stehen echte App-Namen und der Stand der EU-Verfahren mit Datum, Quelle und dem Zusatz „nicht rechtskräftig“. Beides wird vor der Veröffentlichung erneut geprüft, ebenso der Satz zum Feed ohne Profil (Art. 38 DSA, gilt nur für sehr große Plattformen).

### D15 Lesemenge (Stil admin, längster Pflichtweg)

| Teil | Wörter |
|---|---|
| Tipps | 20 |
| Mail | 105 |
| Handbuch „Wie ein Feed sortiert“ | 53 |
| Protokoll | 40 |
| Zehn Beiträge | 66 |
| Nachbau | 81 |
| Runden und Interview | 65 |
| Umbau | 81 |
| Erklärkasten | 61 |
| Chat (längster Weg) | 161 |
| Abschluss | 85 |
| **Summe** | **818** |

Per Skript an den Texten aus D3, D12 und D14 gezählt, mit der Regel aus `src/test/budget.ts`, ohne Schätzwerte. Eine Vorhersage und eine Rückmeldung je Rätsel sind enthalten. Aufgabentexte, Hinweise, „Warum hier?“ und wiederholte Rückmeldungen zählen wie bisher nicht mit. Limit 900, Reserve 82.

### D16 Feed-Labor

Vier Reiter: Protokoll, Nachbau, Umbau, Zeitungsseite. Ein Reiter erscheint erst mit seinem Beat, ohne gesperrte Vorschau. Das Labor läuft auf dem eigenen Laptop. Es braucht keine Anmeldung. Der Pflichtweg braucht kein Terminal.

- **Regler:** `role="slider"` mit `aria-valuetext` („Hinschauen: stark, 3 von 3“), Pfeiltasten, Pos1 und Ende, dazu Knöpfe „weniger“ und „mehr“ mit mindestens 24 × 24 px.
- **Neu berechnen:** Regler wirken erst mit dem Knopf. So springt nichts beim Ziehen, und der Screenreader bekommt genau einen Satz: „Platz 1 und 2 stimmen, 3 und 4 noch nicht.“
- **Feed:** geordnete Liste, je Karte „Karte 4 von 10“, Titel, Thema, „vor 4 Minuten“. Nach der letzten Karte steht „Ende“. Die Attrappe spielt nichts ab, lädt nichts nach und zeigt keine Zähler für Likes.
- **Vergleich:** Übereinstimmende Plätze tragen Häkchen und Text, nicht nur Farbe.
- **Kasten:** Karten mit „in die Kette“, „nach oben“, „nach unten“ und „zurück auf den Stapel“. Was auf dem Stapel bleibt, ist weggelassen. Ziehen mit der Maus ist nur eine Zugabe. Der Fokus bleibt auf der bewegten Karte.
- **Schmales Fenster:** Swyps Feed und Nachbau stehen untereinander statt nebeneinander.
- Umsortieren ohne Bewegung, wenn Effekte aus sind oder `prefers-reduced-motion` gilt.

### D17 Architektur

`logic/feed.ts` enthält nur reine Funktionen mit ganzen Zahlen: `score(post, weights)` mit Anteilen je Gewicht, `rank(posts, weights)`, `matches(style, weights)`, `wishes(style, weights, brakes)`, `rounds(weights)`. Oberfläche und Tests benutzen dieselben Funktionen.

**Spielstand** (nur `dials` und `marks`):

| Kennung | Werte |
|---|---|
| `m5-nachbau-{look,like,follow,hype}` | 0 bis 3 |
| `m5-umbau-{look,like,follow,hype}` | 0 bis 3 |
| `m5-bremse-ende`, `m5-bremse-autoplay` | 0 oder 1 |
| `m5-bremse-push` | 0 bis 2 |
| `m5-runde` | 0 bis 3 |
| `m5-nachbau-versuche`, `m5-umbau-versuche` | je 0 bis 3 (Zähler für „jede vierte“, beim Start des Rätsels 0) |
| `marks['m5-kasten']` | bis zu fünf Karten-IDs |

Gespeichert werden angewendete Werte, nicht jede Reglerbewegung. Feste Gewichte kommen aus der Stil-Tabelle, nie aus dem Spielstand. Nach einem Stilwechsel zeigt der Reiter die Regler des neuen Stils. Ein schon gelöster Schritt bleibt gelöst.

**Aktionen:** `feedApply { lab, weights, brakes? }`, `feedRound`, `feedAnswer { topic }`, `boxCheck { cards }`. Der Reducer prüft Werte gegen das Register und den aktuellen Beat.

| Ereignis | Wann | Fehlversuch |
|---|---|---|
| `feed.signal` / `feed.signal.wrong` | Antwort in R1 | nur falsch |
| `feed.match` / `feed.miss` | Neuberechnung im Nachbau | jede vierte |
| `feed.loop` | nach Runde 3 | nein |
| `feed.better` / `feed.open` | „Umbau prüfen“ | jede vierte |
| `feed.kasten` / `feed.kasten.wrong` | „Kasten prüfen“ | nur falsch |

**Startprofil** beim Direkteinstieg:

| Feld | Inhalt |
|---|---|
| Rang, Szene | Neon (4), Desktop |
| Apps | Mail, Handbuch, Terminal, Passwort-Manager |
| Befehle | `help`, `whoami`, `clear`, `verbinde`, `trennen`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep` |
| Handbuch | wie im Startprofil von Mission 4 |
| Seiten | keine |
| Flags | `start.direct`, `start.direct:m5`, `pwmanager.setup` |

`m5-post` schaltet Chat, Browser und die Teamseite (`unlockPage neon-team`) frei, damit sich auch beim Direkteinstieg Nyx und Raptor prüfen lassen. Alle Freischaltungen sind wiederholbar. Das Feed-Labor kommt mit dem Annehmen. Mission 6 schaltet selbst frei, was sie braucht. `solutionMarkers`: die Lösungsgewichte als Text aus H3 und „17:03“.

### D18 Freiwillige root-Aufgabe im Terminal

Während der Runden schreibt Nyx im Stil root eine Zusatzaufgabe. Sie ist nie nötig und bleibt bis zum Ende des Beats offen. Datei `mo-freitag.log`, 24 Zeilen, Summe genau 47 Minuten:

```text
17:00 Skaten getippt 70s
17:01 Tiere getippt 45s
17:01 Skaten getippt 95s
17:03 Zoff getippt 60s
17:04 Zoff von-selbst 140s
17:06 Skaten von-selbst 110s
17:08 Zoff von-selbst 160s
17:11 Musik von-selbst 40s
17:12 Zoff von-selbst 150s
17:14 Skaten von-selbst 130s
17:16 Zoff von-selbst 170s
17:19 Tiere von-selbst 50s
17:20 Zoff von-selbst 165s
17:23 Skaten von-selbst 120s
17:25 Zoff von-selbst 180s
17:28 Basteln von-selbst 15s
17:28 Zoff von-selbst 175s
17:31 Skaten von-selbst 125s
17:33 Zoff von-selbst 190s
17:36 Musik von-selbst 35s
17:37 Zoff von-selbst 185s
17:40 Skaten von-selbst 140s
17:42 Zoff von-selbst 195s
17:45 Zoff von-selbst 75s
```

- `cat mo-freitag.log` zeigt wie immer höchstens 20 Zeilen, der Rest fehlt sichtbar. `grep getippt mo-freitag.log` liefert vier Zeilen, die letzte um 17:03.
- Frage im Chat: 17:03, 17:20 oder 17:45. Falsch ist kein Fehlversuch.
- Erkenntnis: Nach vier Minuten hat Mo nichts mehr ausgesucht, 20 Videos starteten von selbst. Das bereitet die Bremse „Autoplay“ im Umbau vor.
- Die Datei liegt auf dem eigenen Laptop. Bisher lesen `cat` und `grep` nur auf fremden Geräten. Neu ist ein kleines Register `OWN_FILES` mit Datei und Flag. Ohne Anmeldung lesen `cat` und `grep` genau diese Dateien. `ls` zeigt sie, solange eine freigegeben ist. Alles andere antwortet wie bisher mit dem Hinweis zur Anmeldung. Auf einem fremden Gerät ist die Datei nicht sichtbar.

### D19 Abweichungen bei der Umsetzung

- Die Teamseite wird mit dem Annehmen frei (`m5-protokoll`), nicht schon in `m5-post`. So verlangt es der Test gegen Lösungsdaten beim Direkteinstieg, und Mission 2 macht es ebenso.
- Effekte kennen die Bedingung `style`. Nur so erscheint die Zusatzaufgabe (D18) allein im Stil root.
- Der Rückblick in `MISSION_ENDS` erlaubt Einträge mit `if`. Damit steht Lenas Satz passend zur Wahl im Abschluss.
- Bleibt die Zusatzaufgabe offen, verschwinden ihre Antwortknöpfe mit dem Beat (`choiceOpen`). Sonst ginge eine späte Antwort ins Leere.
- Ist ein Rätsel gelöst, speichert der Spielstand alle vier Gewichte. So bleibt der gelöste Schritt nach einem Stilwechsel stehen.
- Was vom Stil abhängt, heißt `lab.*` und steht in `texts/m5.ts`. Die übrigen Beschriftungen heißen `feed.*` und stehen in `ui/m5.ts`.
- Nach einem Stilwechsel können die zuletzt berechneten Werte schon passen, ohne dass das Rätsel gelöst ist. Dann steht ein eigener Satz da („Alles passt. Berechne noch einmal.“). Der Wechsel allein löst nichts.
- Ein Stand mit drei Runden ohne `feed.loop` wird beim Laden auf Runde 2 gesetzt. Sonst fehlt der Knopf für die nächste Runde.
- Gelegte Karten im Erklärkasten überstehen einen Reiterwechsel, solange das Fenster offen ist. Gespeichert werden sie erst mit „Kasten prüfen“.
- `cat` und `grep` zeigen ihre Benutzungshilfe auch ohne Anmeldung, solange eine Labor-Datei frei ist.
- Ordnen mit der Maus durch Ziehen gibt es nicht, es war nur eine Zugabe (D16).
- `installM99` nimmt Missionen nach Mission 4 während der Tests heraus. Die Tests des Schutzrahmens hängen so nicht von ihnen ab.

## Risks / Trade-offs

- [Der Nachbau wird blindes Probieren, bei user gibt es nur 16 Einstellungen] → Vorhersage, Rückmeldung je Platz, „Warum hier?“, nur zwei Regler bei user, H2 nach wenigen Runden.
- [Das Modell gilt als Wahrheit über echte Apps] → „vereinfacht“ steht im Pflichttext und auf der Eltern-Seite.
- [Kinder fühlen sich ertappt] → Raptor mag Swyp, Mo trägt keine Schuld, keine Frage nach eigener Nutzung.
- [Vier Reiter wirken wie eine Checkliste] → Reiter erscheinen erst nach und nach.
- [Die Serie wirkt als richtige Antwort, weil sie Spaß verspricht] → Die Folge zeigt ehrlich beides: mehr Besuche und Besuche aus Pflichtgefühl.
- [Rechtlicher Stand auf der Eltern-Seite veraltet] → Datum, Quelle und Prüfung vor Veröffentlichung.
- [Neues Symbol auf vollem Desktop] → Prüfung bei 1280 × 800 mit allen Apps (S12).

## Migration Plan

Neue Beats nach `m4-neon`. Stände am Ende von Mission 4 laufen weiter, Version 12 bleibt. Ein Rückbau vor Veröffentlichung entfernt nur die Beats und die App.

## Open Questions

Keine, die den Beginn blockieren.
