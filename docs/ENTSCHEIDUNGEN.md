# Entscheidungen zu den Fragen E1–E8 (2026-12-12)

Quelle: Interview mit der Projektverantwortlichen bzw. dem Projektverantwortlichen. Alle Entscheidungen folgten der jeweils empfohlenen Option. Die Begründungen stammen aus den Optionsbeschreibungen, die bestätigt wurden. Eigene Freitext-Begründungen gab es nicht. Nichts ist offen. Nummerierung nach `docs/reviews/2026-12-12-uebersicht.md`.

## E1 Fiktionshinweis: **Ja, ausdrücklich**
- Begründung: schützt vor Nachahmer:innen, der Immersionsverlust ist akzeptiert.
- Umsetzung: Im Overlay „Im echten Leben“ (`Overlays.tsx`) und auf der Erwachsenenseite steht: „NEON und Nyx gibt es nur in diesem Spiel. Schreibt dich jemand so an, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.“ (Entwurf Didaktik-Review G3.) Zuständig: Inhalte (`src/content/de`), Erwachsenenseite.

## E2 Kodex-Punkt zu Eltern: **Ja, als Kodex-Punkt 5**
- Begründung: bricht das Muster „geheime Gruppe“ am deutlichsten.
- Umsetzung: Kodex wird 5 statt 4 Punkte. Punkt 5: „Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen.“ Zusätzlich ein Nyx-Satz im Dialog (`nyx.kodex.*`). Betroffen: Kodex-Texte, Kodex-Overlay, Handbuch, Spec/KONZEPT.md (Kodex-Zahl) und alle Stellen mit „4 Regeln“ oder „vier Punkte“.

## E3 Laptop-Übergabe: **„NEON schaltet deinen Übungs-Laptop frei“**
- Begründung: Geschenk plus Kanalwechsel ist ein Grooming-Muster.
- Umsetzung: `texts.ts:52` und `story.ts:188` umformulieren. Nyx schenkt nichts, der Kodex schaltet den Desktop frei. Betroffen: Inhalte Prolog-Ende, Overlay-Texte.

## E4 Altersempfehlung: **Ab 10, die ersten Minuten begleitet**
- Begründung: passt zur Zielgruppe 10–16. Eine abschließende Prüfung folgt im Playtest mit 10-Jährigen (Lesezeit, Rechnung 2024 − 10).
- Umsetzung: Startseite, Erwachsenenseite und Handbuch nennen „ab 10, der Einstieg (Prolog) gemeinsam mit einer erwachsenen Person“. Das Playtest-Ergebnis bleibt als Revisionspunkt.

## E5 Ethik-Wahlen: **Kleine bleibende Folgen, kein Fehlversuch**
- Begründung: Ethik soll als Haltung wirken, nicht als Quiz mit Raten bis zur richtigen Antwort.
- Umsetzung (laut Game-Design-Review B-S3):
  - Ethik-Wahlen lösen kein `fail` mehr aus (`story.ts:44-46`, `:144`) und zählen nicht für den Stilwechselvorschlag.
  - Nyx erklärt in Chat-Optik statt mit „✖“ (`Bericht.tsx:86`).
  - Im Bericht statt der offensichtlich falschen Option eine verlockende („Mika direkt anschreiben“ als Beispiel).
  - Die Wahl wird als Flag gespeichert; Nyx erinnert sich in Mission 2 mit einer Zeile.
  - Kein Zweig, kein Game Over, keine Punkte.
- Zuständigkeit: Inhalte `src/content/de` plus kleine Engine-Änderung (Flag, kein `fail`).

## E6 Mission 2: **Schul-AG mit erwachsener Auftraggeberin, Task-Manager-Transfer erlaubt**
- Rahmen: Auftrag der Leitung der Schülerzeitungs-AG (erwachsen, z. B. Frau Demir) über NEON/Nyx. Thema „Gratis-Skin-Generator“ als Schadsoftware, sachlich, ohne echte Marken oder Spieletitel. Erlaubnis-Block mit Scope und Grenzen („nichts löschen ohne Rücksprache“, private Ordner nur mit Zustimmung). Skizze: `docs/reviews/2026-12-12-gamedesign.md`, Abschnitt 4.
- Transfer: Der freiwillige „Check für dich“ darf auffordern, am eigenen Gerät den Task-Manager zu öffnen („Nur ansehen, nichts beenden. Kennst du nicht alles? Frag eine erwachsene Person.“). Nichts wird gespeichert.
- Hinweis: F4 (Thema) und F5 (Transfer) des Game-Design-Reviews sind damit ebenfalls bejaht.

