# Prüfbericht Technik, Spielbarkeit, Zusammenpassen: fünf Pläne ab Mission 5

Im Repo ist nichts geändert und nichts committet. Pfade gelten ab `openspec/changes/`.

**Kurzfassung:** Die Rätsel in M5 und M7 und die Beweispaare und Beträge in M6 stimmen nachgerechnet. Bei den M6-Schaltern hängt die Eindeutigkeit an einer Regel, die nirgends steht. Vor der Umsetzung sind sechs Punkte zu klären. Drei betreffen den Ausgang und das Neuladen heikler Missionen, einer die Veröffentlichung.

Kennzeichnung: **[G]** am Text oder Code geprüft, **[N]** per Skript nachgerechnet, **[V]** aus dem Plan gefolgert, nicht ausgeführt.

## Muss

**M1. Kein definierter Zustand, wenn die heikle Mission die letzte im Spiel ist** [G Text, V Folge]
- Ort: `prepare-social-missionen/design.md` D7 Schritt 4, `tasks.md` 5.2; betrifft M7 D3 und M8 D2.
- Problem: `leaveMission` „rückt zum Beat nach der Mission“. Nach M8, oder nach M7 ohne M8, gibt es keinen. `leaveMission` löscht zugleich die Missions-Flags. `storyFinished` braucht aber den letzten Beat mit erfülltem `until`. Wer M8 überspringt, kommt so nicht sauber zum Ende. Neuladen kann die Schlussszene wieder starten.
- Vorschlag:
  - Letzter Beat jeder Mission mit `until: ['mission.closed:<id>']`.
  - `leaveMission` setzt auf diesen Beat ohne `enter` und ruft dann `advance` auf.
  - „In heikler Mission“ heißt: Beat gehört zur Mission und `mission.closed` fehlt.
  - `serialize` behält dieses Flag.
  - Tests mit `mx` als mittlerer und als letzter Mission, dazu ein Stand am Ende von `mx`, nach dem eine Folgemission dazukommt.

**M2. „Szene beginnt nach dem Neuladen von vorn“ leistet der heutige Code nicht** [G]
- Ort: `prepare` D7 und `tasks.md` 5.2; `src/engine/persistence.ts`.
- Problem: D7 verlässt sich auf `enter`. `restoreState` ruft `enter` beim Laden nicht auf. Da `serialize` alle Missionsinhalte weglässt, startet die Szene ohne Nachrichten, Mail und App. Die nötige Ausnahme steht weder im Design noch in den Tasks.
- Vorschlag:
  - Eigener Task: `restoreState` führt für heikle Beats `enter` genau einmal aus, vor `advance`.
  - Im Design je Feld festlegen, was `serialize` schreibt: `counter`, `readUpTo`, `puzzle` samt Hinweisstufe, `tip`, `readMails`, `newApps`, `newHandbook`, Terminal.
  - „Neu“ am Handbuch auf allen Wegen gleich setzen, sonst unterscheiden sich die Export-Codes.

**M3. Präfixregel und M7-Kennungen widersprechen sich** [G]
- Ort: `prepare` D7 („jede Kennung beginnt mit `m7.`/`m7-`“) gegen `add-mission-7-gruppenchat/fachstelle.md`: Mail `reply-meldestelle` (Z. 434), Texte `nyx.m7.*`, `pixel.m7.*`, `room.m7.*`, `gruppe.*`, `sam.*`.
- Problem: Räumt `leaveMission` nach Präfix auf, bleibt die Mail `reply-meldestelle` nach dem Spielen liegen, nach dem Überspringen nicht. Der Export-Code verrät dann den Weg, was D7 ausschließen will. Dazu heißen laufende Nachrichten im Code `m${counter}`, also auch „m7“ und „m70“.
- Vorschlag: Mail in `m7-antwort` umbenennen. Regel nur auf Spielstand-Kennungen (Flags, Mails, Karten, Rätsel, Apps) beziehen und immer mit Trennzeichen prüfen. Nachrichten über ihre `textId` aus den Beat-Effekten erkennen, nicht über ihre ID. Test: Jede in einem heiklen Beat erzeugte Kennung ist abgedeckt.

