# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung. Gruppe 1 legt die Verträge fest und kommt zuerst. Danach laufen die Gruppen 2 (`src/content/de`), 3 (`src/logic`), 4 (`src/engine`) und 5 (`src/ui`) parallel; jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit. Gruppe 6 prüft nur die Integration.

Voraussetzungen: Alle Fragen F1–F6 sind entschieden (design.md, „Entschiedene Fragen“). O7/O8 ist gemergt; der Lexikon-Change wird vor diesem umgesetzt (design.md D9).

## 1. Verträge (eine Person, vor allen anderen)

- [x] 1.1 In `src/engine/types.ts` die Typen `MissionId`, `MissionDef` (ohne `rankAfter`), `StartProfile` und `RankInfo` sowie die Aktion `startMission { mission, settings, name, now }` anlegen, noch ohne Verhalten (design.md D5–D7); Prüfung: `npm run build` (tsc) läuft ohne Fehler, alle bestehenden Tests grün
- [x] 1.2 Signaturen der reinen Funktionen `buildStartState`, `findSolutionLeaks`, `selectableMissions` und `rankOverview` als Stubs in `src/logic` festlegen, die `not implemented` werfen; Prüfung: Kompilier-Test mit je einem Beispielaufruf, Build grün

## 2. Inhalte (`src/content/de`)

- [x] 2.1 `missions.ts` mit den Einträgen Prolog und Mission 1 anlegen (Titel, spoilerfreier Satz, `firstBeat`, Startprofil Mission 1 nach D6). Die Lösungsmarker werden aus `world.ts` abgeleitet: Prüfcodes von Nyx und Fake-Kontakt, Passwort, `Krümel`, `2014`; Prüfung: Test in `world.test.ts`, dass die Marker nicht leer sind, mit `world.ts` übereinstimmen und jeder `firstBeat` in `BEATS` existiert
- [x] 2.2 Texte für Missionsauswahl (Titel, Hinweis zur Reihenfolge, Bestätigung mit Export-Hinweis), Direkteinstieg (Fiktionshinweis „NEON, Nyx und alle Figuren in diesem Spiel sind erfunden.“, Grundsatz zum Vertrauen mit Prüfweg über die Teamseite ohne Code, „Im echten Leben“-Satz, Knopf „Ich nehme den Kodex an“, Satz zum Startrang) und Ansagen („Neue App: {name}“, „Neue Apps: {names}“) in `ui.ts`/`texts.ts`; Prüfung: Text-Test, dass alle Schlüssel existieren, gendergerecht mit Doppelpunkt formuliert sind der Einstieg höchstens 180 Wörter hat und keinen Lösungsmarker (Prüfcode) enthält
- [x] 2.3 Kodex-Punkte als eine Quelle bereitstellen, die Handbuch-Eintrag „Kodex“ und Direkteinstieg gemeinsam nutzen; den Satz zu Mikas Passwort im Eintrag „OSINT“ neutral formulieren (F5); Prüfung: Test, dass der Kodex genau 5 Punkte hat und mit „Wir hacken nur mit Erlaubnis.“ beginnt, und dass kein Handbuch-Eintrag in irgendeinem Stil einen Lösungsmarker aus 2.1 enthält
- [x] 2.4 `ranks.ts` mit `RANK_INFO` anlegen: statischer Meilenstein je Rang (Signal Kodex, Spark nach Mission 1, Glow nach Mission 2, Flare/Neon „später in der Geschichte“), Freischaltungen (aus `RANK_UNLOCKS` verschoben), `next` für „Mission 2 kommt bald“; Texte für die Rangübersicht (Überschrift, „Dein Rang“, „später in der Geschichte“, Satz „Ränge kommen mit der Geschichte, lass dir Zeit.“); Prüfung: Test, dass alle fünf Ränge Einträge haben, kein Rangtext „nur noch“, „%“ oder „Countdown“ enthält und das Abschluss-Overlay `rank-1` von Mission 1 unverändert dieselben Freischaltungen und den `next`-Satz zeigt

## 3. Logik (`src/logic`)

