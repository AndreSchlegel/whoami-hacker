# Design

## Context

Motivation siehe proposal.md. Ausgangslage im Code (Stand `main`, 5b5ddf6):

- **Desktop-Maße hängen am Viewport.** `.desktop` hat `height: 100vh`. `.window` rechnet Größe und Begrenzung mit `100vw`/`100vh`. `.desktop-icons` begrenzt mit `100vh - 3.8rem`. `.taskbar`, `.settings-btn`, `.hint-area`, `.tip`, `.tip.anchored`, `.toast-area` und `.skip-link` sind `position: fixed`. `Feedback.tsx` verankert Tipps mit `getBoundingClientRect` und `window.innerWidth`.
- **Hintergrund:** Das Raster des Desktops besteht aus zwei `linear-gradient`s in `styles.css`. Das Smartphone hat mit `.phone-wrap`/`.phone` schon einen Geräterahmen.
- **Einstellungen:** `Settings { style, fontSize, effects }`. `DisplayFields` wird in `SetupScreen` und im Einstellungsdialog genutzt. `defaultSettings()` setzt `effects` nach `prefers-reduced-motion`. `persistence.ts` prüft `settings` streng mit `oneOf`/`bool`, Migrationen laufen schrittweise je Version.
- **CSP (Build):** `script-src 'self'`, `style-src 'self'`, `img-src 'self'`, `worker-src 'none'`, `connect-src 'none'`. Canvas-Zeichnen braucht keine dieser Freigaben. Ein Web Worker oder `OffscreenCanvas` im Worker wäre gesperrt.
- **Zielgeräte:** Laptops mit Tastatur, ab 1024 CSS-Pixel Breite (`SmallScreenNotice`), Schriftstufen 16/19/22 px.

## Goals / Non-Goals

**Goals:**
- Rahmen und Vollfläche aus **einem** Layout: Der Desktop misst sich am Display, nicht am Viewport.
- Hintergründe als reine, testbare Simulation (Logik) plus dünne Zeichenschicht (UI).
- Sichere Grenzen sind eingebaut und nicht abschaltbar: Bildrate, Helligkeit, Pause, Sparstufe.

**Non-Goals:**
- Kein WebGL und keine Worker (CSP `worker-src 'none'`, Schulrechner).
- Keine frei einstellbaren Farben oder Partikelzahlen.
- Kein Rahmen um Start-, Setup- und Smartphone-Bildschirm (das Smartphone hat seinen eigenen).

## Decisions

### D1 Display als Container statt Viewport

Neue Komponente `NotebookFrame` (`src/ui/NotebookFrame.tsx`) umschließt in der Desktop-Szene den gesamten Inhalt von `main.game`: Desktop, Einstellungs-Knopf, Hilfe, Feedback und Overlays. Das innere `.notebook-screen` bekommt `container-type: size` und `contain: layout paint`. Damit wird es zum umschließenden Block auch für `position: fixed`. Taskleiste, Tipps, Toasts, Hilfe und Modals ordnen sich so ohne eigene Änderung im Display an. Alle Desktop-Maße werden von `vw`/`vh` auf `cqw`/`cqh` umgestellt. Die Tipp-Verankerung in `Feedback.tsx` rechnet relativ zum Display-Rechteck statt zu `window`.

Ohne Rahmen ist `.notebook-screen` randlos und füllt den Viewport. Das Layout ist dasselbe, also gibt es keine zwei Codepfade.

*Alternative:* `transform: scale()` auf den ganzen Desktop. Abgelehnt, weil Schrift dabei unscharf wird, die Schriftgrößen-Einstellung unterlaufen würde und Zeiger-Koordinaten beim Fensterziehen umgerechnet werden müssten.

Der Skip-Link bleibt außerhalb des Rahmens (erstes Tab-Ziel, Viewport-fest).

### D2 Rahmenmaße

Der Rahmen ist reines CSS ohne Bilder. Rand seitlich und oben je 10 px, unten 18 px (Kamera-Punkt oben als kleiner Kreis), dazu eine angedeutete Unterseite von 14 px. Bei 1024 × 768 ergibt das ein Display von 1004 × 726 px (98 % × 94,5 %). Die Maße sind in `px` angegeben, nicht in `rem`, damit „Sehr groß“ nur den Inhalt vergrößert, nicht den Rahmen. Die schmale Variante (Rand 4 px, ohne Unterseite) gilt automatisch per Media Query bei einer Höhe unter 800 px **und** `data-font-size="sehrgross"` sowie bei einer Breite unter 1024 px. Sie erfüllt die Mindestwerte der Spec (94 %/90 %) mit Abstand.

Übergang (D-Spec „Ruhiger Übergang“): `NotebookFrame` setzt beim ersten Rendern in der Desktop-Szene die Klasse `enter`, mit Animation `opacity 0 → 1` und `scale 0.97 → 1` über 500 ms. Unter `.no-effects` und `prefers-reduced-motion` gibt es keine Animation (globale Regel greift bereits).

