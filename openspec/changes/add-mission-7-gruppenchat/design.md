# Design

## Context

Grundlagen sind `docs/ENTSCHEIDUNGEN.md` (B1–B7, E5, E6, E8) und die Berichte in `docs/reviews/2026-12-22-ausbau/`: `didaktik.md` (MUSS 16–24, 38–59), `fakten.md` (Abschnitt 4 und 5), `gamedesign.md` (Abschnitt 4) und `technik.md`.

Am Code geprüft und für diesen Plan wichtig:
- `emit` in `src/engine/reducer.ts` schreibt **jedes** Ereignis als Flag in den Spielstand, `choose` jede Chat-Wahl in `chosen`. Beides landet sonst im Export-Code.
- `prepare-social-missionen` löst das über die Schnittstelle für heikle Missionen: Der dauerhafte Stand bleibt am Tor eingefroren (T), gespielt wird in einer Kopie im Tab (R), und jeder Weg endet in demselben Stand (E).
- `HandbookEntry` hat nur Kernsatz, Kurzfassung, Vertiefung und „Im echten Leben“. Zusätzliche Abschnitte gibt es nicht.
- `Desktop.tsx` zeigt bei einer unbekannten App still ein leeres Fenster.

Verbindlich sind außerdem die Festlegungen nach der Gegenprüfung (`pruefung-festlegungen.md` im selben Ordner).

**Alle Kindertexte stehen in `fachstelle.md`.** Diese Datei ist die Quelle für die Umsetzung, das Design wiederholt keine Texte.

## Goals / Non-Goals

**Goals:** eine tragfähige Mission in 30 Minuten; Hilfe holen als Kern; echte Informatik ohne Punktejagd auf Robin; ein prüfbarer Text für die Fachstelle; eine App, die Mission 8 mitbenutzt.

**Non-Goals:** kein freies Schreiben, kein simulierter Live-Chat, keine Suche nach Schuldigen, keine root-Challenge (SOLL 1), kein Zugang zu fremden Geräten, kein neuer Terminal-Befehl, kein Rang.

## Decisions

### D1 Rahmen und Figuren

Frau Petrovic ist Schulsozialarbeiterin, erwachsen und für den Fall zuständig. Ihre Meldestelle ist eine Testfassung, die Gruppen hat eine Theater-AG erfunden. NEON liest also nie echte Chats (MUSS 16), und die Erlaubnis ist eindeutig. Sie schreibt nur per Mail wie Frau Demir und Herr Okafor, nicht im Chat.

Eine Schulsozialarbeiterin statt Herrn Okafor oder Frau Demir, weil Kinder so eine Rolle kennenlernen, die es an vielen Schulen gibt und die helfen kann. Kosten: ein Satz Vorstellung.

- **Robin** (betroffen), **Sam** (schaut zu), **Jule, Mats, Ole** (machen mit). Keine Angaben zu Alter, Geschlecht oder Herkunft, kein Grund, warum es Robin trifft.
- **Nyx** leitet weiter und ordnet knapp ein. **Pixel** erzählt in drei Sätzen, dass eine Tante geholfen hat.

### D2 Was die Vorarbeit liefert

Maßgeblich ist der Abschnitt „Schnittstelle für heikle Missionen“ im Design von `prepare-social-missionen`. Mission 7 liefert:

| Feld in `sensitive` | Inhalt |
|---|---|
| `topic` | „Mobbing in einer Gruppe“ |
| `note` | „Wenn du magst, spiel zusammen mit einer erwachsenen Person, der du vertraust.“ |
| `essentials` | `essentials.m7`, 144 Wörter, eigener Text |
| `card` | `schutzkarte.m7`, 58 Wörter |
| `folder` | „Hilfe holen ist kein Petzen.“ |
| `handbook` | `mobbing-gruppen` |

Dazu kommen `MISSION_ENDS.m7` aus `end.m7.*` und die Beats aus D3. Das Panel „Hilfe für dich“ braucht nichts von Mission 7.

**Startprofil:** Rang Neon, Apps Mail, Handbuch und Passwort-Manager, Handbuch-Einträge „kodex“ und „fake-kontakte“, Flags `start.direct` und `pwmanager.setup`, nie `start.direct:m7`. Kein Terminal, keine Lösungen früherer Missionen.

### D3 Beats

