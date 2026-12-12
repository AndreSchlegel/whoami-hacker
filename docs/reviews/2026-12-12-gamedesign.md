# Gamedesign-Review 2: whoami: Hacker – Prototyp Prolog + Mission 1

> Rolle: Game-Design (nur lesend, keine Repo-Datei geändert)
> Grundlage: `KONZEPT.md`, `REVIEW-GAMEDESIGN.md`, `openspec/changes/add-prolog-mission-1/` (proposal, design, specs, tasks), `src/content/de/*`, dazu stichprobenartig die Logik und UI, an der die Inhalte hängen (`src/logic/*`, `src/ui/apps/*`, `src/ui/Overlays.tsx`, `src/ui/HintPanel.tsx`), sowie `docs/playtest.md`
> Datum: 2026-12-12

## Kurzurteil

Der Prototyp setzt das erste Review weitgehend und sauber um. Ethik-Rahmen, „Nyx überprüfen“, Erlaubnis-Mail, Core Loop, gestaffelte Hilfe, keine Suchtmechaniken und Transfer-Moment sind vorhanden und an den richtigen Stellen. Die Story-Engine ist schlank und gut erweiterbar. Schwächen gibt es an vier Stellen:

1. **Passwort-Feedback** führt in einigen naheliegenden Fällen in die falsche Richtung. Auf Tastaturen ohne „ü“ droht eine Sackgasse.
2. **Die Spielstile unterscheiden sich kaum in der Herausforderung.** root ist vor allem „ohne Hilfe-Angebot“, und die root-Challenge ist versteckt und lässt sich durch Ausschluss lösen.
3. **Ethik-Entscheidungen sind Quizfragen mit offensichtlicher Antwort.** Die „falsche“ Wahl zählt sogar als Fehlversuch.
4. **Rhythmus:** Zwei Strecken bestehen nur aus „Lesen → Weiter“ (Prolog-Ende und Missions-Ende). Nach dem Höhepunkt (Hack, ca. Min. 16) folgen noch etwa 8 Minuten Pflichtaufgaben.

---

## 1. Was aus dem ersten Review umgesetzt ist

| Punkt aus `REVIEW-GAMEDESIGN.md` | Status | Beleg |
|---|---|---|
| Ethik-Rahmen, Kodex „nur mit Erlaubnis“ | ✅ umgesetzt | `src/content/de/texts.ts:49-50`, `src/content/de/mails.ts:25-26` |
| Nyx überprüfen, Kontakt geht von Spieler:in aus | ✅ umgesetzt, stark | `texts.ts:29-33`, `src/ui/apps/pages.tsx:62` („Wir schreiben niemanden ungefragt an“) |
| Nyx als Jugendliche:r (17) | ✅ | `texts.ts:25-26` |
| Mission 1 an erfundenem Testkonto mit schriftlicher Erlaubnis | ✅ | `mails.ts:25-26`, `pages.tsx:161` |
| Core Loop und Rätselgrammatik K1–K7 | ✅ | `design.md:21-45` |
| Zielgerät festgelegt | ✅ (Tablets bewusst ausgeschlossen, strenger als die Empfehlung) | `KONZEPT.md:18` |
| Hilfesystem 3-stufig, proaktiv, ohne Strafe | ✅ | `src/logic/hints.ts:4-8`, `texts.ts:130-166` |
| Fehlversuche als Erkenntnis | ✅ weitgehend, Lücken siehe B-M1 | `texts.ts:105-115` |
| Stufen: wechselbar, neutrale Beschreibungen, Wechselvorschlag | ⚠️ teilweise: Die Namen user/admin/root bleiben (Prestige-Falle). Ein Wechsel wird nur von root nach admin vorgeschlagen | `hints.ts:33-35`, `src/ui/Settings.tsx:10` |
| Lernziele operationalisiert, Transfer-Moment | ✅ | `design.md:47-61`, `src/ui/Overlays.tsx:143-191` |
| Storyboard der ersten Minuten | ✅ | `design.md:63-98` |
| Playtest-Plan | ✅ Leitfaden steht, Testpersonen offen | `docs/playtest.md`, `design.md:129` |
| Handbuch kurz/lang, Freischalten | ✅ | `src/content/de/handbook.ts` |
| Handbuch als Werkzeug („Rätsel erfordern Nachschlagen“) | ❌ Kein Rätsel braucht das Handbuch | – |
| Ränge mit Bedeutung | ✅ Spark schaltet das Terminal frei | `src/content/de/story.ts:187-190` |
| Keine Dark Patterns | ✅ ausdrücklich, auch im End-Overlay | `progression/spec.md:24-29`, `Overlays.tsx:210` |
| Vorlesen, Legasthenie-Schrift, Avatar/Pronomen | ❌ bewusst Non-Goal bzw. noch offen | `design.md:15` |
| Programmieren als roter Faden ab Mission 2 | offen, siehe Mission-2-Skizze | – |
| Echte Dilemmata statt Gut/Böse-Knopf | ❌ noch nicht (laut Review „kann später“), siehe B-S3 | – |

