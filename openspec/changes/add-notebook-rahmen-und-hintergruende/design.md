# Design

## Context

Motivation siehe proposal.md. Ausgangslage im Code (Stand `main` nach O7/O8, 05a6b5b, `SAVE_VERSION` 5):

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

Neue Komponente `NotebookFrame` (`src/ui/NotebookFrame.tsx`) umschließt in der Desktop-Szene den gesamten Inhalt von `main.game`: Desktop, Einstellungs-Knopf, Hilfe, Feedback und Overlays. Das innere `.notebook-screen` bekommt `container-type: size` und `contain: layout paint`. Damit wird es zum umschließenden Block auch für `position: fixed`. Taskleiste, Tipps, Toasts und Hilfe ordnen sich so ohne eigene Änderung im Display an. `Modal` rendert per `createPortal` in `document.body`, liegt also außerhalb des Containments und deckt weiterhin den ganzen Viewport samt Rahmen ab. Das ist gewollt: Dialoge sind nie abgeschnitten, Fokusfalle und Escape bleiben unverändert. Sollte später ein natives `<dialog>` (Top-Layer) dazukommen, gilt dasselbe. Ein eigener Test sichert beides ab (Task 5.2). Alle Desktop-Maße werden von `vw`/`vh` auf `cqw`/`cqh` umgestellt. Die Tipp-Verankerung in `Feedback.tsx` rechnet relativ zum Display-Rechteck statt zu `window`.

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

Jeder Hintergrund nennt mit `maxColor` die hellste Farbe, die er zeichnen kann, also die Hintergrundfarbe zusammen mit der stärksten Linie oder dem stärksten Punkt bei maximalem Alpha. `theme.test.ts` prüft für jeden Hintergrund `text`, `muted` (Symbolbeschriftung, Taskleiste) gegen `maxColor` mit 4,5:1 sowie `border`, `cyan` (Symbol) und `attn` (Hervorhebung aus dem Change `add-hervorhebung-raenge-missionsauswahl`) mit 3:1. `attn` kommt aus dem Change `add-hervorhebung-raenge-missionsauswahl`, der vorher umgesetzt wird (Farbe `--c-attn` in `theme.ts`). Die Zeichenfunktionen begrenzen Alpha auf genau diesen Wert; ein Logik-Test sichert, dass kein Schritt die Grenze überschreitet. Fenster, Taskleiste und Modals behalten ihre deckenden Flächen.

**Nachtrag nach Review:** Damit die Hintergründe sichtbar sind, hat jeder Hintergrund eine eigene Deckkraft `layerOpacity` (Netz 0,40, Datenstrom 0,35, Horizont 0,30, Raster 0,10). Desktop-Symbole liegen auf einer Plakette (`--c-bg` zu 82 %). `text`/`muted` werden gegen die Plakette über `maxColor` geprüft (4,5:1), gegen das rohe `maxColor` nur noch `cyan`, `attn` und `warn` (3:1). Der Symbolrand braucht nach WCAG 1.4.11 keinen Kontrast, weil Symbol und Beschriftung das Icon erkennbar machen. Linien im Netz haben ein Neon-Glühen (zweiter Strich, 3 px, ein Viertel des Alphas), das die Flackermessung mitzählt.

### D5 Einstellungen

`Settings` bekommt `frame: boolean` und `background: BackgroundId`. `defaultSettings()` liefert `frame: true` und `background: 'raster'`. Der Abschnitt „Notebook“ ist eine eigene Komponente `NotebookFields`. Sie erscheint nur im Einstellungsdialog, nicht im Setup-Bildschirm, damit der Spielstart kurz bleibt. Die Auswahl der Hintergründe ist eine Radiogruppe mit Name, Beschreibung und dem Zusatz „bewegt“. Ein statisches CSS-Vorschaufeld je Variante ist erlaubt, aber keine laufende Animation im Dialog.

### D6 Spielstand: nächste freie Version beim Merge

Dieser Change legt keine Versionsnummer fest. Er nimmt die **nächste freie Version beim Merge**, also `SAVE_VERSION` des dann aktuellen `main` + 1. Heute ist v5 aktuell, Mission 2 nimmt v6, und der Notebook-Spielstand kommt laut Reihenfolge zuletzt. Wer zuerst mergt, nimmt die nächste Nummer. Die Migration ergänzt fehlende `settings.frame`/`settings.background` mit den Standardwerten. `normalize` prüft beide streng (`bool`, `oneOf(BACKGROUND_IDS)`). Eine Fixture des jeweils vorherigen Formats sichert die Migration ab. Das gilt auch für den Export-Code, weil er dieselben Wege nutzt.

**Umsetzung:** Das Team hat entschieden, dass dieser Change vor Mission 2 mergt. Er nimmt deshalb **v6** (`SAVE_VERSION` 5 → 6, Fixture `saveV5.ts`); Mission 2 rückt auf v7. Die Darstellungseinstellungen (`style`, `fontSize`, `effects`) stehen bereits im Spielstand (`settings`), `frame` und `background` folgen diesem Muster.

*Alternative:* Felder optional lassen und ohne Versionssprung mit Standardwerten auffüllen. Abgelehnt, weil das Projekt Formatänderungen immer mit Version und Migration führt und die strenge Ladeprüfung sonst aufgeweicht würde.

### D7 Reihenfolge

Festgelegt in `docs/ENTSCHEIDUNGEN.md` („Nachtrag: Offene Fragen der drei Pläne“): 1. Lexikon, 2. Hervorhebung/Ränge/Missionsauswahl, 3. **Notebook-Layout** (Container-Einheiten, Rahmen, Hintergründe; Tasks 1–3 und 5), 4. Mission 2 (v6), 5. **Notebook-Spielstand** (Task 4.2, nächste freie Version). Bis 4.2 gemergt ist, werden `frame` und `background` nicht gespeichert und starten beim Laden mit den Standardwerten. Die Auswahl gilt also nur für die laufende Sitzung. Task 5.4 zeigt den Abschnitt trotzdem schon an.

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

## Entschiedene Fragen

Alle Fragen sind entschieden (2026-12-12, `docs/ENTSCHEIDUNGEN.md`, „Nachtrag: Offene Fragen der drei Pläne“). F1 und F3 haben die Projektverantwortlichen entschieden, die übrigen das Team nach dem Review. Die Specs setzen die Entscheidungen um.

- **F1 Rahmen dauerhaft oder nur beim Wechsel? ENTSCHIEDEN:** dauerhaft sichtbar, in den Einstellungen abschaltbar, mit kurzer Einblendung beim Wechsel.
- **F2 Rahmen für bestehende Spielstände. ENTSCHIEDEN:** an, auch für migrierte Stände.
- **F3 Ort der Auswahl. ENTSCHIEDEN:** im bestehenden Einstellungsdialog, Abschnitt „Notebook“. Eine Einstellungs-App im Fake-Desktop kommt gegebenenfalls später.
- **F4 Standard-Hintergrund. ENTSCHIEDEN:** „Raster“.
- **F5 Auswahl. ENTSCHIEDEN:** vier Varianten (Raster, Horizont, Netz, Datenstrom), kein „Matrix-Regen“.
- **F6 Sparstufe. ENTSCHIEDEN:** still umschalten, Hinweis „Sparmodus aktiv“ nur in den Einstellungen.
- **F7 Kleine Bildschirme und „Sehr groß“. ENTSCHIEDEN:** Bei knappem Platz wird der Rahmen schmal, automatisch ausgeblendet wird er nie.