**M4. Der Probelauf in M6 ist nicht spezifiziert, die Eindeutigkeit hängt an einer ungeschriebenen Regel** [N]
- Ort: `add-mission-6-preis-von-gratis/design.md` D7, D15, D18; `specs/app-pruefstand/spec.md` Z. 31–49.
- Problem: Der Lauf „rechnet den Mitschnitt neu“, aber es fehlt, welche Zeile an welchen Schaltern hängt.
  - Laut D18 erklären die Nacht-Mitteilungen (Zeilen 7, 17) jedes „Bildschirm an“ (8, 18). Hängt „Bildschirm an“ daher an „Mitteilungen: immer“, gibt es **zwei** Lösungen: „Nutzung für Werbung teilen“ darf an oder aus sein.
  - Eindeutig wird es nur, wenn „teilen an“ unabhängig davon verletzt. Dann meldet die App nachts „Bildschirm an“, obwohl nichts mehr geweckt hat. Kinder können das zu Recht anzweifeln.
  - D18 zählt fünf Zielgruppen, D15 und die Spec sagen „4 von 6 Zielen“.
- Vorschlag: Tabelle Zeile → Bedingung in D7. „Nutzung teilen“ ausdrücklich unter „Was niemand braucht, ist aus“ führen; damit ergibt mein Modell genau 1 Lösung. Alternativ eine Zeile „Bildschirm an“ um 18 Uhr nach der Erinnerung ergänzen. Die sechs Ziele einzeln aufzählen.

**M5. Direkteinstieg M5 und dann M6: Apps fehlen** [G Startprofil, V Folge]
- Ort: M5 `design.md` Z. 356; M6 `design.md`, `tasks.md` 4.7.
- Problem: Das M5-Startprofil enthält weder Dateien-App noch Pinnwand, und M5 schaltet sie nicht frei. M6 lässt den Mitschnitt in Terminal **und** Dateien lesen und sammelt Karten. Die M6-Beats nennen kein Freischalten. Wer bei M5 einsteigt und weiterspielt, hat beides nicht.
- Vorschlag: Erster M6-Beat schaltet `chat`, `dateien`, `pinnwand`, `terminal` und die nötigen Befehle selbst frei (Vorbild `m4-post` in `src/content/de/story.ts`). Test für jede Kette „Direktstart Mn, dann Mn+1“, auch M6 nach M7 und M7 nach M8.

**M6. Kindertexte zu M7 und M8 werden mit den Plänen öffentlich** [G]
- Ort: `prepare` D9 (Z. 170–172); `add-mission-7-gruppenchat/fachstelle.md`, `add-mission-8-nur-unter-uns/fachstelle.md`; `docs/ENTSCHEIDUNGEN.md`.
- Problem: D9 hält M7/M8 bis zur Freigabe vom Hauptzweig fern, weil das Repo öffentlich lesbar ist. `gh repo view` bestätigt: PUBLIC. Die `fachstelle.md` enthalten aber sämtliche ungeprüften Kindertexte. Der Zweig `plan/social-missionen` liegt laut lokalem Git-Stand noch nicht auf `origin`. Jeder Push macht sie öffentlich, auch ohne Merge.
- Vorschlag: **Vor dem ersten Push den Menschen entscheiden lassen:** beide Changes lokal oder in einem privaten Repo halten, oder die öffentliche Lesbarkeit der Entwürfe bewusst erlauben und D9 anpassen.

## Soll

**S1. Hilfe-Panel überschreitet mit M8 das Wortlimit** [N]
`prepare` `specs/personal-help/spec.md` Z. 21 verlangt höchstens 150 Wörter. Ich zähle 127 ohne und 151 mit M8-Eintrag (155 mit „Neu mit dieser Mission:“). M8 `tasks.md` 4.4 verschiebt das nur („sonst die Grenze klären“). Vorschlag: jetzt kürzen, oder M8 bekommt ein MODIFIED mit 160 Wörtern.