### D3 Hintergründe: Registry, Simulation, Zeichnen

`src/content/de/backgrounds.ts` beschreibt jeden Hintergrund: `{ id, name, description, animated, mouse, maxColor }`. Vorgesehen sind `raster` (statisch, CSS wie heute), `horizont` (statisch, CSS-Verläufe), `netz` (animiert, Maus) und `strom` (animiert). Statische Hintergründe bleiben reines CSS, nur animierte nutzen Canvas.

`src/logic/background/`: reine Funktionen, deterministisch über einen Seed-Zufall.
- `netz.ts`: `init(w, h, seed, density)`, `step(state, dtMs, pointer|null)` und `links(state)`. Linien nur zwischen nahen Punkten; die Alpha-Werte wachsen linear mit der Nähe und haben eine Obergrenze. Der Mauszeiger zieht Linien zu nahen Punkten, aber ohne Explosion und ohne Klickeffekt.
- `strom.ts`: horizontale Lichtlinien mit konstanter, langsamer Geschwindigkeit; Alpha mit Obergrenze.
- `budget.ts`: Bildratenbegrenzung (30 fps), Dichte aus der Fläche (Richtwert 1 Punkt je 18 000 px², höchstens 80), Sparstufen-Automat (`full → reduced → still`). Er stuft herunter, wenn der gleitende Mittelwert der Bildzeit über 3 s mehr als 66 ms beträgt. Hochstufen gibt es in einer Sitzung nicht, damit nichts hin- und herspringt.
- `safety.ts`: prüft Simulationsschritte auf die Fotosensibilitätsgrenzen (max. Helligkeitsänderung je Bild und je Sekunde, keine Wechsel über 3 Hz). Wird in Tests über lange Läufe verwendet.

`src/ui/DesktopBackground.tsx`: ein `<canvas aria-hidden="true">` hinter dem Desktop mit `pointer-events: none`. Die `requestAnimationFrame`-Schleife zeichnet nur, wenn seit dem letzten Bild mindestens 33 ms vergangen sind. Die Mausposition kommt aus einem passiven `pointermove`-Listener auf `.desktop`. `devicePixelRatio` ist auf 1,5 begrenzt, die Größe folgt einem `ResizeObserver`. Bei `document.hidden`, `effects: false` oder `prefers-reduced-motion` (mit Live-Listener auf `matchMedia`) läuft keine Schleife; es wird ein einziges Standbild gezeichnet. Ohne Canvas-Kontext (alte Browser, jsdom) gilt der Raster-Hintergrund.

*Alternative:* `particles.js` oder tsParticles. Abgelehnt, weil die Leitplanke keine Fremdbibliothek erlaubt; außerdem fehlen dort Helligkeitsgrenzen und es bringt deutlich mehr Code mit.

### D4 Lesbarkeit

Jeder Hintergrund nennt mit `maxColor` die hellste Farbe, die er zeichnen kann, also die Hintergrundfarbe zusammen mit der stärksten Linie oder dem stärksten Punkt bei maximalem Alpha. `theme.test.ts` prüft für jeden Hintergrund `text`, `muted` (Symbolbeschriftung, Taskleiste) gegen `maxColor` mit 4,5:1 sowie `border`, `cyan` (Symbol) und `attn` (Hervorhebung aus dem Change `add-hervorhebung-raenge-missionsauswahl`) mit 3:1. Die Zeichenfunktionen begrenzen Alpha auf genau diesen Wert; ein Logik-Test sichert, dass kein Schritt die Grenze überschreitet. Fenster, Taskleiste und Modals behalten ihre deckenden Flächen.

### D5 Einstellungen

`Settings` bekommt `frame: boolean` und `background: BackgroundId`. `defaultSettings()` liefert `frame: true` und `background: 'raster'`. Der Abschnitt „Notebook“ ist eine eigene Komponente `NotebookFields`. Sie erscheint nur im Einstellungsdialog, nicht im Setup-Bildschirm, damit der Spielstart kurz bleibt. Die Auswahl der Hintergründe ist eine Radiogruppe mit Name, Beschreibung und dem Zusatz „bewegt“. Ein statisches CSS-Vorschaufeld je Variante ist erlaubt, aber keine laufende Animation im Dialog.

### D6 Spielstand: nächste Version

Die Versionsnummer wird beim Umsetzen festgelegt. Sie ist `SAVE_VERSION` des dann aktuellen `main` + 1. Heute erwartet: v5 aus `refine-mission-1-abschluss-und-stilwechsel`, danach v6 aus Mission 2, also hier v7; die Reihenfolge kann sich ändern. Die Migration ergänzt fehlende `settings.frame`/`settings.background` mit den Standardwerten. `normalize` prüft beide streng (`bool`, `oneOf(BACKGROUND_IDS)`). Eine Fixture des jeweils vorherigen Formats sichert die Migration ab. Das gilt auch für den Export-Code, weil er dieselben Wege nutzt.