---

## 2. Spielfluss Minute für Minute (Stil admin, geschätzt)

| Min. | Beat | Spieler:in tut | Bewertung |
|---|---|---|---|
| 0–1 | Start, Stilwahl | wählt, klickt | ok |
| 1–2 | P2 Smartphone, Ayla | Nachricht öffnen, Link | ok, schneller Einstieg |
| 2–4 | P3 verstecktes Wort | markieren, tippen | **erster Hack-Moment, gut**. Der Titel verrät die Lösung (B-K1) |
| 4–5 | P4 Hackername | Name wählen | ok |
| 5–8 | P5/P6 Nyx prüfen + Fake | Profil, Teamseite, Vergleich, Fake blockieren | inhaltlich stark, aber **zwei Gesprächsfäden gleichzeitig** (B-S4) |
| 8–10 | P6-Erklärung → P7 „Im echten Leben“ → P8 Kodex → P9 Rang | 4× lesen und „Weiter“ | **Lesestrecke ohne eigene Handlung** (B-S5) |
| 10–11 | M1/M2 Desktop, Auftrags-Mail | Mail öffnen, annehmen | ok, die Erlaubnis ist gut sichtbar |
| 11–13 | M3/M4 Profil, Pinnwand | Hinweise sammeln | gut, aktive Phase |
| 13–16 | M5/M6 Login | kombinieren, probieren | **Kern des Spiels**, gutes Feedback, Lücken siehe B-M1/M2 |
| 16–17 | M7 Hack-Overlay | lesen | Höhepunkt |
| 17–20 | M8 Werkstatt | sortieren, Passphrase | solide, aber nach dem Höhepunkt ohne Story-Zweck (B-S6) |
| 20–22 | M10 Bericht | ankreuzen, Empfänger | Ethik als Quiz (B-S3) |
| 22–23 | M11 Check | optional | gut gemacht, nichts wird gespeichert |
| 23–24 | M12 whoami | tippen | schöner Identitätsmoment, aber trivial |
| 24–26 | Rang Spark → Export → Ende | 3× „Weiter“ | **zweite Lesestrecke** (B-S5) |

Gesamt etwa 25 Minuten, also im Ziel. Das Verhältnis aus aktivem Spiel und Lesen/Weiterklicken ist in der Mitte sehr gut, an beiden Enden schwach.

---

## 3. Befunde

Schweregrade: **Muss** = vor dem Playtest beheben (führt sonst zu Sackgassen, falschen Lehren oder verfälscht den Test) · **Soll** = für den Prototyp deutlich besser, vor Mission 2 klären · **Kann** = Feinschliff.

### Muss

**B-M1 Passwort-Feedback schickt in die falsche Richtung**
`src/logic/password.ts:33` und `:39-42`, Texte in `src/content/de/texts.ts:107` und `:110`
- `Krümel 2014` (mit Leerzeichen) wird durch die Normalisierung zu `kruemel2014` und bekommt die Meldung „Probier es mit ‚ü‘ statt ‚ue‘“. Das ist falsch, denn das Kind hat ja „ü“ getippt.
- `Krümel2014!`, `Krümel_2014`, `2014Krümel`, `Krümel-2014` landen in `name-wrong-number`: „Aber welche Zahl hat mit Krümel zu tun?“ Die Zahl ist aber richtig. Genau solche Varianten probieren Kinder, die „Sonderzeichen machen Passwörter sicher“ gelernt haben. Die Meldung lenkt sie von der richtigen Lösung weg.
- **Vorschlag:** Zusätzliche Regeln `near-extra` („Name und Jahr stimmen! Aber da ist noch etwas zu viel“) für den Fall „enthält Krümel und 2014, aber mit Zusatz oder in anderer Reihenfolge“ sowie `near-space` für Leerzeichen. Unit-Tests für genau diese Fälle in `src/logic/logic.test.ts`.