- [x] 3.1 `missionStart.ts`: `buildStartState(profile, settings, name)` legt das Profil über den Anfangszustand, mit leeren `newApps`/`newHandbook`, ohne Funde, Versuche, Nachrichten, Mails, Antworten, Rätsel und Terminal-Verlauf, mit den Flags `start.direct` und `start.direct:<id>`; Prüfung: Unit-Tests mit einem Test-Profil prüfen jedes Feld
- [x] 3.2 `findSolutionLeaks(state, markers)`: durchsucht den serialisierten Spielstand und alle daraus erreichbaren Texte (freigeschaltete Handbuch-Einträge in allen drei Stilen, Seiten, Mails, Nachrichten) ohne Beachtung der Groß-/Kleinschreibung; Prüfung: Unit-Test mit absichtlich eingeschleustem Marker in Handbuch, Flag und Nachricht findet alle drei, sauberer Zustand liefert eine leere Liste
- [x] 3.3 `selectableMissions(missions, beats)`: nur Missionen, deren `firstBeat` existiert, in Story-Reihenfolge; Prüfung: Unit-Test mit Test-Story mit und ohne `m2`-Beats
- [x] 3.4 `ranks.ts`: `rankOverview(current)` liefert je Rang Name, `current`, den statischen Meilenstein aus `RANK_INFO` und Freischaltungen nur für erreichte Ränge; Prüfung: Unit-Tests für Rang Signal, Spark und Glow, für Glow ohne vorhandene Mission-2-Beats („nach Mission 2“) und für einen künftigen Rang, der keine Werkzeuge nennt

## 4. Engine (`src/engine`)

- [x] 4.1 Reducer-Aktion `startMission`: `buildStartState` aufrufen und den Beat `firstBeat` per `enterBeat` betreten; unbekannte oder nicht auswählbare Missionen ändern nichts; Prüfung: Unit-Tests in `engine.test.ts` mit Test-Story (Beat-Index, Rang, Name, Effekte des ersten Beats angewendet)
- [x] 4.2 Ein per `startMission` erzeugter Stand läuft unverändert durch Speichern, Laden und Export/Import; die Flags `start.direct…` überstehen die Ladeprüfung; Prüfung: Rundweg-Test in `persistence.test.ts`, `SAVE_VERSION` unverändert
- [x] 4.3 `GameContext` bietet `startMission` analog zu `newGame` an (inkl. `now`); Prüfung: Test in `GameContext.test.tsx`, dass nach `startMission` gespeichert wird und „Weiterspielen“ möglich ist

## 5. Oberfläche (`src/ui`)

- [x] 5.1 Klasse `attn` und Farbe `--c-attn` in `styles.css`/`theme.ts` (D1): Outline, statischer Glow, `attn-pulse` mit 3 Wiederholungen zu je mindestens 1 s, keine Animation bei `:hover`/`:focus-visible`, `.no-effects` und `prefers-reduced-motion` nur Outline; `.tip-target` auf dasselbe Muster umstellen, die Dauer-Animation `ring` entfernen; Prüfung: `theme.test.ts` prüft `attn` gegen Desktop-, Smartphone-, Fenster- und Taskleisten-Hintergrund mit mindestens 3:1, ein CSS-Test prüft für `attn`/`tip-target`: Dauer ≥ 1 s, Wiederholungen ≤ 3, nirgends `infinite`
- [x] 5.2 `attn` an Benachrichtigung (`Phone.tsx`), neue App-Symbole (`Phone.tsx`, `Desktop.tsx`) und neue Handbuch-Einträge (`apps/Handbook.tsx`) setzen und nach dem Ansehen entfernen; `Feedback.tsx` ergänzt `attn` zum Tipp-Ring, damit nie zwei Rahmen entstehen; Prüfung: Tests in `ui.test.tsx` (Klasse da/weg nach Öffnen, erste Benachrichtigung im Prolog hat `attn` und Fokus) und `keyboard.test.tsx` (Tipp und neue App am Mail-Symbol: genau ein Rahmen, bestehender `tip-target`-Test grün)
- [x] 5.3 `useSeen` (Laufzeit-Marke je Unterhaltung, D2) und `attn` an neuen Chat-Nachrichten in `apps/Chat.tsx` und der Smartphone-Unterhaltung; Prüfung: Test, dass zwei neue Nyx-Nachrichten markiert sind und nach Schließen und erneutem Öffnen nicht mehr
- [x] 5.4 `Announcer` in `Feedback.tsx` sagt neue Apps einmal in der bestehenden `toast-area` an (mehrere gleichzeitig in einem Satz, Handbuch nicht doppelt); zugänglicher Name enthält „neu“; Prüfung: Test mit zwei gleichzeitig freigeschalteten Apps ergibt genau eine Ansage, ein erneutes Rendern ohne Änderung ergibt keine
- [x] 5.5 Rang-Anzeige in `Desktop.tsx` als Knopf, `RankOverview.tsx` im vorhandenen `Modal` (D5): `<ol>`, `aria-current="step"`, Text „Dein Rang“, keine ausgegrauten oder gesperrten Ränge; Aufstiegs-/Abschluss-Overlay liest aus `RANK_INFO`; Prüfung: UI-Test (fünf Ränge, aktueller markiert, Glow nur mit Meilenstein, kein `progressbar`-Element, kein „nur noch“), Tastatur-Test (Enter öffnet, Escape schließt, Fokus zurück auf dem Knopf)
- [x] 5.6 Startmenü-Knopf „Mission wählen“ (zweitrangig gestaltet, neben dem vorhandenen Knopf „Lexikon“ aus dem Lexikon-Change) und Bildschirm `MissionSelect.tsx` mit Hinweis zur Reihenfolge und Liste aus `selectableMissions`; Bestätigung bei vorhandenem Spielstand mit Export-Hinweis; Prolog führt in den bisherigen Ablauf; Prüfung: UI-Tests für Erstaufruf (Knöpfe „Mission wählen“ und „Lexikon“ sichtbar), Liste ohne `m2`, Abbruch der Bestätigung lässt den Spielstand unverändert
- [x] 5.7 Namensformular aus dem Overlay `name` als Komponente herauslösen (Verhalten im Prolog unverändert); `DirectIntro.tsx` mit Fiktionshinweis, Kodex aus der gemeinsamen Quelle, Grundsatz zum Vertrauen mit Prüfweg (Teamseite, ohne Code) und Annahme-Knopf; `App.tsx`-Ablauf `select → setup → intro → Name → game` mit `startMission`; Prüfung: UI-Test für den ganzen Ablauf bis zum ersten Beat von Mission 1 (kein Weiter ohne Kodex-Annahme, Name 3–16 Zeichen, Vorschlag-Knopf), bestehende Prolog-Tests zum Namen grün

