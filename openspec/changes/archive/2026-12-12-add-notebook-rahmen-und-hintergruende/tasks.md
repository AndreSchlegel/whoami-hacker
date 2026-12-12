# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung. Gruppe 1 legt die Verträge fest und kommt zuerst. Danach laufen die Gruppen 2 (`src/content/de`), 3 (`src/logic`), 4 (`src/engine`) und 5 (`src/ui`) parallel. Jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit. Gruppe 6 prüft nur die Integration.

Voraussetzungen: Alle Fragen F1–F7 sind entschieden (design.md, „Entschiedene Fragen“). Reihenfolge nach design.md D7: Die Gruppen 1–3 und 5 (Notebook-Layout) kommen nach Hervorhebung/Ränge/Missionsauswahl und vor der UI von Mission 2. Task 4.2 (Notebook-Spielstand) kommt zuletzt, nach Mission 2, und nimmt die nächste freie Spielstand-Version beim Merge (D6).

## 1. Verträge (eine Person, vor allen anderen)

- [x] 1.1 In `src/engine/types.ts` `BackgroundId` (`raster`, `horizont`, `netz`, `strom`) und `Settings.frame`/`Settings.background` anlegen, `BackgroundDef` mit `animated`, `mouse`, `maxColor`; Standardwerte vorerst in `defaultSettings()`/`DEFAULT_SETTINGS`; Prüfung: `npm run build` grün, alle bestehenden Tests grün
- [x] 1.2 Signaturen der Logik in `src/logic/background/` (`netz.init/step/links`, `strom.init/step`, `budget`, `safety`) als Stubs festlegen; Prüfung: Kompilier-Test mit je einem Beispielaufruf

## 2. Inhalte (`src/content/de`)

- [x] 2.1 `backgrounds.ts` mit den vier Hintergründen (Name, Ein-Satz-Beschreibung, `animated`, `mouse`, `maxColor`) und `BACKGROUND_IDS`; Prüfung: Test, dass es mindestens zwei statische und zwei animierte gibt, einer davon mit Maus, `raster` als Standard und eindeutige IDs
- [x] 2.2 Texte für den Abschnitt „Notebook“ (Überschrift, Rahmen-Schalter, Zusatz „bewegt“, Hinweis „ohne Effekte als Standbild“, „Sparmodus aktiv“) in `ui.ts`; Prüfung: Text-Test, dass alle Schlüssel existieren und gendergerecht formuliert sind

## 3. Logik (`src/logic/background`)

- [x] 3.1 `budget.ts`: Bildratenbegrenzung (zeichnen nur bei ≥ 33 ms Abstand), Dichte aus der Fläche (höchstens 80 Punkte), Sparstufen-Automat `full → reduced → still` mit 3-s-Mittelwert und ohne Hochstufen; Prüfung: Unit-Tests mit simulierten Bildzeiten (60 fps → 30 Bilder/s, Dauer 80 ms → `reduced`, danach `still`)
- [x] 3.2 `netz.ts`: Seed-Zufall, `init`, `step` (langsame, gleichmäßige Bewegung, Rand-Abprall), `links` (Alpha mit Obergrenze nach Nähe), sanfte Mausreaktion; Prüfung: Unit-Tests: gleicher Seed ergibt gleiche Bilder, Maus `null` hat keinen Einfluss, Höchstgeschwindigkeit wird eingehalten, kein Alpha über dem Grenzwert
- [x] 3.3 `strom.ts`: Lichtlinien mit konstanter Geschwindigkeit und Alpha-Obergrenze; Prüfung: Unit-Tests zu Determinismus und Grenzwerten
- [x] 3.4 `safety.ts`: Messung von mittlerer Helligkeit und Helligkeitswechseln je Bild aus Simulationszuständen; Prüfung: Langzeittest je animiertem Hintergrund (60 s simuliert, ohne Maus und mit schneller Mausbewegung): keine Wechsel über 3 Hz, mittlere Helligkeit ändert sich weniger als 10 % je Sekunde; ein absichtlich blinkender Test-Zustand wird erkannt

## 4. Engine (`src/engine`)

- [x] 4.1 Reducer: `setSettings` übernimmt `frame` und `background`, ohne Fortschritt zu ändern; `defaultSettings()` liefert `frame: true`, `background: 'raster'`; Prüfung: Unit-Tests in `engine.test.ts` und `GameContext.test.tsx`
- [x] 4.2 Spielstand auf die nächste freie Version beim Merge (zuletzt, nach Mission 2; Nummer erst dann festlegen): Migration ergänzt `frame`/`background` mit Standardwerten; `normalize` prüft streng (`bool`, `oneOf(BACKGROUND_IDS)`); Export-Code enthält beide; Prüfung: Fixture des vorherigen Formats lädt mit Standardwerten, Export→Import-Rundweg mit `netz` und ohne Rahmen, unbekannter Hintergrund wird abgelehnt und der bestehende Stand bleibt unverändert (`persistence.test.ts`). **Umgesetzt als Version 6** (Migration v5→v6, Fixture `src/engine/fixtures/saveV5.ts`); dieser Change mergt vor Mission 2, die danach auf v7 rückt

## 5. Oberfläche (`src/ui`)