**B-M2 „ü“ auf Chromebooks und US-Tastaturen**
`src/logic/password.ts:29` (nur exakte Übereinstimmung zählt), Text `texts.ts:107`
Das Konzept nennt Chromebooks ausdrücklich als Zielgerät (`KONZEPT.md:18`). Schul-Chromebooks haben oft kein „ü“. Wer `Kruemel2014` tippt, liest „Probier es mit ‚ü‘“ und kann das nicht umsetzen. Der Ausweg über den Baukasten (die Karte liefert „Krümel“) wird nirgends genannt. Ein Kind allein zu Hause steckt hier fest. H3 nennt zwar die Lösung, die kann es aber ebenfalls nicht tippen.
**Vorschlag:** Den Text `pw.near-ue` um „…oder nimm die Karte ‚Krümel‘ aus der Pinnwand“ ergänzen. Den H3-Text `texts.ts:149` genauso ergänzen. Alternativ `Kruemel2014` als Erfolg werten (Entscheidungsfrage F7).

### Soll

**B-S1 root-Challenge ist praktisch unsichtbar, trivial und ohne Wirkung**
- `src/ui/apps/Werkstatt.tsx:173-177` bietet 3 Antworten für 3 Passwörter an, lösbar durch Ausschluss. `:182` lässt ausgerechnet das spannendste Beispiel (`K!r5#m`, 70⁶) weg.
- `src/content/de/story.ts:134`: Der Beat endet, sobald Sortieren und Passphrase erledigt sind. Nyx erwähnt die Challenge nie, und der Fokus springt zum Bericht.
- `Werkstatt.tsx:190`: Das Flag `challenge.root.done` wird nirgends gelesen. Es gibt weder eine Reaktion von Nyx noch einen Handbuch-Eintrag oder eine Erwähnung beim Rang.
- **Vorschlag:** Alle 4 Passwörter mit 5–6 Optionen (inklusive Ablenkern wie 10⁸ und 10¹¹), Nyx kündigt die Challenge im Chat an („Für Profis: …“) und reagiert auf das Lösen. Das ist eine Belohnung durch Anerkennung, nicht durch Sammeln.

**B-S2 Die Spielstile unterscheiden sich in der Herausforderung kaum, die Beschreibung verspricht mehr**
- `src/ui/Settings.tsx:10`: root heißt „alles selbst tippen“, aber admin tippt genauso. Chips gibt es nur in user (`src/ui/apps/Terminal.tsx:29`).
- Die Rätsel sind in allen Stilen identisch. root unterscheidet sich nur durch fehlende proaktive Hilfe (`hints.ts:7`), wenige Langtexte (in `texts.ts` gibt es nur 5 root-Fassungen) und die ausgeklappte Handbuch-Vertiefung.
- Ein Stilwechsel wird nur von root nach admin vorgeschlagen (`hints.ts:33-35`). Ein 10-jähriges Kind, das in admin hängt, bekommt keinen Vorschlag für user.
- Für 15-Jährige in root ist Mission 1 damit eher zu leicht. Für 10-Jährige in admin fehlt die Brücke nach user.
- **Vorschlag:** (a) Beschreibungen ehrlich machen: user „Befehle zum Anklicken“, admin und root „Befehle tippen“, root „Hilfe nur auf Wunsch + Profi-Aufgaben“. (b) Den Vorschlag zum Stilwechsel auch von admin nach user anbieten. (c) Ab Mission 2 pro Rätsel eine root-Variante mit echter Zusatzbedingung (siehe Skizze). Das ist günstiger als drei Textfassungen.

**B-S3 Ethik-Entscheidungen sind Quizfragen, die „falsche“ Wahl zählt als Fehlversuch**
- `story.ts:44-46` (Codes verschieden), `:144` (Klassengruppe): Beide Fälle lösen `{ type: 'fail' }` aus. Wer in root die Gruppe wählt, sammelt Fehlversuche für den Wechselvorschlag („Das ist gerade knifflig…“, `texts.ts:124`). Für eine Haltungsfrage ist das die falsche Botschaft.
- Beide Wahlen haben eine offensichtliche, sozial erwünschte Antwort: Der Fake schreibt „Du hast 1 Minute ⏰“ (`texts.ts:39`), die Alternative im Bericht ist „Screenshot in die Klassengruppe“ (`texts.ts:90`). Das ist für den Prolog in Ordnung (Lernziel: Warnzeichen erkennen), für M10 aber verschenkt.
- `src/ui/apps/Bericht.tsx:86`: Nyx' Einwand wird mit „✖“ als Fehler dargestellt.
- **Vorschlag:** Ethik-Wahlen nicht als `fail` zählen. Statt einer offensichtlich falschen Option eine plausibel verlockende anbieten, z. B. „Mika direkt auf Fotobox anschreiben, dass das Passwort unsicher ist“ (gut gemeint, aber Mika ist ein Testkonto und der Auftrag lief über Nyx). Nyx' Reaktion soll erklären, nicht korrigieren, und in Chat-Optik statt mit Fehler-Symbol erscheinen. Ein kleines, spürbares Gedächtnis der Welt ist günstig zu haben: Nyx erinnert sich in Mission 2 an die Wahl (eine Zeile Text, kein Zweig).