*Alternative:* Felder optional lassen und ohne Versionssprung mit Standardwerten auffüllen. Abgelehnt, weil das Projekt Formatänderungen immer mit Version und Migration führt und die strenge Ladeprüfung sonst aufgeweicht würde.

### D7 Reihenfolge

Gruppe 5 stellt das Layout auf Container-Einheiten um (Task 5.1). Das berührt dieselben CSS-Regeln wie der Mission-2-Change (Dateien-App, Systemanzeige) und die Hervorhebung (`attn`). Deshalb startet 5.1 nach dem Merge von O7/O8 und **vor** der UI-Gruppe von Mission 2, oder Mission 2 übernimmt die Container-Einheiten direkt. Engine, Logik und Inhalte sind unabhängig und können sofort beginnen.

## Risks / Trade-offs

- [Animierter Hintergrund lenkt beim Lesen ab] → Standard bleibt statisch (F4); Bewegung langsam, Alpha niedrig; Fenster deckend.
- [Fotosensibilität] → Grenzwerte in `safety.ts` mit Langzeittests; keine Farbwechsel der ganzen Fläche; Effekte-Schalter und `prefers-reduced-motion` respektiert.
- [Schulrechner ruckeln, Lüfter laut] → 30 fps, Dichte nach Fläche, Pause bei verborgenem Tab, Sparstufe bis zum Standbild.
- [`contain: layout paint` schneidet Elemente ab, die bewusst über den Desktop hinausragen] → alle Overlays sollen im Display bleiben (Spec); der Skip-Link liegt außerhalb.
- [Container-Einheiten in älteren Browsern] → `cqw`/`cqh` sind in aktuellen Chrome-, Edge-, Firefox- und Safari-Versionen verfügbar. Ohne Unterstützung gilt der Fallback `100vw`/`100vh` (zuerst deklariert), und der Rahmen wird nicht gezeigt (`@supports`).
- [Mehr Fläche für Tests in jsdom ohne Canvas] → Simulation rein in `src/logic`, UI nur mit gemocktem 2D-Kontext und gemocktem `requestAnimationFrame` getestet.

## Migration Plan

1. Spielstand-Migration auf die nächste Version mit Fixture (Task 4.2).
2. Layout-Umstellung auf Container-Einheiten zuerst **ohne** sichtbaren Rahmen ausliefern; alle bestehenden UI- und Tastatur-Tests müssen unverändert grün bleiben.
3. Rahmen, Einstellungen und Hintergründe aktivieren.

Rollback: Rahmen-Standard auf aus stellen und die animierten Hintergründe aus der Registry nehmen. Gespeicherte Werte bleiben gültig, wenn die IDs als Alias auf `raster` erhalten bleiben.

## Offene Fragen

Die Specs setzen jeweils die Empfehlung um. Eine andere Antwort ändert die genannte Spec.

- **F1 „Zunächst“ ein Rahmen: dauerhaft oder nur beim Wechsel?** Empfehlung: Der Rahmen bleibt dauerhaft (Standard an, abschaltbar), mit kurzer Einblendung beim Wechsel. Alternative: Rahmen nur beim Wechsel, danach zoomt das Bild auf Vollfläche (betrifft `fake-desktop`, „Notebook-Rahmen“).
- **F2 Rahmen für bestehende Spielstände.** Empfehlung: an, wie bei neuen Spielen, damit alle denselben Gerätewechsel sehen. Alternative: aus bei migrierten Ständen, um niemanden zu überraschen (betrifft `save-system`, Standardwerte).
- **F3 Wo wählt man den Hintergrund?** Empfehlung: im bestehenden Einstellungsdialog, Abschnitt „Notebook“. Alternative: eine App „Einstellungen“ auf dem Notebook-Desktop, die besser zur Spielwelt passt, aber eine weitere App mit Hervorhebung ist und vor dem Desktop fehlt (betrifft `game-settings`).
- **F4 Standard-Hintergrund.** Empfehlung: „Raster“ (statisch, heutiger Look); animiert nur auf Wunsch, das schont Schulrechner und Konzentration. Alternative: „Netz“ als Standard für den Wow-Effekt (betrifft `desktop-background`, „Hintergrund wählen“).
- **F5 Auswahl und Namen der Hintergründe.** Empfehlung: vier Varianten: Raster, Horizont, Netz, Datenstrom. Kein „Matrix-Regen“, weil fallende Zeichen eher flackern und ein Klischee sind. Alternative: weitere Varianten in einem späteren Change (betrifft nur `backgrounds.ts`).
- **F6 Sparstufe still oder mit Hinweis?** Empfehlung: still herunterschalten und in den Einstellungen beim Hintergrund „Sparmodus aktiv“ anzeigen. Alternative: ein Toast im Spiel (betrifft `desktop-background`, „Sparsam mit Rechenleistung“).
- **F7 Kleine Bildschirme und „Sehr groß“.** Empfehlung: automatisch schmaler Rahmen, nie ganz ausblenden. Alternative: Rahmen unter 800 px Höhe automatisch aus (betrifft `fake-desktop`, „Platz bei kleinen Bildschirmen“).