**S2. Mehrere Deltas müssen MODIFIED statt ADDED sein** [G]
- `hint-system`: „Proaktive Hilfe“ und „Einmaliger Stilwechsel-Vorschlag“ gelten für jedes Rätsel. Sie widersprechen „Keine Leistungsmessung in heiklen Missionen“.
- `fake-desktop` „Aufbau der Taskleiste“ und `task-display` „Platz in der Taskleiste“: zwei neue Knöpfe ändern Aufbau und Kürzungsreihenfolge.
- `clue-board` „Notizen nach Missionen gruppiert“ nennt fest Prolog bis Mission 4.
- `save-system` „Weiterspielen“ gegen neutralen Einstieg und „Szene von vorn“ prüfen.
- Für „Prüfstand“ und „Übungsraum“ fehlt ein `fake-desktop`-Delta, nur M5 hat eines.
`openspec validate --strict` meldet alle fünf als gültig, findet solche Widersprüche aber nicht.

**S3. Reihenfolge der Freigabe ist offen** [V]
Kommt M8 vor M7 oder M9 vor beiden ins Spiel, liegen später eingefügte Beats vor dem Stand laufender Spiele und werden dort nie angeboten. Vorschlag in D9: M7 immer vor M8, keine spätere Mission davor. Sonst die Auftragsmappe aus der Missionsliste statt aus der Beat-Position ableiten.

**S4. Startprofile M7 und M8** [G]
M7 `tasks.md` 5.3 nennt eines ohne Inhalt, M8 gar keines. Der Chat muss hinein, denn `leaveMission` entfernt in der Mission freigeschaltete Apps. Auch fehlt, wie Direkteinsteiger:innen in M5–M8 die NEON-Mitglieder prüfen (Teamseite, in M4 vorhanden). Vorschlag: je Mission eine Zeile Startprofil plus `unlockPage neon-team`.

**S5. Geschlechtsneutralität verletzt** [G]
- M8 `specs/missions/nur-unter-uns/spec.md` Z. 6: Nyx, „dass sie eine Spielfigur ist“.
- M6 `specs/missions/preis-von-gratis/spec.md` Z. 81–82: Raptor, zweimal „er“.
Vorschlag: „dass Nyx eine Spielfigur ist“, „dass Raptor Planino gern nutzt“.

**S6. Texte fehlen in M5 und M6, das Budget ist dort nur Schätzung** [G]
- M5: UI-Texte von Nachbau (113 Wörter) und Umbau (70) stehen nur als Zahl da. Es fehlen Aufgabentexte, user/root für die meisten Texte und die Startreihenfolge des Kastens.
- M6: Prüfstand-Texte (154 Wörter), Aufgabentexte, Steckbriefe, Aushang und Rückmeldungen fehlen. Reserve nur 38 Wörter bei 862 von 900.
- Vorschlag: je ein Task „Texte in drei Stilen“ vor dem UI-Task, mit Budgettest als Prüfung.

**S7. Satz- und Zeichengrenzen** [N]
- M7, user-Stil mit 3 statt 2 Sätzen: `nyx.m7.start`, `nyx.m7.regel`, `nyx.m7.fehlalarm`, `pixel.m7.tante`.
- M8: `handbuch.fake-kontakte.short` hat 6 statt 5 Sätze.
- Aufgabentexte, root höchstens 50 Zeichen: `prepare` D6 „In deiner Auftragsmappe liegt …“ hat 68, eine root-Fassung fehlt. M8 „Lies die neue Mail und entscheide, ob du mithilfst.“ hat 51.
Die Satztests gibt es für M2–M4. Für M5–M8 als Task aufnehmen.

**S8. M5: Zähler „jede vierte Berechnung“** [G]
`m5.versuche` (`design.md` Z. 341) gilt für Nachbau und Umbau gemeinsam, `specs/hint-system/spec.md` Z. 13 sagt „im selben Rätsel“. Vorschlag: bei jedem Rätselstart auf 0 setzen, mit Test.

**S9. M5: Probieren schlägt Denken im user-Stil** [N Zahlen, V Wirkung]
Der Nachbau hat dort nur 16 Einstellungen und meldet richtige Plätze. Der Umbau hat 5 Lösungen unter 16. Beides geht ohne Verständnis. Vorschlag: vor dem Berechnen eine kurze Vorhersage („Welcher Beitrag rutscht nach oben?“), ohne Strafe.

**S10. M6 ist gleichförmig** [V]
Etwa sieben Aufgaben folgen „zuordnen, dann prüfen“ in rund 30 Minuten. Vorschlag: Herkunft mit dem Irrtum zusammenlegen oder den Prüfbogen auf zwei Fragen kürzen. Außerdem festlegen, welche der 26 Mitschnittzeilen sammelbar sind, sonst quillt die Pinnwand über.