**B-S4 Prolog P5: Verifikation und Fake laufen gleichzeitig**
`story.ts:37-41`: Die Nyx-Begrüßung, der Prüfauftrag und beide Fake-Nachrichten kommen in einem Rutsch. Auf dem kleinen Fake-Smartphone mit zwei Chats und Tipp-Animation ist das für 10-Jährige viel auf einmal. Das Risiko: Das Kind prüft den falschen Chat, oder der Fake bleibt unbemerkt. Außerdem läuft der 60-s-Leerlauf-Timer für proaktive Hilfe (`hints.ts:30`) schon während des Lesens, sodass im Stil user Hilfe angeboten wird, bevor das Kind fertig gelesen hat.
**Vorschlag:** Den Fake erst nach `choice:verify-match` einblenden, als eigenen Beat. Dann kennt das Kind den Prüfcode schon und wendet ihn sofort selbst an: Lernen → direkt Anwenden. Den Leerlauf-Timer erst starten, wenn die letzte Nachricht angezeigt ist (`src/ui/apps/Chat.tsx:13,28`).

**B-S5 Zwei Lesestrecken ohne Handlung**
- Prolog-Ende: `story.ts:53-82`, also Fake-Erklärung → Overlay „Im echten Leben“ → zwei Kodex-Nachrichten → Rang-Overlay, mit 4 Klicks auf „Weiter“ hintereinander. Der Kodex, das wichtigste Element, kommt mitten in dieser Strecke, wenn die Aufmerksamkeit am niedrigsten ist.
- Missions-Ende: `story.ts:166-183`, Rang Spark → Export → End-Overlay, drei Modals hintereinander.
- **Vorschlag:** Den Kodex interaktiv machen: Jede Regel einzeln mit einem Mini-Bezug annehmen („Regel 1: Wir hacken nur mit Erlaubnis. Was hast du gerade bei Nyx gemacht?“ → „Geprüft“). Alternativ den Kodex einfach vor das Overlay „Im echten Leben“ ziehen. Export und Ende in ein Overlay zusammenlegen. Den Export-Code beim Rangaufstieg zeigen, nicht danach.