| # | Beat | Min. | Tätigkeit | Ende (`until`) |
|---|---|---|---|---|
| 0 | `m7-tor` | – | Auftrag liegt in der Mappe, Vorwarnung | `gate.play:m7` |
| 1 | `m7-auftrag` | 3 | Mail lesen, annehmen, Übungsraum öffnen | `m7.raum.offen` |
| 2 | `m7-wortfilter` | 2 | Filter laufen lassen | `m7.filter.done` |
| 3 | `m7-hinschauen` | 6 | drei Gruppen einordnen | `m7.gruppen.done` |
| 4 | `m7-regel` | 4 | Merkmale wählen, testen, Fehlalarm nachlesen | `m7.regel.done` |
| 5 | `m7-beistehen` | 6 | Sam beraten, Beweise und Ausnahme lesen | `m7.beistehen.done` |
| 6 | `m7-leck` | 5 | Testmeldung, Zeile finden, abschalten, nachtesten | `m7.leck.done` |
| 7 | `m7-begruessung` | 2 | Begrüßungstext zusammenstellen | `m7.text.done` |
| 8 | `m7-antwort` | 2 | Mail von Frau Petrovic lesen | `mail.action:m7-antwort` |
| – | `m7-ende` | – | Abschlussfenster | `mission.closed:m7` |

Summe 30 Minuten, geschätzt. Ruhige Pausenpunkte liegen nach Beat 4 und 6. Jede `done`-Meldung kommt vom Knopf „Weiter“, den der Übungsraum erst zeigt, wenn der Schritt fertig ist. So liest man die letzte Erklärung in Ruhe.

`m7-auftrag` schaltet in `enter` Chat, Browser und die Teamseite `neon-team` frei, damit auch Direkteinsteigende Nyx und Pixel prüfen können. Den Übungsraum schaltet der Knopf der Mail über `on` frei. `m7-ende` enthält nur den Effekt `missionEnd`. Das Ende ist dadurch auch sauber, wenn keine Mission folgt.

### D4 Mustererkennung

| Gruppe | Schimpfwort | viele schreiben über eine Person | nur in eine Richtung | immer wieder | tatsächlich |
|---|---|---|---|---|---|
| Kicken am Samstag | ja | nein | nein | ja | Spaß |
| Referat Bio | ja | nein | nein | nein | Streit |
| Klasse 7b | nein | ja | ja | ja | Mobbing |
| Psst, Ela! | nein | ja | ja | ja | Überraschungsparty |

Eine Regel meldet eine Gruppe, wenn alle gewählten Merkmale zutreffen. Durchgerechnet: Von 15 möglichen Regeln passen sechs, nämlich jede ohne „Schimpfwort“, die „viele schreiben über eine Person“ oder „nur in eine Richtung“ enthält. „Immer wieder“ allein meldet auch „Kicken am Samstag“, und jede Regel mit „Schimpfwort“ übersieht Robins Gruppe. **Jede** Regel, die Robins Gruppe findet, meldet auch die Überraschungsparty. Das ist Absicht: Programme suchen, Menschen verstehen.

Über den Merkmalen steht, wie die Regel arbeitet: „Die Regel meldet nur Gruppen, auf die alles Angekreuzte passt.“ Meldet sie zu viel, nennt die Rückmeldung die Gruppe beim Namen.

Das Merkmal „viele schreiben über eine Person“ beschreibt nur diese Gruppen und ist keine Definition. Mobben kann auch eine einzelne Person, das steht direkt bei der Erklärung zu Klasse 7b.

Das Rätsel ist leicht. Ein kniffligeres würde den Blick von Robin auf das Optimieren lenken. Es gibt keinen Zähler „gefundene Fälle“ und keinen Effekt.

### D5 Einordnen ohne Prüfung

Zu jeder Gruppe wählt das Kind „Spaß“, „Streit“ oder „Mobbing“. Jede Antwort bekommt eine Erklärung, ohne ✖, Fehlerfarbe oder „falsch“. Danach bleiben die anderen Antworten wählbar. Der Schritt ist fertig, wenn zu allen drei Gruppen die passende Erklärung gelesen ist. Solange nach der ersten Antwort noch etwas fehlt, steht sichtbar da, was („Noch offen: …“). Ein fehlendes „Weiter“ bleibt so nie unerklärt. Dasselbe gilt für die beiden wichtigen Wege im Schritt mit Sam.

Für alle Texte gilt dieselbe Definition: immer wieder gegen dieselbe Person, die allein schwer herauskommt, durch eine Gruppe **oder** eine einzelne Person. Mitlachen und Sichwehren schließen niemanden aus. Der Verlauf „Klasse 7b“ geht über vier Wochen, weil Mobbing kein einzelner schlechter Tag ist.