## E7 `Kruemel2014`: **Ja, als richtig akzeptieren**
- Begründung: barrierearm, kein Kind ohne „ü“-Taste soll hängen bleiben (Chromebooks).
- Umsetzung: `src/logic/password.ts` (Normalisierung bzw. Treffer), Tests in `src/logic/logic.test.ts`. Hinweistexte `pw.near-ue` und H3 (`texts.ts:107`, `:149`) passen sich an: die Schreibweise „Krümel“ mit ü bleibt als Hinweis, dass der Name mit ü geschrieben wird. Zusätzlich greifen B-M1-Regeln für Leerzeichen und Zusätze (`near-space`, `near-extra`). Zuständig: Developer A (Logik) plus Inhalte.

## E8 Alter der Figuren: **Altersangaben weglassen**
- Begründung: entschärft das Muster „Älterer wirbt Kind an“.
- Umsetzung: Keine Zahlen auf der Teamseite (`pages.tsx:97-102`, `texts.ts:25-27`, `Chat.tsx:9`). Nyx sagt „bin selbst noch Schüler:in“. Kiwi wird intern unter 18 gesetzt (Konzept anpassen). Auch Raptor (Mission 2) ohne Altersangabe.

## Zusatz: Login-Versuche (Review R6): **Nur als Kategorie/Code, kein Klartext**
- Fotobox-Login-Versuche werden nicht mehr im Klartext in `state.attempts`, `localStorage` und im Export-Code gespeichert, sondern nur als Kategorie bzw. Code. Die Wiederholungserkennung bleibt erhalten. Unter dem Login-Feld steht der Hinweis „Nur für Mikas Testkonto – gib hier nie eigene Passwörter ein.“
- Betroffen: `reducer.ts`, `password.ts`, `persistence.ts`, `pages.tsx:221-234` (Developer A) plus ein Hinweistext.

## Offen
Nichts. Nicht gefragt (weiter laut Review offen): Rang-Plan (F6), zweite NEON-Figur (F9), Stilnamen (F10), Reihenfolge Bericht vor Werkstatt (F8), Rolle von root (F1).

## Nachtrag: Domain (2026-12-12)

**Entscheidung:** Die fiktive Domain wird `neon-kollektiv.example` (reserviert nach RFC 2606) statt `neon-kollektiv.net`.
**Begründung:** `.net` ist frei registrierbar; ein Dritter könnte sie besetzen und Kinder mit „Nyx“ ansprechen.
**Konsequenz:** alle Vorkommen in `src/content/de` (u. a. `mails.ts`, Teamseite in `pages.tsx`) umstellen.

## Nachtrag: Mission 2 (2026-12-12)

| # | Frage | Entscheidung |
|---|---|---|
| O1 | root-Rätselvarianten | Ja, leichte Varianten ab Mission 2 (Story bleibt gleich) |
| O2 | Rang nach Mission 2 | Glow nach Mission 2 |
| O3 | Ethik-Wahl vor dem Hack | Ja (Team) |
| O4 | Zweite Figur Raptor | Ja: ohne Altersangabe, Ich-Form, von Nyx vorgestellt, auf der Teamseite überprüfbar, nie Privatchat/persönliche Fragen/Geheimhaltung |
| O5 | Lüftergeräusch | Kein Ton (Team) |
| O6 | Namen Frau Demir, Jonas, Lena | Bleiben (Team) |
| O7 | Abschluss Mission 1 auf ein Overlay kürzen | Eigener Change, vor Mission 2 |
| O8 | Stilwechsel-Vorschlag admin → user | Eigener Change, vor Mission 2 |
| O9 | Ablenker „Jonas aus der AG werfen“ | Gestrichen (beschämt ein Kind); stattdessen „SkinGen selbst löschen“ (Team) |