- [x] 5.1 Desktop-Layout auf Container-Einheiten umstellen (D1): `.notebook-screen` mit `container-type: size` und `contain: layout paint`; `100vw`/`100vh` in Desktop-, Fenster-, Symbol- und Taskleisten-Regeln durch `cqw`/`cqh` ersetzen (mit Fallback); Tipp-Verankerung in `Feedback.tsx` relativ zum Display; noch ohne sichtbaren Rahmen; Prüfung: alle bestehenden UI- und Tastatur-Tests unverändert grün, CSS-Test findet in Desktop-Regeln kein `vh`/`vw` ohne Fallback
- [x] 5.2 `NotebookFrame.tsx`: Rahmen per CSS mit Maßen aus D2, automatische schmale Variante, `frame: false` = randlos; Einblendung beim ersten Wechsel, ohne Animation bei `.no-effects`/`prefers-reduced-motion`; Prüfung: UI-Tests (Rahmen da/weg nach Einstellung, Fenster bleiben offen, `enter` nur einmal), Test, dass Fenster beim Ziehen im Display bleiben, und Test zu `contain: layout paint` gegenüber Dialogen: Einstellungsdialog, Abschluss-Overlay `rank-1` und Rangübersicht werden mit Rahmen nicht abgeschnitten (Portal außerhalb von `.notebook-screen`), Fokusfalle und Escape funktionieren; Taskleiste, Tipp, Toast und Hilfe liegen innerhalb des Display-Rechtecks
- [x] 5.3 `DesktopBackground.tsx`: statische Hintergründe per CSS-Klasse, animierte per Canvas (`aria-hidden`, `pointer-events: none`), Schleife mit `budget`, Pause bei `visibilitychange`, Standbild bei Effekte aus oder `prefers-reduced-motion` (Live-Listener), passiver `pointermove` nur über dem Desktop, `devicePixelRatio` ≤ 1,5, Fallback auf Raster ohne Canvas-Kontext; Prüfung: Tests mit gemocktem 2D-Kontext und `requestAnimationFrame` (keine Bilder bei `document.hidden`, ein Standbild bei Effekte aus, höchstens 30 Bilder in 1 s, Klick auf Desktop-Symbol öffnet die App)
- [x] 5.4 `NotebookFields` im Einstellungsdialog (nicht im Setup): Rahmen-Schalter, Radiogruppe der Hintergründe mit Beschreibung und „bewegt“, Hinweis bei Effekte aus, Anzeige „Sparmodus aktiv“; Prüfung: UI- und Tastatur-Tests (Wahl per Pfeiltasten, sofortige Wirkung, Setup-Bildschirm ohne Abschnitt)
- [x] 5.5 Kontrast: `maxColor` je Hintergrund in `theme.test.ts` gegen `text`/`muted` (4,5:1) und `border`/`cyan`/`attn` (3:1) prüfen (`attn` aus `add-hervorhebung-raenge-missionsauswahl`); Symbolbeschriftungen bei Bedarf mit deckender Unterlage; Prüfung: `theme.test.ts` grün für alle Hintergründe

## 6. Integration (nur Prüfungen)

- [x] 6.1 Sichtprüfung im Browser (Preview) bei 1024 × 768 mit „Normal“ und „Sehr groß“, Rahmen an und aus, je Hintergrund: Mail-Fenster, alle Symbole, Taskleiste mit Rang, Tipp am Mail-Symbol, Hilfe und Einstellungen vollständig sichtbar; Display-Anteil mindestens 94 % × 90 %; Prüfung: Screenshots im PR. *Ergebnis (Vorschau-Build, 1024 × 768):* Display mit Rahmen 1004 × 726 px (98,0 % × 94,5 %), mit „Sehr groß“ schmal 1016 × 760 px (99,2 % × 99,0 %, ohne Unterseite); Mail-Fenster samt Schließen-Knopf, Symbole, Taskleiste mit Rang, verankerter Tipp am Mail-Symbol, Hilfe und Einstellungsdialog vollständig sichtbar; Rahmen aus = Vollfläche
- [x] 6.2 CSP-Prüfung am Build (`npm run build` und Vorschau): „Netz“ und „Datenstrom“ laufen, Konsole ohne CSP-Verstoß, keine Netzwerkanfragen außer eigenen statischen Dateien; Prüfung: Konsolen- und Netzwerk-Log im PR. *Ergebnis:* CSP-Meta-Tag aktiv, „Netz“ (mit Mauslinien) und „Datenstrom“ laufen, Konsole leer, Netzwerk nur `index.html`, eigenes JS und CSS
- [x] 6.3 Last-Stichprobe: Tab verborgen zeichnet nichts (Performance-Panel oder Zähler), mit CPU-Drosselung ×6 greift die Sparstufe; Prüfung: Notiz mit Messwerten im PR. *Ergebnis:* gemessen 27 Bilder/s bei 60-Hz-Anzeige, Canvas 1506 × 1089 bei Display 1004 × 726 (devicePixelRatio auf 1,5 begrenzt). Verborgener Tab und Sparstufe sind mit gemocktem `requestAnimationFrame` abgesichert (`notebook.test.tsx`: keine Bilder bei `document.hidden`, bei 8 fps nach 7 s Standbild ohne weitere Bilder); eine CPU-Drosselung ×6 war im Vorschau-Browser nicht verfügbar
- [x] 6.4 Gesamtprüfung: `npm run build`, `npm test` (`npx vitest run src`), `npx tsc -b --noEmit` grün (ein Skript `npm run lint` gibt es im Projekt nicht); `openspec validate add-notebook-rahmen-und-hintergruende --strict` grün

## Workflow follow-up

- Bei Task 4.2 die tatsächliche Spielstand-Version eintragen: **v6** (Teamentscheidung: dieser Change mergt vor Mission 2; Mission 2 rückt auf v7).
- Change nach Review und Umsetzung archivieren.