**S11. Kaum Terminal ab M5** [G]
M5, M7 und M8 brauchen es nicht, nur M6 nutzt `grep`. Für 16-Jährige fehlt die Hacker-Seite aus M2–M4. Vorschlag: in M5 eine freiwillige root-Aufgabe, das Protokoll per `cat` und `grep` auszuwerten. M7 und M8 bewusst ruhig lassen.

## Kann

- **Alt+Q:** Auf dem Mac erzeugt Option+Q ein „œ“. `event.code === 'KeyQ'` prüfen, auch in Eingabefeldern und offenen Dialogen testen.
- **Vorwarnung:** Beim Direkteinstieg erst nach „Spielen“ den alten Stand ersetzen, sonst ist er nach „Überspringen“ weg. [V]
- **Test-Mission `mx`:** passt nicht zu `MissionId` und `^(m\d+)-`. Eine Nummer wie `m99` ist einfacher.
- **Taskleiste:** Sie zeigt beim wartenden Auftrag schon „Mission 7: Der Gruppenchat“. Neutral halten.
- **Handbuch M8:** `erpressung` und `zuhause` haben kein Feld in `HandbookEntry`.
- **Kennungsstil:** `m5.nachbau.look` und `m6-mitteilungen` vereinheitlichen.
- **„Vier Fragen“:** M5 verweist auf M6, M6 lässt offen, wer den Eintrag einführt.
- **Voraussetzung:** `add-themen-einfuehrungen-und-erklaervideos` hat noch 13 offene Tasks.

## Nachgerechnet

| Behauptung | Ergebnis |
|---|---|
| M5 Punkte und Reihenfolge Swyp | stimmt |
| M5 Nachbau: 1 Lösung von 16/64/256 | stimmt (3/1/0/2) |
| M5: 248 von 256 mit Gleichstand; 17 weitere ohne Regel „neuer zuerst“ | stimmt (vier Plätze) |
| M5 Umbau: 5/5/3 Lösungen, Startzustände lösen nie | stimmt |
| M5 Runden: 4, 3, 2 Themen; alle Umbau-Lösungen mindestens 4 | stimmt |
| M6: je Profilregel genau 1 Zeilenpaar, Beträge 1 Lösung, `grep`-Treffer | stimmt |
| M6 Schalter: 1 von 144 | nur mit Zusatzregel, siehe M4 |
| M7: 4 von 15 Regeln; jede, die Robin findet, meldet auch die Party | stimmt |
| M7 836/283/106 Wörter, M8 643/54/114 | stimmt |
| M6 Mail 95, Tipps 23, Wahl 24, Folge 26, Handbuch 29 | stimmt |
| M6 Chat 260 | ich zähle 265 |
| M5 Handbuch 59 | ich zähle 60 |
| M5 Mail 102 | ich zähle 93; vermutlich ohne Betreff oder Knopf |

**Code-Aussagen, in Stichproben bestätigt:** Rang-Effekt und Overlay `mission-<n>-end`, `SAVE_VERSION` 11, `emit` speichert jedes Ereignis, unbekannte Apps fallen beim Laden still weg, höchstens 20 Ausgabezeilen, eine Pipe nur auf `grep`, Hinweisregeln. Ein v11-Stand am Ende von M4 rückt nach dem Code von selbst nach M5; das ist gelesen, nicht ausgeführt.

## Nicht geprüft

- Tests, Build und Browser liefen nicht; Tastatur und Screenreader nur am Plan beurteilt.
- M5 Kasten (24/720) und Bremsen (15/15/9), M6 Prüfbogen (360) und Umfrage sowie die M6-Angaben „ohne Ziel“ habe ich nicht nachgerechnet.
- M5 Chat (171) und M6 Dateien/Prüfstand sind nicht vollständig nachgezählt, weil Texte fehlen.
- Telefonnummern, Hilfsangebote, Rechtslage und fachliche Eignung der heiklen Texte sind ungeprüft.
- Zeitangaben und Spielspaß sind Einschätzung, kein Playtest.

Skripte: `(Scratchpad) review-tech/m5.mjs`, `(Scratchpad) review-tech/m6.mjs`, `(Scratchpad) review-tech/m7.mjs`, `(Scratchpad) review-tech/words.py`