## Nachtrag: Wünsche zu Hervorhebung, Rängen und Missionsauswahl (2026-12-12)

- **Hervorhebung:** Neu auftauchende Elemente (z. B. Benachrichtigung am Smartphone, neue Apps, neue Nachrichten) bekommen einen Rahmen mit Glow-Effekt; die erste Benachrichtigung im Prolog muss deutlich auffallen. Bei abgeschalteten Effekten bzw. `prefers-reduced-motion` statischer Rahmen statt Animation.
- **Ränge:** Eine Übersicht zeigt alle Ränge (Signal → Spark → Glow → Flare → Neon), den aktuellen Rang und was noch kommt – ohne Druck- oder Suchtmechanik (keine Fortschrittsbalken mit „nur noch …“, keine Countdowns).
- **Missionsauswahl:** Direkt zu einer Mission springen ist möglich (z. B. für die Schule). Dabei dürfen keine Lösungsdetails früherer Missionen sichtbar werden. Ein Hinweis sagt, dass die Missionen zum Nacheinander-Spielen gedacht sind.
- **Annahme des Orchestrators (überprüfbar):** Wer direkt in eine Mission springt, bekommt trotzdem einen kurzen Einstieg mit Fiktionshinweis, Kodex und dem Grundsatz „Fremden im Netz – auch Nyx – nicht blind trauen“, weil diese Inhalte sonst nur im Prolog vorkommen.

## Nachtrag: Notebook-Rahmen und Hintergründe (2026-12-12)

- **Notebook-Rahmen:** Wie das Smartphone im Prolog komplett als Gerät zu sehen ist, soll beim Wechsel zum Laptop zunächst ein Monitor-/Notebook-Rahmen erkennbar sein, damit klar ist: „Ich bin jetzt am Notebook“. Der Rahmen lässt sich in den Einstellungen abschalten (dann wie heute Vollfläche).
- **Hintergründe:** In den Einstellungen des Notebooks wählt man aus mehreren Hintergründen, alle im Neon-Design. Einige animiert, gern auch auf die Maus reagierend (Vorbild: Partikel-Netz wie bei particles.js).
- **Leitplanken dafür (Orchestrator):** eigene, kleine Canvas-Umsetzung ohne Fremdbibliothek und ohne externe Ressourcen; bei „Effekte aus“ bzw. `prefers-reduced-motion` statisch; kein Flackern/Blitzen (Fotosensibilität); Animation pausiert bei verborgenem Tab und ist auf schwachen Schulrechnern sparsam (Bildrate begrenzen); Text bleibt auf jedem Hintergrund WCAG-AA-lesbar (Fenster haben eigene Flächen); Auswahl wird im Spielstand gespeichert.

## Nachtrag: Enzyklopädie (2026-12-12)

- **Wunsch:** Eine Enzyklopädie, in der man Themen auch abseits des Spiels nachlesen kann (z. B. OSINT, Terminal, Betriebssystem, Netzwerk …), kindgerecht für 10–16-Jährige erklärt, mit weiterführenden Links zu neutralen, seriösen Quellen wie Wikipedia.
- **Leitplanken (Orchestrator):** Links sind reine, vom Kind selbst ausgelöste Navigation (kein Laden fremder Inhalte im Spiel, keine eingebetteten Bilder/Videos, `rel="noopener noreferrer"`, Hinweis „Du verlässt das Spiel“). Bevorzugt kindgerechte Quellen (z. B. Klexikon, Internet-ABC, klicksafe) neben Wikipedia; keine Anleitungen zu Angriffen auf echte Systeme; § 202a-Hinweis, wo es um Hacking geht. Keine Lösungen der Missionen in den Artikeln.

## Nachtrag: Offene Fragen der drei Pläne (2026-12-12)