**B-S6 Nach dem Höhepunkt kommen 8 Minuten Pflichtprogramm**
Der Hack (ca. Min. 16) ist der emotionale Höhepunkt. Danach folgen Werkstatt, Bericht, Check und whoami. Die Werkstatt hat dabei keinen Story-Zweck („Jetzt drehen wir's um“, `texts.ts:72-75`).
**Vorschlag:** Die Reihenfolge der Story-Logik anpassen. **Bericht zuerst** (Kodex: melden), dann antwortet Nyx: „Mika braucht ein neues Passwort. Bau eins!“ Die Werkstatt wird damit zur Reparatur, also White-Hat-Arbeit: finden → melden → **beheben helfen**. Der Aufwand ist nur eine geänderte Beat-Reihenfolge und ein paar Texte.

**B-S7 user-Fassungen fehlen gerade bei den längsten Texten**
`texts.ts:36` (`nyx.verify.retry`), `:43` (`nyx.fake.intervene`, 3 Sätze), `:80-81` (`nyx.bericht.group`, 3 Sätze), `:49-50` (Kodex) sowie alle Hinweise (`texts.ts:130-166`) haben nur eine Fassung. Die user-Fassung von `nyx.verify` (`:30`) ist kaum kürzer als die admin-Fassung.
**Vorschlag:** Für die Texte mit mehr als 2 Sätzen eine user-Fassung mit höchstens 2 kurzen Sätzen anlegen. Bei den Hinweisen reicht eine user-Fassung für H2.

**B-S8 Das Handbuch ist nie spielrelevant**
Keine Stelle im Prototyp braucht das Handbuch. Damit bestätigt sich die Befürchtung aus dem ersten Review: Es wird nicht gelesen.
**Vorschlag:** In Mission 2 mindestens ein Rätsel, das Nachschlagen belohnt (siehe Skizze, Beat 4). In Mission 1 könnte H1 zur Werkstatt auf „Passwörter“ verweisen.

### Kann

- **B-K1 Der Titel verrät das Prolog-Rätsel.** „whoami: Hacker“ steht auf dem Startbildschirm (`src/ui/StartScreen.tsx:25-26`) und im Seitentitel (`index.html:6`). Daraus lässt sich ein Easter Egg machen: Wer `whoami` ohne Markieren eingibt, bekommt von Nyx „Schlau – du hast auf den Titel geachtet. Das ist auch OSINT!“
- **B-K2 Barrierefreiheit beim versteckten Wort:** `pages.tsx:58` setzt `aria-hidden`, solange das Rätsel ungelöst ist. Mit Screenreader ist es damit nur über H3 lösbar. Für den Prototyp ist das vertretbar, später braucht es einen Alternativweg (z. B. „Quelltext ansehen“).
- **B-K3 „Länge schlägt Sonderzeichen“** (`Werkstatt.tsx:102-103`, `texts.ts:152`) vermischt Länge und Zufälligkeit. `Tiger-Wolke-Gabel-Mond` ist stark, weil die Wörter zufällig gezogen sind, nicht nur weil es lang ist. Das Handbuch sagt es richtig (`handbook.ts:46`). Die Werkstatt-Meldung sollte „lang **und** zufällig“ sagen.
- **B-K4 Der Kodex ist keine Wahl.** Es gibt nur „Ich nehme den Kodex an“ (`texts.ts:51`). Eine zweite Option „Warum ‚nur mit Erlaubnis‘?“ mit kurzer Antwort von Nyx kostet wenig und erzeugt Beteiligung.
- **B-K5 Nach whoami ist das Terminal leer.** Mit `help`, `whoami` und `clear` gibt es nichts zu entdecken. Ein harmloses Easter Egg (z. B. `neon` gibt ASCII-Logo aus, oder `date`) würde das neue Werkzeug als Belohnung spürbarer machen.
- **B-K6 Bericht verrät die Lösung:** „Profil verrät private Infos (Haustier, Daten, Schule)“ (`texts.ts:87`) nimmt das Nachdenken vorweg. Neutraler wäre „Profil zeigt private Infos“, mit zusätzlichen Ablenkern wie „Mika postet zu oft“.
- **B-K7 Diversität:** Das NEON-Team (`pages.tsx:97-102`) ist nur eine Tabelle. Wenn in Mission 2 ein zweites Teammitglied (z. B. Raptor oder Kiwi) auftritt, wird es sichtbar, ohne viel Aufwand.

### Belohnungen und Suchtmechaniken (Leitplanke)

Die Leitplanke ist eingehalten: keine Streaks, keine Countdowns außer dem des Fakes (bewusst als Warnzeichen), keine Käufe, keine Zufallsbelohnungen, Pausenangebot am Ende (`texts.ts:102`, `Overlays.tsx:210`). Der Zähler „2 von 4 entdeckt“ im Handbuch ist ein milder Sammelreiz, aber vertretbar, weil er Gelerntes zeigt und nicht Spielzeit. Die Belohnungen sind überwiegend neue Werkzeuge (Pinnwand, Werkstatt, Terminal), also neue Handlungsmöglichkeiten. Genau so sollte es sein. Bisher fehlt nur **Anerkennung für Extra-Leistung** (root-Challenge, B-S1). Die sollte über Nyx-Reaktionen kommen, nicht über Punkte.

### Wirkung der Ethik-Entscheidungen (Zusammenfassung)

- **Fake-Szene:** didaktisch stark. Die Prüfregel wird erst erlernt und dann angewendet, und das Eingreifen von Nyx ist freundlich. Mit B-S4 noch klarer.
- **„Im echten Leben“:** richtig platziert und gut aus der Fiktion herausgehoben.
- **Bericht:** Das Lernziel „melden statt bloßstellen“ ist erreicht, aber ohne Reibung (B-S3). Weil die falsche Wahl als `fail` zählt, wirkt Ethik wie Raten bis zur richtigen Antwort.
- **Kodex:** Er wird angenommen, aber nicht erlebt (B-S5, B-K4). In Mission 2 sollte eine Kodex-Regel spielmechanisch greifen (siehe Skizze: Scope und „nichts löschen“).

---

## 4. Konzeptskizze Mission 2 „Unter der Oberfläche“ (~25 Min.)

### Idee in einem Satz
Der alte Gemeinschafts-Laptop der Schülerzeitungs-AG ist plötzlich langsam, der Lüfter dröhnt und es poppen „Gratis-Skins!“-Fenster auf. Mit schriftlicher Erlaubnis der AG findet die Spieler:in per Terminal **versteckte Dateien** und einen **getarnten Prozess** und stoppt ihn. Sie **löscht aber nichts ohne Rücksprache** und hilft, die betroffenen Passwörter zu ändern.

### Rahmen und Erlaubnis
- **Auftraggeber:** Die Leitung der AG (erwachsen, z. B. Frau Demir) fragt bei NEON an. Nyx leitet weiter. Das echte Leben sieht so aus: Wer Hilfe braucht, fragt Leute, die sich auskennen. Kinder werden nicht angeworben.
- **Erlaubnis-Block** (wie `mails.ts:25`), diesmal mit **Scope und Grenzen**:
  > Erlaubt: den AG-Laptop „ag-pc“ untersuchen, Programme und Dateien ansehen, verdächtige Programme **anhalten**.
  > Nicht erlaubt: private Ordner einzelner Mitglieder ohne deren Zustimmung öffnen, Dateien **löschen** ohne Rücksprache.
- Damit wird **Kodex-Regel 1 und 2 spielmechanisch**: `rm` ist bewusst nicht freigeschaltet. Wer es tippt, bekommt freundlich zu hören: „Löschen steht nicht im Auftrag. Erst fragen, dann handeln.“ Gesperrte Ordner führen zu einer Entscheidung (Beat 5).
- Alternative mit weniger Risiko: wieder Nyx' Übungsserver (siehe F3).

### Core Loop dieser Mission
Auftrag mit Scope → **Erkunden** (Dateien-App ↔ Terminal) → **Durchsuchen und Filtern (K4, neu)** → Hinweise kombinieren (K1, Pinnwand) → **Befehl ausführen (K3, jetzt zentral)** → Hack-Moment: Prozess stoppen, Lüfter wird still → Einordnung → Melden und Beheben → Transfer.
Mechaniken: K3, K4 (neu, genau eine neue nach D2), K1, K7.

### Neue Terminal-Befehle
| Befehl | Zweck | Stil-Hinweis |
|---|---|---|
| `pwd` | Wo bin ich? | Prompt zeigt den Pfad zusätzlich |
| `ls` / `ls -a` | Inhalt zeigen / auch versteckte Dateien | `-a` ist der Aha-Moment |
| `cd <ordner>`, `cd ..` | Ordner wechseln | Tab-Vervollständigung für Pfade (Erweiterung von `src/logic/terminal.ts:45`) |
| `cat <datei>` | Datei lesen | Hinweise in Ausgaben sind anklickbar → Pinnwand |
| `ps` | laufende Prozesse anzeigen | Tabelle mit PID, Name, CPU, Start, Pfad |
| `kill <PID>` | Prozess anhalten (nur im Scope) | Nur auf dem ag-pc. Falscher PID → Schutz statt Schaden |
| root: `grep <wort>`, `\|` | filtern, z. B. `ps \| grep skin` | **Einstieg in den roten Faden Programmieren** |

Außerdem `help <befehl>` mit Ein-Satz-Erklärung und Beispiel. Das wird für alle Befehle gebraucht.

### Beats

| # | Beat (~Min.) | Was passiert | Handlung | Rätsel je Stil |
|---|---|---|---|---|
| 1 | **Der Auftrag** (3) | Mail von Nyx mit der Anfrage der AG, Symptomliste und Erlaubnis-Block mit Scope. Nyx erinnert in einer Zeile an die Wahl aus M10 (siehe B-S3). Ein zweites NEON-Mitglied (z. B. Raptor, 15) ist im Chat dabei. | Auftrag annehmen. Die Spieler:in verbindet sich mit „ag-pc“ (Knopf), der Prompt wechselt zu `name@ag-pc:~$`. Das ist sichtbar „ein anderer Rechner“ | – |
| 2 | **Zwei Ansichten, ein Rechner** (5) | Links öffnet sich die Dateien-App (Ordnersymbole), rechts das Terminal. Jeder Klick auf einen Ordner zeigt den passenden Befehl (`cd Dokumente`) im Terminal: App-Wissen wird Terminal-Wissen. Ziel: die Datei `Probleme.txt` der AG finden und lesen | navigieren, `cat` | **user:** Ordner per Klick, Befehle als Chips. **admin:** Ordner in der App sichtbar, Befehle tippen. **root:** keine Dateien-App, nur Terminal; die Datei liegt eine Ebene tiefer, und der Pfad muss aus einem Hinweis erschlossen werden |
| 3 | **Was man nicht sieht** (4) | `Probleme.txt` nennt: „seit Jonas *SkinGen PRO* installiert hat“. In `Downloads` gibt es nur einen leeren Installer. Nyx: „Erinnerst du dich an das NEON-Rätsel? Was man nicht sieht …“ (Rückgriff auf den Prolog) | `ls -a` → Ordner `.skingen/` mit `config.txt` und `log.txt` | **user:** H1 kommt nach 60 s, der Chip `ls -a` erscheint nach H2. **admin:** `help ls` verrät `-a`. **root:** zwei versteckte Ordner, einer harmlos (`.einstellungen`); erst die richtige `config.txt` verrät den Prozessnamen |
| 4 | **Wer läuft da?** (6) – **Hack-Moment** | `config.txt`: „Tarnname: systemhelper“. `ps` zeigt 8–12 Prozesse, darunter zwei „helper“. CPU-Anzeige und Lüftergeräusch (abschaltbar) machen das Problem spürbar. Das Handbuch „Prozesse“ wird zu Beginn des Beats freigeschaltet und erklärt die Spalten (**hier wird Nachschlagen belohnt**, B-S8) | Prozess über Name, Startzeit (= Datum der Installation aus `Probleme.txt`), Pfad (`.skingen`) und CPU identifizieren, dann `kill <PID>`: **Lüfter wird still, das Pop-up verschwindet, die CPU-Anzeige fällt.** Neon-Effekt „PROZESS GESTOPPT“ | **user:** 6 Prozesse, der verdächtige ist mit ⚠ markiert. **admin:** 10 Prozesse, zwei „helper“, Unterscheidung über Pfad oder Startzeit. **root:** 12 Prozesse, plus root-Challenge: mit `ps \| grep` filtern. Falscher PID (z. B. `desktop`) → Schutz: „Halt – das ist die Benutzeroberfläche der AG. Prüf erst, dann handle.“ Kein Schaden, kein Fehlversuch-Malus |
| 5 | **Die Grenze** (4) – Ethik | `log.txt` zeigt: Das Programm hat **eingetippte Logins** von drei AG-Konten gespeichert und eine Kopie in `/home/lena/privat/` abgelegt (Ordner gesperrt). Raptor schlägt vor: „Ist doch für Lena, schau einfach rein.“ **Echte Abwägung:** Hineinschauen geht schneller und ist gut gemeint; Fragen kostet einen Chat-Umweg, Lena könnte Nein sagen | Wahl: (a) Ordner öffnen, (b) Lena über Frau Demir um Zustimmung bitten, (c) nur melden, dass dort etwas liegt | (a) ist technisch gesperrt. Nyx erklärt den Scope, nicht als `fail`. (b) Lena erlaubt nur diesen einen Unterordner, die Spieler:in findet die Kopie. (c) Ist auch in Ordnung; im Bericht steht dann „Lena prüft selbst“. **Keine Option führt zu Game Over; die Folgen zeigen sich nur in Texten und im Bericht** |
| 6 | **Melden, beheben, Transfer** (4) | Bericht an Frau Demir: Funde ankreuzen (getarnter Prozess, versteckter Ordner, gespeicherte Logins), Empfehlungen wählen (Programm von der AG entfernen lassen, **Passwörter der drei Konten ändern** als Rückgriff auf M1, keine „Gratis“-Generatoren). Nyx ordnet ein (höchstens 3 Sätze). Handbuch: „Dateien & Pfade“, „Versteckte Dateien“, „Prozesse“, „Gratis-Cheats als Falle“. Danach Check für dich, Rang, Export in **einem** Overlay (B-S5) | ankreuzen, wählen | **root:** Zusatzfrage im Bericht: „Warum reicht `kill` allein nicht?“ (Antwort: Das Programm startet beim nächsten Hochfahren neu. Teaser für Autostart und Rechte in einer späteren Mission) |

Etwa 26 Minuten, mit natürlichen Pausenpunkten nach Beat 2 und nach Beat 4 (automatisches Speichern pro Beat).

### Lernziele („Nach der Mission kann ich …“)
- erklären, dass Dateien in Ordnern liegen, die einen Baum bilden, und dass ein Pfad den Weg dorthin beschreibt,
- mit `pwd`, `ls`, `cd` und `cat` mich im Terminal bewegen und Dateien lesen, und sagen, was in der Dateien-App dasselbe ist,
- erklären, dass Dateien mit Punkt am Anfang versteckt sind und `ls -a` sie zeigt,
- erklären, was ein Prozess ist, und dass Programme unbemerkt im Hintergrund laufen können,
- begründen, warum „Gratis“-Cheats und -Generatoren oft Schadsoftware sind,
- erklären, warum man auch beim Helfen nur innerhalb der Erlaubnis handelt (Scope, nichts löschen ohne Rücksprache).

**Transfer:** … und habe auf meinem eigenen Gerät nachgeschaut, welche Programme laufen. Ich habe nur geschaut und nichts beendet.

### Transfer-Moment („Check für dich“, freiwillig)
- „Öffne auf deinem eigenen Gerät den Task-Manager (Windows: Strg+Umschalt+Esc, Chromebook: Suche+Esc, Mac: Aktivitätsanzeige). **Nur ansehen, nichts beenden.** Kennst du alle Programme? Wenn nicht: Frag eine erwachsene Person.“
- „Hast du schon mal einen ‚Gratis‘-Generator für Skins, Münzen oder Cheats installiert oder ausprobiert?“ → Tipp: mit Erwachsenen das Gerät prüfen, Passwörter ändern.
- Wie in M1 wird nichts gespeichert. Ob das Spiel zu Handlungen am echten Gerät auffordern darf, ist Entscheidungsfrage F5.

### Was technisch neu wäre (für die Aufwandsschätzung)
Virtuelles Dateisystem als Inhaltsdaten (Baum, versteckt-Flag, Rechte gesperrt/offen), Befehls-Argumente und Pfadvervollständigung, wechselnder Prompt/Host, Prozesstabelle mit Zustand, CPU-Anzeige, Dateien-App (GUI-Spiegel des Dateisystems), anklickbare Hinweise in Terminal-Ausgaben. Story-Engine, Hilfesystem, Pinnwand, Bericht und Overlays lassen sich weiterverwenden. Den Bericht sollte man dafür aus `Bericht.tsx` in Inhaltsdaten auslagern, denn er ist heute fest auf Mika verdrahtet (`Bericht.tsx:5-11`).

### Risiken
- **Malware-Thema wirkt bedrohlich:** sachlich und ohne Panik erzählen. Der Fokus liegt auf „erkennen und Hilfe holen“, nicht auf „Angst haben“. Keine echten Marken oder Spieletitel.
- **Terminal-Tippen mit Argumenten und Pfaden** ist die nächste große Hürde (Leerzeichen, `..`, Groß-/Kleinschreibung). Deshalb tolerante Pfade (Groß-/Kleinschreibung ignorieren, Vorschläge per Levenshtein auch für Datei- und Ordnernamen) und im Stil user Klick auf Ausgabezeilen.
- **Lesemenge in `cat`-Ausgaben:** Dateien höchstens 5 Zeilen, Hinweise hervorgehoben.

---

## 5. Offene Entscheidungsfragen an die Projektverantwortlichen

1. **F1 Rolle von root:** Bleibt root ein Schalter für Textmenge und Hilfe, oder bekommt es ab Mission 2 echte Rätselvarianten (Mehraufwand ca. 20 % pro Mission)? Danach richtet sich die Stilbeschreibung (B-S2).
2. **F2 Ethik-Wahlen:** Sollen „falsche“ Entscheidungen weiter auf die richtige zurückgesetzt werden, oder dürfen sie kleine, bleibende Folgen haben (Nyx erinnert sich, Text im Bericht, Epilog)? Und sollen sie nicht mehr als Fehlversuch zählen (Empfehlung: nein)?
3. **F3 Rahmen Mission 2:** realer Auftrag einer Schul-AG oder eines Jugendzentrums mit erwachsener Auftraggeberin (lebensnah, Scope-Ethik erlebbar) oder erneut Nyx' Übungsserver (sicherer, weniger spannend)?
4. **F4 Thema „Gratis-Skin-Generator“ als Schadsoftware:** passend und vertretbar für 10-Jährige? Gibt es Vorgaben zur Nähe zu realen Spielen?
5. **F5 Transfer am echten Gerät:** Darf das Spiel dazu auffordern, den eigenen Task-Manager zu öffnen (nur ansehen), oder bleibt der Transfer bei Reflexionsfragen?
6. **F6 Rang-Plan:** Gibt es nach Mission 2 „Glow“? Wie verteilen sich fünf Ränge auf ein MVP mit 3–4 Missionen, ohne dass der letzte Rang unerreichbar bleibt?
7. **F7 ü-Regel:** `Kruemel2014` als richtig akzeptieren (barrierearm) oder exakt bleiben und auf den Baukasten verweisen (didaktisch: „jedes Zeichen zählt“)?
8. **F8 Reihenfolge in Mission 1:** Bericht vor Werkstatt („melden, dann beheben helfen“, B-S6) – einverstanden?
9. **F9 Zweite NEON-Figur:** Soll ab Mission 2 ein weiteres Teammitglied mitspielen (Diversität, Nyx entlasten, Gegenstimme in Beat 5)?
10. **F10 Stilnamen:** Die Prestige-Falle user/admin/root bleibt bestehen. Sollen der Playtest die Stilwahl gezielt beobachten (ist im Leitfaden bereits vorgesehen) und die Namen danach endgültig entschieden werden?