### D6 Sam beraten

Sieben Möglichkeiten, in fester Reihenfolge, ohne Bewertungssymbole. Fertig ist der Schritt, wenn „Robin privat schreiben“ und „Einer erwachsenen Person zeigen“ angesehen sind. Alles andere ist freiwillig, auch „Abwarten“ und „Jule bloßstellen“, die ohne Beschämung erklärt werden (MUSS 21, 22). Die erste erwachsene Person, eine Lehrkraft, hilft sofort. Dass jemand nicht zuhört, steht als entlastender Satz daneben. Gezeigt wird es nur in Mission 8, sonst entstünde das Muster „Der erste Versuch klappt nie“. Danach erscheint **ein** Kasten mit „Beweise sichern“ und der Ausnahme für intime Bilder. Beide Texte liegen in einem gemeinsamen Baustein und lassen sich nicht einzeln einbauen (D10).

Der Fall enthält bewusst kein Bild, auch keinen Platzhalter. Was bei peinlichen Fotos ohne Nacktheit gilt, steht als Satz im selben Kasten.

### D7 Die Lücke

Vier Schalter: Frau Petrovic benachrichtigen, Eingang bestätigen, Gruppe informieren, Vertretung benachrichtigen. Alle sind anfangs an. Fertig ist der Schritt, wenn die verräterische Zeile markiert war und eine zweite Testmeldung mit nur „Gruppe informieren“ aus gelaufen ist. Andere Schalterstellungen zeigen, was dann fehlt. Das Protokoll nennt zu jedem eingeschalteten Schalter genau eine Zeile, auch für die Vertretung. Danach sagt der Übungsraum ehrlich, dass andere trotzdem etwas ahnen können.

Der Effekt „LÜCKE GESCHLOSSEN“ gilt der Technik, nicht dem Fall. Er ist abschaltbar und hat höchstens drei Pulse. Am Formular steht dauerhaft, dass nichts wirklich gemeldet wird (SOLL 14).

### D8 Ende ohne Ankreuzbericht

Der Begrüßungstext hat drei Zeilen: zwei mit Auswahl, eine feste („Hilft dir hier jemand nicht weiter? Sag es der nächsten Person.“). „Niemand erfährt je davon“ klingt verlockend und wird mit dem ehrlichen Grund erklärt (MUSS 55). Danach zeigt Frau Petrovics Mail eine verlässliche Erwachsene: Sie spricht zuerst mit Robin, Robin entscheidet mit, auch über das Gespräch mit den Eltern, Mats entschuldigt sich, niemand muss verzeihen, und nach einigen Wochen ist es besser, aber nicht gut (MUSS 18, 24, SOLL 8). Der Abschluss spricht Betroffene, Beteiligte und Zuschauende gleichwertig mit „Wenn …“ an, ohne zu fragen, wer das Kind ist (MUSS 23). Wer mitgemacht hat, liest klar „Das war nicht okay“ und einen Weg heraus, aber kein Urteil über die Person.

### D9 Übungsraum und Zustand

- `AppId` `uebungsraum`, sichtbarer Name „Übungsraum“, Symbol neutral (Tafel), läuft auf dem eigenen Notebook. Freigeschaltet in `m7-auftrag`.
- Inhalte je Mission als Daten mit festen IDs, nicht als Chat-Nachrichten in `state.messages`. Figuren im Verlauf haben Initialen und eine gemeinsame neutrale Farbe, die Farbtests der NEON-Figuren bleiben unberührt.
- Der Zustand eines Schritts liegt in den vorhandenen Feldern `marks` und `dials` des laufenden Stands R: geklärte Gruppen, gewählte Merkmale, angesehene Möglichkeiten, Schalter, gewählte Sätze. So übersteht er das Schließen des Fensters und das Neuladen im selben Tab, und es braucht **kein eigenes Feld**.
- R steht nur im sessionStorage. Endstand, Export-Code und localStorage enthalten nichts davon.
- Trotzdem gibt es keine Chat-Wahlen und kein Ereignis je Klick, nur ein `done` je Schritt.
- Schließt das Kind den Tab, beginnt die Mission wieder am Tor. Bei 30 Minuten ist das ein echter Preis, der Pausentext sagt es vorher.

### D10 Bilderregel technisch absichern

`SafetyEvidence` ist der einzige Baustein im Spiel, der zum Sichern von Texten rät. Er enthält immer Rat und Ausnahme.

Die Regel gibt es in genau zwei Fassungen als gemeinsame Konstanten:

| Fassung | Wo |
|---|---|
| lang | Mission 7 und 8, Handbuch „Mobbing in Gruppen“, „Wenn jemand dein Vertrauen ausnutzt“ und „Fake-Kontakte“, Lexikon „Cybermobbing“ und „Cybergrooming“ |
| kurz | „Nur das Wichtigste lesen“ in Mission 7 und 8 |

Beide nennen: kein Screenshot, nicht speichern, nicht herumzeigen, niemandem schicken, auch nicht als Beweis, erwachsene Person holen, zusammen die Polizei fragen. Die lange Fassung trennt außerdem zwischen „eins von dir geschickt“ (nicht schuld) und „von jemand anderem weitergeschickt“ (aufhören, Hilfe holen).

Ein Inhaltstest vergleicht den Wortlaut an allen Stellen und sucht „Screenshot“ und „sichern“ ohne Ausnahme im selben Eintrag. Ebenso prüft er, dass neben jeder 116 111 die Zeiten und ein Angebot rund um die Uhr stehen.

### D11 Hinweise

`m7-regel` und `m7-leck` haben drei Stufen, abrufbar über den Hilfe-Knopf. Hinschauen und Sam haben je einen eigenen festen Satz, weil dort etwas Bestimmtes gelesen sein muss (`m7-gruppen`, `m7-sam`). Die übrigen Schritte zeigen „Hier gibt es nichts zu erraten“. Angebote von selbst gibt es nicht, das regelt die Vorarbeit.

### D12 Freigabe

Die Mission erscheint nach dem internen Code-, Didaktik- und Schutz-Review. Die Fachstelle prüft im Anschluss, Hinweise kommen auch über GitHub (B8). Bis dahin sagt die Elternseite, dass die Prüfung noch aussteht.

Die Reihenfolge ist fest: 5, 6, 7, 8. Mission 8 erscheint nie vor Mission 7, die gemeinsame App entsteht deshalb hier.

### D13 Lesebudget

Pflichttext im Stil admin: **949 Wörter** (user 949, root 990), gezählt nach der Regel aus `src/test/budget.ts`. Dazu kommen 323 Wörter, die nur nach einem Klick auf eine andere Möglichkeit erscheinen, und 255 Wörter Vorwarnung, Schutzkarte und Lesetext mit eigenen Grenzen. Der Test prüft getrennt: Pflicht höchstens 950 in admin, nur nach Klick höchstens 330. Allgemeine Knöpfe der Vorarbeit wie „Weiter“ und der Export-Hinweis zählen dort.

Die Grenze lag zuerst bei 900. Sie steigt auf 950, weil das Schutz- und Didaktik-Review Sätze ergänzt hat, die Vorrang haben: der Grund zur Bilderregel, der Weg für Kinder, die ein Bild weitergeschickt haben, der erste Satz zum Anvertrauen und die sichtbaren Hinweise auf Offenes. Rund 30 Wörter wurden dafür an anderer Stelle gestrichen. Wiederholte Namen von Gruppen und Knöpfen in „Noch offen“ und „Schau dir auch … an“ zählen nicht mit.

Das Budget ist damit ausgeschöpft. Will die Fachstelle etwas ergänzen, wird bei Wortfilter, Regel oder Meldestelle gekürzt, nie bei Schutztexten.

Nachrichten von Nyx und Pixel haben höchstens 3 Sätze, in user höchstens 2. Kurzfassungen im Handbuch haben höchstens 5 Sätze, Aufgaben höchstens 70 Zeichen, in root 50.

### D14 Barrierefreiheit

Verläufe sind Listen, jede Zeile nennt die Person. Merkmale sind Kontrollkästchen, Schalter haben Namen und Zustand, Antworten sind Knöpfe. Ergebnisse gehen als ein Satz in eine höfliche Live-Region **und** stehen sichtbar neben der Aktion (Lehre aus S1 und S2). Emojis haben Textnamen. Nichts hängt nur an Farbe.

## Risks / Trade-offs

- [Die Szene mit der Lücke könnte Angst vor dem Melden machen] → Sie wird vor dem Start gefunden und behoben. Prüffrage 5 an die Fachstelle.
- [Betroffene lesen „nur Streit“ über ihren eigenen Fall] → Definition nach D5, Erklärungen beschreiben die Übungsgruppe, und der Spaß-Text nennt das Mitlachen.
- [Der Verlauf dient als Vorlage] → fünf kurze Stellen, ohne Schimpfwort und Merkmal der Person.
- [Der Testrahmen wirkt kalt] → leichtes Rätsel, Pixels Zeilen, Robins Antwort, kein Jubel.
- [Die Fachstelle antwortet spät oder rät ab] → Die Mission ist schon veröffentlicht (B8). Rückmeldungen fließen in die Überarbeitung ein, über Weiteres entscheidet die projektverantwortliche Person.
- [Offizielle Quellen sind bei intimen Bildern uneinheitlich] → vorsichtigste gemeinsame Fassung und Prüffrage 6.
- [Hilfsangebote ändern sich] → Prüfdatum und Kontrolle vor jeder Veröffentlichung.