Projektverantwortliche:
- **Direkteinstieg:** kurzer Einstiegsbildschirm – alles erfunden, Kodex (5 Punkte) aktiv annehmen, konkret wie man Nyx prüft (zweiter Weg, Teamseite; ohne Code); danach Hackername und Stil.
- **Notebook-Rahmen:** dauerhaft sichtbar, in den Einstellungen abschaltbar; bei knappem Platz schmal, nie automatisch ausgeblendet.
- **Ort der Auswahl:** im bestehenden Einstellungsdialog; eine Einstellungs-App im Fake-Desktop ggf. später.
- **Name:** „Lexikon“.

Team (Orchestrator, nach Review):
- Missionsauswahl für alle sichtbar, als zweitrangiger Knopf; Rangübersicht über die Rang-Anzeige in der Taskleiste; Prüfcodes sind Weltdaten und erst ab Freischaltung durch ihre Mission sichtbar; Startprofil Mission 2 mit Handbuch „Passwörter“ und „OSINT“ (neutral); Glow: drei Pulse (je ≥ 1 s, < 3 Hz), dann ruhig.
- Rahmen auch für migrierte Spielstände an; Standard-Hintergrund „Raster“; vier Varianten, kein „Matrix-Regen“; Sparstufe still, Hinweis in den Einstellungen.
- Lexikon ohne eigenes Desktop-Symbol (Reiter im Handbuch, Knopf auf dem Startbildschirm); Hinweisdialog bei jedem externen Link (Fokus auf „Abbrechen“); Klexikon als „für Kinder“ neben Wikipedia.
- **Reihenfolge:** 1. Lexikon, 2. Hervorhebung/Ränge/Missionsauswahl, 3. Notebook-Layout (Container-Einheiten) vor der UI von Mission 2, 4. Mission 2 (Spielstand v6), 5. Notebook-Spielstand zuletzt (nächste freie Version). Wer zuerst mergt, nimmt die nächste Spielstand-Nummer.

## Nachtrag: Mission 3 (2026-12-12)

Fragen aus `docs/reviews/2026-12-12-plan-mission-3-fragen.md`, alle nach Empfehlung entschieden:

| # | Frage | Entscheidung |
|---|---|---|
| F1 | Auftraggeber | Herr Okafor, Leiter des Jugendtreffs „Die Kiste“; Gäste Mia, Ben, Emre, Sophie |
| F2 | Versuchung im Ethik-Moment | Raptor, aus Fürsorge (ab Mission 4 zieht Raptor einmal selbst die Grenze) |
| F3 | Fund mit offenem Port 23 | Vergessene Werkstatt-Kamera, entschärft (kein Bild, keine Spur von Zuschauern) |
| F4 | DNS-Fehler beheben | Ja, genau diese eine Einstellung steht im Auftrag; alles andere am Router gesperrt |
| F5 | Rang | Flare nach Mission 3; Neon bleibt für das Ende des MVP |

## Nachtrag: Mission 4 (2026-12-12)

Fragen aus `docs/reviews/2026-12-12-plan-mission-4-fragen.md`, alle nach Empfehlung entschieden:

| # | Frage | Entscheidung |
|---|---|---|
| F1 | Auftraggeber und Fall | Herr Okafor, neuer Fall: verschlüsselte Übergabe der Technik-AG und Phishing im Postfach der Kiste; Anbieter „Netzwelle“, Absenderin „Sevgi Arslan“, Schlüssel „MOND-KICKER-TEE-42“ |
| F2 | Versuchung „lahmlegen“ | Herr Okafor fragt nur offen, „lahmlegen“ ist eine Wahl im Chat; Raptor zieht in jedem Weg selbst die Grenze |
| F3 | Moderne Verschlüsselung | Gespielt: Schlüssel auf zweitem Weg, Entschlüsseln als Hack-Moment |
| F4 | App und Figur | App „Kryptolabor“, Kiwi kommt als NEON-Mitglied dazu |
| F5 | Abschluss MVP | Ein Overlay mit Rang Neon, einem Satz Rückblick und ruhigem Ausblick (kein Datum, kein „bald“, kein Teaser) |

## Nachtrag: Planungsrunde nach dem Selbsttest (2026-12-13)

