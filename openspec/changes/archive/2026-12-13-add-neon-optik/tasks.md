## 1. Vorbereitung (nach dem Merge von `add-orientierung-und-hinweise`)

- [x] 1.1 Branch von `main` anlegen, nachdem `add-orientierung-und-hinweise` gemergt ist. Prüfen, ob `add-anmeldung-fremde-geraete` (`pwmanager` in `AppId`) und `add-lexikon-verweise` (eigene App?) schon gemergt sind, und D9 entsprechend anwenden
- [x] 1.2 Delta `specs/fake-desktop/spec.md` um MODIFIED „Platz für ein App-Symbol“ ergänzen: den Übergangssatz „Bis das Icon-Set … das heutige Symbol“ streichen, sonst gleich lassen. `openspec validate add-neon-optik --strict` grün
- [x] 1.3 Prüfen, dass `bericht` nicht mehr in `AppId` steht (Orientierung D17). Falls doch, weil F7 anders umgesetzt wurde, das Symbol `report` zusätzlich als App-Symbol der Gruppe Wissen eintragen

## 2. Farben und Symbolsatz (Tests zuerst)

- [x] 2.1 `theme.test.ts`: Paare `sky`/`violet` gegen `bg`, `panel`, `panel2` (≥ 3:1) in `UI_BORDER_PAIRS`. Test, dass keine Gruppenfarbe `warn`, `danger` oder `remote` gleicht und zu `remote` ΔE ≥ 15 hat (Hilfsfunktion aus der Orientierung wiederverwenden)
- [x] 2.2 `theme.ts`: Tokens `sky` (#6cc4ff) und `violet` (#b49bff) ergänzen, Feinabstimmung durch UX möglich
- [x] 2.3 Neuer `src/ui/icons.test.tsx`: Für jede `AppId` aus der Liste in `persistence.ts` liefert `ICONS` ein Symbol mit Gruppe. Jedes gerenderte SVG ist `aria-hidden="true"`, `focusable="false"`, hat `viewBox="0 0 24 24"` und weder Text noch Emoji. Kein `href`, `url(` oder `http` im Markup
- [x] 2.4 `src/ui/icons.ts`: Pfaddaten für alle Namen aus D2 (inklusive `pwmanager`, `lexikon`, `help`, `device`, `remote`, `report`; kein App-Symbol `bericht`, weil die App mit dem Orientierungs-Change entfällt), Raster 24, Strich 2, runde Enden, nur Grundformen
- [x] 2.5 `src/ui/AppIcon.tsx`: `AppIcon({ app, size })` nach D3 (Schnittstelle aus der Orientierung bleibt, Standard `inline` mit 1,2 rem), `UiIcon({ name })`, gemeinsamer Baustein `Svg` (mit Avatar-Baustein der Orientierung zusammenführen, falls vorhanden)

## 3. Einsatz in der Oberfläche

- [x] 3.1 Tests: Desktop-Symbole, Fenstertitel und Fensterknöpfe enthalten je ein `svg.app-icon` der richtigen App. `getByRole('region'/'dialog', { name: 'Mail' })` bzw. `getByRole('button', { name: 'Terminal' })` finden genau den App-Namen. Name des Schließen-Knopfs unverändert. „Neu“ und Zahl-Pille bleiben sichtbar und im Namen
- [x] 3.2 `Desktop.tsx`: Feld `icon` aus `DESKTOP_APPS` entfernen, `<AppIcon size="tile">` in der Kachel, `<AppIcon>` im `Window`-Kopf außerhalb von `<h2>` und in den Fensterknöpfen
- [x] 3.3 `Phone.tsx`: Feld `icon` aus `PHONE_APPS` entfernen, `<AppIcon size="tile">` in der Smartphone-Kachel. Test: Nachrichten, Browser und NEON zeigen ein SVG, und der Browser hat dasselbe Symbol wie auf dem Desktop
- [x] 3.4 UI-Symbole der Orientierung ersetzen: 💡 im Hilfe-Knopf, 💻 und ⇄ in der Geräte-Kennung durch `UiIcon`, dazu `UiIcon name="report"` am Knopf „Bericht verfassen“ in der Mail-App. Test, dass sie keinen Glow-Filter tragen und die Textfarbe erben
- [x] 3.5 Test, der Desktop und Taskleiste in den Stilen user, admin und root rendert und dieselben Symbole findet
- [x] 3.6 Suche nach verbliebenen App-Emoji in `src/ui` und `src/content/de/ui.ts` (z. B. in Tipps, Overlays). Wo sie für eine App stehen, `AppIcon` verwenden oder bewusst als Text lassen und das in design.md vermerken

## 4. Neon-Stil und Abgrenzung

- [x] 4.1 CSS-Tests: Regeln für `.app-icon` enthalten kein `outline`, `box-shadow`, `animation` und keine `transition`. Es gibt `.no-effects .app-icon { filter: none }` und `@media (forced-colors: active)` mit `filter: none`. `.app-icon--ui` hat `filter: none`. Ein `.attn`-Selektor ändert `.app-icon` nicht
- [x] 4.2 `styles.css`: Gruppenfarben über `--icon-c`, Glow nach D5 (2 px Kachel, 1 px inline), Kachelgrößen, Ausrichtung im Titel und in der Taskleiste, `forced-colors` mit `ButtonBorder` an der Kachel
- [x] 4.3 Test für `attention-highlight` „Symbol-Schein ist keine Hervorhebung“: Ohne Neues trägt kein Symbol `attn`. Bei Tipp-Ziel Chat hat nur die Kachel `attn`, und das SVG hat dieselben Klassen wie ohne Hervorhebung

## 5. Notebook-Rahmen

- [x] 5.1 `notebook.test.tsx` 142–146 bewusst umstellen: Variablen `--nb-gap`, `--nb-bezel`, `--nb-chin`, `--nb-base` aus `styles.css` lesen, `clamp(…, Xvmin, …)` auswerten, Displaygröße für 1024 × 768, 1366 × 768, 1920 × 1080 und die schmale Variante rechnen. Erwartet: ≥ 963 × 692 bei 1024 × 768, Abstand ≥ 12 px bzw. ≥ 20 px bei 1920 × 1080, schmal ≤ 4 px ohne Unterseite
- [x] 5.2 Test: Gehäusekante (`--c-border`) gegen `bg` ≥ 3:1. Die Rahmenregeln enthalten keine Animation und keinen farbigen Glow, nur einen schwarzen Schatten
- [x] 5.3 `styles.css`: Rahmen nach D7 umbauen (Außenabstand als Padding von `.notebook.framed`, Einfassung, Kante, Schatten, Unterseite 16 px mit Oberkante). Schmale Variante für beide Media-Queries mit Abstand 4 px. Rahmen aus und `@supports not` unverändert ohne Abstand
- [x] 5.4 Bestehende Tests zu „Rahmen abgeschaltet“, „Alles im Display bedienbar“ und zum Ziehen an den Rand laufen grün, ohne angepasst zu werden. Falls doch, Grund in der Commit-Nachricht nennen

## 6. Eigene Mittel und Abschluss

- [x] 6.1 Tests: `CSP` aus `vite.config.ts` gleicht dem bisherigen Wortlaut. `styles.css` enthält kein `@import`, kein `@font-face` und kein `url(` mit Schema. `package.json` hat als Laufzeitabhängigkeiten genau `react` und `react-dom`
- [x] 6.2 `npm test` und `npm run build` grün. In `dist/` keine Font-Dateien und keine Treffer für `fonts.googleapis`, `fontawesome`, `unpkg`, `jsdelivr` und `cdn` (Lexikon-Links ausgenommen). Bündelgröße vorher und nachher notieren (Ziel: + ≤ 5 KB)
- [x] 6.3 Browser-Check im gebauten Spiel (`vite preview`): Prolog-Smartphone, Desktop mit allen Apps (Direkteinstieg Mission 4), je ein Fenster pro Gruppe, Fern-Fenster, Hilfe-Knopf. Bei 1024 × 768 in allen drei Schriftgrößen, bei 1920 × 1080, bei 900 px Breite, mit Rahmen an und aus, mit allen vier Hintergründen, mit Effekte aus und mit `forced-colors` (DevTools-Emulation). Konsole ohne CSP-Meldung, Netzwerk ohne Anfragen. Screenshots für den Review — Browser-Abnahme Orchestrator 2026-12-13: M4 admin 1024×768 Normal und Sehr groß, Symbole in Desktop/Titel/Taskleiste/+N, Rahmen, Hinweis-Glow, keine externen Anfragen; forced-colors und reduced-motion nur per Test → Playtest
- [x] 6.4 UX-Blick auf die Symbole (Erkennbarkeit bei 1,2 rem, Unterscheidbarkeit Hervorhebung vs. Schein) und Code-Review. Befunde in `docs/reviews/` ablegen — Review 2026-12-13 (docs/reviews/2026-12-13-review-neon.md): 0 Muss, 7 Soll behoben; UX-Blick Orchestrator: K6/K7 akzeptiert