## 6. Integration (nur Prüfungen)

- [x] 6.1 Generischer Lösungsdaten-Test über alle Missionen in `MISSIONS` mit Startprofil: `findSolutionLeaks(buildStartState(…), Marker aller Vormissionen)` ist leer; dazu Pinnwand, Chat, Mails, Versuche, `chosen` und Terminal-Verlauf leer; Prüfung: `npm test` grün; ein absichtlich falsches Testprofil (z. B. mit Werkstatt) lässt ihn fehlschlagen
- [x] 6.2 Je auswählbare Mission: Direkteinstieg und mit Test-Ereignissen bis zum ersten Rätsel ohne Hänger, ohne Hervorhebung von Elementen des Startprofils; Prüfung: Integrationstest grün für Prolog und Mission 1
- [x] 6.3 Abdeckungstest: Jeder Beat-Präfix `m<n>-` in `BEATS` hat einen Eintrag in `MISSIONS` (schlägt fehl, sobald Mission-2-Beats ohne Startprofil ankommen); Prüfung: Test grün auf dem aktuellen Stand und rot mit einer Test-Story, die `m2-x` ohne Eintrag enthält
- [x] 6.4 Sichtprüfung im Browser (Preview): erste Benachrichtigung im Prolog, neue App, neue Chat-Nachricht, Rangübersicht und Missionsauswahl jeweils mit Effekten an und aus sowie mit emulierter Einstellung „Bewegung reduzieren“; Prüfung: Screenshots im PR, keine Konsolenfehler (durchgeführt im Build mit CSP: drei Pulse, danach ruhig; Effekte aus und Reduced-Motion-Regel ohne Animation und Glow; keine Konsolenfehler. Befund: Der programmatische Fokus auf der ersten Benachrichtigung stoppte den Puls, daher beendet jetzt nur `:focus-visible` die Animation)
- [x] 6.5 Gesamtprüfung (ein Skript `lint` gibt es im Projekt nicht; stattdessen `npx tsc -b --noEmit`): `npm run lint`, `npm run build`, `npm test` grün; `openspec validate add-hervorhebung-raenge-missionsauswahl --strict` grün

## Workflow follow-up

- Mission 2 wird nach diesem Change umgesetzt (design.md D9). Ihre tasks.md übernimmt: Eintrag `m2` mit Startprofil in `missions.ts`, Freischaltungen im ersten Mission-2-Beat und Bedingung der Nyx-Erinnerung nach design.md D7 nachziehen; 6.1–6.3 laufen dann automatisch auch für Mission 2.
- Beim Archivieren den Startbildschirm-Wortlaut in `specs/missions/prolog` mit dem archivierten Lexikon-Change abgleichen.
- Change nach Review und Umsetzung archivieren.