Ausgangspunkt ist der Selbsttest der Nutzerin bzw. des Nutzers. Es gibt vier Changes, umgesetzt werden sie in dieser Reihenfolge: Orientierung → Anmeldung → Lexikon-Verweise → Neon-Optik. Die Fragen stehen gesammelt in `docs/reviews/2026-12-13-fragen-gesammelt.md`.

**Orientierung und Hinweise:**
- F1: Die Aufgabe steht aufklappbar in der Taskleiste.
- F2: Ohne Tipp leuchtet höchstens ein Symbol, nach fester Reihenfolge.
- F3: Im Stil root ist der Aufgabentext kürzer.
- F4: Eine Chat-Nachricht gilt als gelesen, sobald sie im vorderen Fenster sichtbar war.
- F5: Eine eigene Frage an Nyx erscheint im Verlauf nur als Platzhalter, eingegebener Text wird nie gespeichert.
- F6: Ein fremdes Gerät erkennt man an der Kennung in der Taskleiste und an markierten Fenstern.
- **F7 (abweichend von der Empfehlung): Das Bericht-Formular wandert in die Mail-App, die App „Bericht“ entfällt.** Berichte landen in „Gesendet“.
- F8: Im Chat gibt es Trennzeilen mit Spieltag und Uhrzeit.
- F9: Avatar und Farbe wählt man bei der Namenswahl, eine Vorauswahl ist gesetzt.
- F10: Frühere Missionen lassen sich im Chat zuklappen.

**Anmeldung an fremden Geräten:**
- A1: Die Anmeldung läuft im Terminal über `verbinde`/`trennen`, der Zugang kommt aus dem Passwort-Manager.
- **A2 (abweichend von der Empfehlung): Der Passwort-Manager wird schon am Ende von Mission 1 in der Passwort-Werkstatt eingeführt.**
- A3: Mittlerer Umfang. An- und Abmelden sind Pflicht, dazu kommen Handbuch- und Lexikon-Eintrag und der Transfer.

**Lexikon-Verweise:**
- L1: Links werden von Hand gesetzt.
- L2: Das Lexikon bekommt ein eigenes Fenster mit Desktop-Symbol. Damit ist die Entscheidung vom 2026-12-12 („kein eigenes Symbol“) aufgehoben.
- L3: Links werden sparsam gesetzt.
- L4: Ein Link wird erst aktiv, wenn der passende Handbuch-Eintrag freigeschaltet ist.
- L5: Neue Terminal-Befehle `lexikon` und `man`.
- Umsetzung (add-lexikon-verweise, 2026-12-13): L2 hebt die Entscheidung „kein eigenes Desktop-Symbol“ aus dem Nachtrag Enzyklopädie vom 2026-12-12 ausdrücklich auf. Das Symbol „Lexikon“ trägt nie „Neu“, leuchtet nie und zählt nicht für die Vorrangregel; das Fenster gehört immer zum eigenen Notebook. Die Handbuch-App hat dafür keine Reiter mehr.

**Neon-Optik:**
- N1: Eigene Linien-SVGs.
- N2: Fünf Farbgruppen.
- N3: Ruhiger Schein von 2 px.
- N4: Mittlerer Rahmen-Abstand, der mit dem Bildschirm wächst.

**Veröffentlichung (2026-12-13):**
- V1: Kein Impressum und keine Datenschutzerklärung. Das Spiel ist ein rein privates Hobbyprojekt ohne Gewinnabsicht. Die Seite „Für Eltern und Lehrkräfte“ sagt das im Abschnitt „Über dieses Projekt“; der Abschnitt „Datenschutz“ bleibt als Erklärung für Eltern.

## Nachtrag: Themen-Einführungen und Erklär-Videos (2026-12-18)

Change `add-themen-einfuehrungen-und-erklaervideos`. Alle Empfehlungen sind übernommen.