## Migration Plan

Keine Migration und keine neue Version. Wer am Ende von Mission 6 steht, findet nach der Veröffentlichung den Auftrag in der Mappe. Dauerhafte Stände liegen nie mitten in Mission 7.

## Open Questions

Keine, die die Umsetzung aufhalten. Wahl der Fachstelle und Umfang der Prüfung entscheidet die projektverantwortliche Person.

## Abweichungen bei der Umsetzung (2026-12-22)

- **Reaktionen einen Beat später:** `pixel.m7.filter`, `pixel.m7.tante` und `nyx.m7.leck.ok` kommen als Chat-Nachricht zu Beginn des nächsten Beats, also nach „Weiter“. Der Übungsraum selbst meldet nur ein Ereignis je Schritt.
- **Begrüßungstext:** „Text übernehmen“ beendet den Schritt selbst. Der fertige Text bleibt im Übungsraum stehen, solange die Mail von Frau Petrovic offen ist.
- **Regel:** Die drei Gruppen lassen sich im selben Schritt noch einmal aufklappen. Sonst müsste man sie auswendig wissen.
- **Hilfe-Knopf:** Schritte ohne Rätsel tragen die Kennung `m7-frei`, damit „Hilfe“ den festen Satz `hint.m7.frei` zeigt. Den Knopf zum Chat zeigt das Panel nur, wenn es den Chat schon gibt.
- **Protokoll:** Jede Meldung nach der ersten heißt „Testmeldung 2“, damit nichts hochzählt.
- **Eigene Beschriftungen:** Überschriften der Schritte, Namen von Listen und Knopfzustände, der Betreff „Wie es weitergeht“ und die Zustände „Auftrag angenommen“ und „Auftrag abgeschlossen“ stehen nicht in `fachstelle.md`. Sie zählen nicht im Lesebudget.
- **Bausteine:** Der Rückblick `end.m7.lagen` ist in drei Schlüssel geteilt, je Absatz einer. Der Wortlaut ist gleich.
- **Lösungsmarker:** Heikle Missionen haben keine, weil nichts aus ihnen im Spielstand landet.
- **Elternseite:** Eigener Abschnitt „Mission 7 und 8“ mit dem Stand der Prüfung.
- **Links:** klicksafe ist als Seite für Erwachsene gekennzeichnet, weil sich die Artikel vor allem an Eltern richten.

## Nach den Reviews (2026-12-22)

- **Anleitung und Kernsatz im Übungsraum:** `nyx.m7.regel` und `nyx.m7.fehlalarm` sind keine Chat-Nachrichten mehr, sondern `room.m7.regel.info` über den Merkmalen und `room.m7.fehlalarm` unter dem Party-Verlauf. So steht beides dort, wo das Kind gerade arbeitet. Die Anleitung ist der einzige Raumtext, der sich je Stil unterscheidet. Sie ist kein Schutztext.
- **Aufgabe im Raum:** Unter jeder Überschrift steht die Aufgabe des Beats. Nach „Auftrag annehmen“ heißt sie „Öffne den Übungsraum.“
- **Rückmeldung:** `Answer` ist immer eingehängt, damit schon das erste Ergebnis ins Bild kommt. Gleiche Ansagen werden kurz geleert und neu gesetzt, sonst bleiben sie stumm.
- **Protokoll:** Die Zeilen sind gepunktet unterstrichen wie andere Fundstellen im Spiel, die Frage sagt „Klick sie an.“
- **Robins Ausgrenzung:** Statt eines umbenannten Gruppennamens macht Jule eine neue Gruppe auf, in der Robin fehlt. Das ist weniger Vorlage.
- **Lexikon:** „Cybermobbing“ und „Cybergrooming“ stehen in einem eigenen Block „Sicher im Netz“.
- **Bilderregel mit Grund:** „Das kann verboten sein, auch wenn du nur helfen willst.“ steht in der langen Fassung direkt nach dem Verbot. Die Entlastung ist der nächste Absatz.