- F1: Lesebudget bleibt bei 900 Wörtern. Kartentitel zählen mit, M2–M4 werden um je 5–8 Wörter gekürzt.
- F2: Im Stil user ist die Karte „Kurz erklärt“ aufgeklappt, in admin und root zugeklappt.
- F3: Kein Beispiel für Optionen. `-a` bleibt das Aha im Versteck-Rätsel, eine neue Option gibt es nicht.
- F4: „Wiederholen“ ist im Player immer sichtbar, an fester Position.
- F5: In Videos ist keine Figur zu sehen, nur ein namenloser Cursor. Nyx und andere Figuren erscheinen nicht.
- F6: Kein Ton. Die CSP bleibt (`media-src 'none'`).
- F7: Beim Direkteinstieg reichen der Handbuch-Eintrag „Terminal“ und die Begrüßungszeile. `DirectIntro.tsx` bleibt unverändert.
- F8: Ob es weitere Karten (Prozesse, Passwort-Manager, Phishing) gibt, wird erst nach dem Kinder-Playtest entschieden.
- F9: Ein Video „Versteckte Dateien“ ist eine Kann-Aufgabe nach dem Video zu Dateien und Ordnern.
- Zusätzlicher Wunsch: Videos erklären allgemeine Informatik-Themen mit einer durchgehenden, kindgerechten Metapher. Jedes Video endet mit „Wo der Vergleich hinkt“, ein Spielbezug kommt höchstens am Ende. Ein Begriff hat im ganzen Spiel dasselbe Bild (Bilderliste `metaphern.ts`, D15). Szenentexte werden fachlich geprüft und didaktisch abgenommen.

## Nachtrag: Bewertung und Social-Missionen (2026-12-22)

Grundlage: Berichte und Zusammenführung in `docs/reviews/2026-12-22-ausbau/`. Freigegeben sind die Umsetzung von Paket A und die **Planung** der vier Missionen. Gebaut werden die Missionen erst, wenn die Pläne vorgelegt und bestätigt sind.

- B1: Paket A (Fehler und falsche Aussagen) wird sofort umgesetzt, Paket B (Spielgefühl) und C (Inhalte) folgen später.
- B2: Es gibt vier Social-Missionen: 5 „Die Endlosschleife“ (Feed), 6 „Der Preis von gratis“ (Daten), 7 „Der Gruppenchat“ (Mobbing), 8 „Nur unter uns“ (Grooming). Mobbing und Grooming stehen nie in einer Mission.
- B3: Reihenfolge der Umsetzung: Vorarbeit, dann Mission 5, 6, 7, 8.
- B4: Mission 7 und 8 werden erst nach Prüfung durch eine Fachstelle veröffentlicht.
- B5: Der Rahmen „Whistleblower:in“ entfällt als Erlaubnis zum Hacken, weil er dem Kodex widerspricht.
- B6: Neon bleibt der letzte Rang. Die neuen Missionen stehen in einer „Auftragsmappe“.
- B7: „Glitzerkristalle“ und die folgenden geplanten Missionen rücken hinter Mission 8.

**Nach Vorlage der Pläne (2026-12-22):**
- B8: Texte und Umsetzung von Mission 7 und 8 dürfen öffentlich sein. Die Prüfung durch eine Fachstelle folgt im Anschluss, Rückmeldungen kommen auch über GitHub. Das ersetzt B4. Vor der Veröffentlichung steht weiterhin das interne Code-, Didaktik- und Schutz-Review, und die Elternseite nennt die ausstehende Prüfung.
- B9: Alle vier Missionen samt Vorarbeit werden umgesetzt.
- B10: „Sexuell“ steht in Mission 8 sachlich im Text.
- B11: Der Prolog wird vorab ergänzt: Auch wer lange nett ist, kann gefährlich sein.
- B12: Die erfundene Person im Testkonto von Mission 1 heißt Friedrich statt Mika, damit sich seltener ein Kind mit demselben Namen gemeint fühlt. Interne Kennungen (`mika`, `fotobox-mika`) bleiben, weil sie in Spielständen stehen.

## Nachtrag: Einstieg für Kinder, die zocken (2026-12-25)

Grundlage: [reviews/2026-12-25-zocken](reviews/2026-12-25-zocken/README.md), dort stehen alle Entscheidungen. Kurz: Mission 9 „Der Cheat“ kommt nach Mission 8 und ist direkt startbar, dazu Schnellstart und Spielwerkstatt. „Glitzerkristalle“ (B7) wird Mission 10.
