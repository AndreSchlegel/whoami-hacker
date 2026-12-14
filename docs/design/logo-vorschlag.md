# Logo-Vorschlag „whoami: Hacker“

Stand: 2026-12-14 · Rolle: Design · Status: eingebaut auf `claude/design-logo-3aa9c6` (A Startseite, B README und Elternseite, C Favicon). Die offenen Fragen aus Abschnitt 7 sind entschieden: Der Cursor bleibt, der Schein atmet und es gibt ein Favicon.

Umsetzung: Pfaddaten in `src/ui/logo.ts` (Quelle auch für `erzeugen.mjs`), Komponente `src/ui/GameLogo.tsx` (`Wordmark`, `LogoLockup`), Regeln in `src/ui/styles.css` (Abschnitt „Logo“), Favicon `public/favicon.svg`, README-Bild `docs/design/logo/b-readme.svg` (ganze dunkle Platte, ohne Animation), Tests in `src/ui/logo.test.tsx`.

Entwürfe: `docs/design/logo/` · Vergleichsseite: `docs/design/logo/vorschau.html` (im Browser öffnen, lädt nichts nach) · Erzeugt mit `node docs/design/logo/erzeugen.mjs` aus `vorschau.vorlage.html`

## 1. Ausgangslage

Heute steht auf der Startseite `<h1 className="title glitch" data-text="whoami: Hacker">` (`src/ui/StartScreen.tsx`). Die Schrift ist die Monospace-Systemschrift, in Cyan und mit `--glow`. Darüber springt eine Magenta-Kopie im Takt `steps(2)` hin und her (`@keyframes glitch-a`, 1,6 s, `src/ui/styles.css`).

Was daran nicht zum restlichen Neon-Design passt:

- **Andere Bauart.** Die App-Symbole sind seit `add-neon-optik` (Entscheidung N1) eigene Linienzeichnungen im 24er-Raster mit Strich 2 und runden Enden. Sie wirken wie gebogene Leuchtröhren. Der Titel dagegen ist eine Systemschrift und sieht auf Windows, macOS und ChromeOS jeweils anders aus. Genau das hat N1 bei den Symbolen abgeschafft.
- **Andere Bewegung.** Der Glitch ist ein harter Sprung, also ein „kaputtes Bild“. Das übrige Spiel leuchtet ruhig. Der Symbol-Schein ruht (N3), die Hervorhebung pulsiert weich. Außerdem läuft der Glitch endlos, und die Magenta-Kopie springt zweimal je 1,6 s.
- **Keine Bildmarke.** Für Favicon, README oder ein Vorschaubild gibt es kein Zeichen. `index.html` hat derzeit gar kein Favicon.

## 2. Konzept: „Neonröhre statt Störbild“

Das Logo wird aus genau den Regeln gebaut, die schon für die App-Symbole gelten. Jeder Buchstabe ist eine einzelne Leuchtröhre: eine durchgehende Linie mit Strich 2, runden Enden und runden Bögen. Ein eigenes kleines Linien-Alphabet (`erzeugen.mjs`, Objekt `G`) liegt auf einem Raster mit Grundlinie 22, x-Höhe 10 und Oberlänge 4. Es enthält nur die Buchstaben, die das Logo braucht. So sieht der Titel überall gleich aus, braucht keine Schriftdatei und keine Lizenz und gehört sichtbar zur Familie der Symbole.

Die Bedeutung kommt aus dem Terminal. `whoami` ist ein echter Befehl, der antwortet: „Wer bin ich?“. Das Logo liest sich wie eine Zeile im Terminal des Spiels:

| Teil | Rolle im Terminal | Farbe |
|---|---|---|
| `whoami:` | Befehl bzw. Prompt | `--c-cyan`, wie Prompt und Hinweise im Spiel-Terminal |
| `Hacker` | die Antwort, also die eigene Rolle | `--c-magenta`, wie die Rang-Namen (`.rank-name`) |
| `_` | Cursor, „deine Geschichte geht weiter“ | `--c-lime`, wie die Terminal-Ausgabe |

Damit kommen genau die drei Neon-Farben vor, die das Spiel trägt, und sie haben jeweils die Bedeutung, die sie im Spiel schon haben. Der Glitch-Gedanke („etwas passiert hier“) lebt weiter. Er zeigt sich aber als Einschalten einer Leuchtröhre und nicht als Bildstörung (Abschnitt 5).

Bewusst **nicht** im Logo: Totenkopf, Kapuze, Maske, Schloss, grüner Matrix-Regen und Binärzahlen. Das sind Klischees vom „bösen Hacker“. Sie widersprechen dem White-Hat-Gedanken von NEON und schrecken Eltern und Lehrkräfte ab.

## 3. Varianten

### A · Wortmarke „Neonröhre“ (Empfehlung für die Startseite)

Datei: `logo/a-wortmarke.svg` (viewBox 206 × 28)

`whoami: Hacker_` steht in einer Zeile. Jede Röhre hat drei Ebenen: einen weichen Schein (SVG-Filter `feGaussianBlur`), die Röhre selbst und einen dünnen hellen Kern in `--c-text` mit 55 % Deckkraft. Der Kern ahmt nach, dass echtes Neon in der Mitte heller ist.

- Ersetzt den heutigen `<h1>` 1 : 1. In der Vorschau ist A bei `min(34rem, 90vw)` etwa so breit wie der heutige Schriftzug mit `clamp(2.4rem, 6vw, 4rem)`.
- Untergrenze für die Lesbarkeit: etwa 1,25 rem Höhe. Darunter fällt der Kern weg (siehe Abschnitt 4), und man nimmt besser C.
- Vorschlag für den Einbau, nur als Skizze, denn das Spiel ist nicht Teil dieses Auftrags:

  ```tsx
  <h1 className="title-logo">
    <span className="sr-only">whoami: Hacker</span>
    <svg aria-hidden="true" focusable="false" viewBox="-5 -1 206 28">…</svg>
  </h1>
  ```

  Der Text für Screenreader bleibt im `<h1>`, das SVG ist Zierde, genau wie `Svg` in `AppIcon.tsx`. **CSP:** `style-src 'self'` erlaubt kein `<style>` im SVG und keine `style=""`-Attribute im Markup. Deshalb kommen die Regeln aus dem `<style>`-Block der Datei nach `styles.css`. Die Pfade können wie in `icons.ts` als Daten in eine TS-Datei wandern (etwa `src/ui/logo.ts`). Der `<filter>` und das `<defs>` bleiben im SVG, denn das sind Elemente und keine Styles.

### B · Zeichen plus Wortmarke, zweizeilig

Datei: `logo/b-zeichen-wortmarke.svg`

Links steht das Zeichen C, rechts zwei Zeilen: klein `whoami:` und groß `Hacker_`. Die kleine Zeile hat mehr Laufweite und einen etwas dünneren Strich (1,5 statt 2), damit die Rangordnung klar ist.

- Gedacht für den README-Kopf, ein Social-Preview-Bild (1280 × 640 auf `bg`), die Seite „Für Eltern und Lehrkräfte“ und Präsentationen.
- Auf der Startseite ginge B auch, aber dann stünden dort zwei Zeichen. A ist dort ruhiger.

### C · Kompaktes Zeichen „w:“ und Favicon

Dateien: `logo/c-zeichen.svg` (24er-Raster, mit Schein) und `logo/c-favicon-16.svg` (für 16 px optimiert)

Das Zeichen ist eine Kachel wie die App-Kacheln im Spiel: Fläche `--c-bg`, Rahmen `--c-border` ohne Schein, darin ein `w` in Cyan und ein Doppelpunkt in Magenta. Es ist die Kurzform von `whoami:`, liest sich also wie „ich:“. Gebaut ist es nach denselben Regeln wie `icons.ts` (Strich 2, runde Enden), und es könnte als Symbol direkt neben den App-Symbolen stehen.

- **Favicon (16 px):** eigene Datei ohne Schein und ohne Rahmenlinie. Die gefüllte Kachel trägt die Form, die Striche sind 2,8 dick und der Doppelpunkt ist größer. Ein Schein in 16 px wird nur Matsch. Bleibt auf hellen und dunklen Tab-Leisten erkennbar (Vorschau, Abschnitt C).
- Das Favicon nutzt feste Farbwerte (die Werte von `bg`, `cyan` und `magenta`), weil der Browser für ein Favicon keine CSS-Variablen der Seite kennt.
- **Einbau später:** Das Favicon als Datei unter `public/` mit `<link rel="icon" href="./favicon.svg" type="image/svg+xml">`. Das passt zu `img-src 'self'`, falls die CSP es abdeckt. Das prüft dann Security beim Einbau.
- Abgrenzung: Das Zeichen darf nicht mit dem Terminal-Symbol (Lime, `>_`) oder dem NEON-Symbol (Raute) verwechselt werden. Deshalb gibt es kein `>` und keine Raute.

## 4. Farben, Kontrast und Modi

Es kommen nur Theme-Variablen aus `src/ui/theme.ts` vor. In den SVG-Dateien stehen sie als `var(--c-…, #Wert)`, damit sie im Spiel dem Theme folgen und einzeln trotzdem richtig aussehen.

| Variable | Einsatz | Kontrast auf `bg` | auf Weiß |
|---|---|---|---|
| `--c-cyan` | `whoami:`, `w` | 14,1 : 1 | 1,4 : 1 |
| `--c-magenta` | `Hacker`, `:` im Zeichen | 8,3 : 1 | 2,3 : 1 |
| `--c-lime` | Cursor `_` | 15,7 : 1 | 1,2 : 1 |
| `--c-text` | Röhrenkern (55 % Deckkraft, Zierde) | – | – |
| `--c-border` | Rahmen des Zeichens | 4,4 : 1 | – |
| `--c-bg` | Platte | – | – |

Auf `panel` und `panel2` sind alle drei Akzentfarben bereits in `CONTRAST_PAIRS` geprüft (≥ 4,5 : 1). Es braucht also kein neues Farbpaar und keinen neuen Test.

**Dunkelmodus:** Das ist der einzige Modus des Spiels (`color-scheme: dark`). Hier ist das Logo zu Hause.

**Hellmodus:** Den gibt es im Spiel nicht. Außerhalb des Spiels, etwa im hellen GitHub-Design, wären Cyan und Lime auf Weiß unlesbar (1,2 bis 1,4 : 1). Deshalb gilt: **Das Logo steht immer auf seiner dunklen Platte `bg`**, mit Rundung wie `--radius`. Das Zeichen C bringt die Platte schon mit. Eine eigene helle Variante mit dunklen Strichen wäre möglich, verliert aber das Neon und wird hier nicht empfohlen.

**Kontrastdesign (`forced-colors`):** Die Röhren werden `CanvasText`, Schein und Kern fallen weg und die Platte wird `Canvas`. Ist schon in den SVGs angelegt, analog zu `.app-icon`.

**„Effekte aus“ (`.no-effects`):** Es gibt keinen Schein (Ebene `.glow` ausblenden) und keine Animation. Das ist dieselbe Regel wie N3: „Effekte aus heißt kein Leuchten“. Die Röhre und ihr Kern bleiben stehen.

## 5. Animation: Neon-Glow statt Glitch

Der Entwurf in den SVG-Dateien (Klassen `.on-1`, `.on-2`, `.cursor`) läuft so:

1. **Einschalten (einmalig).** Der Schein von `whoami:` glüht in 1,2 s weich auf (`ease-out`, Deckkraft 0 → 0,85). `Hacker_` folgt 0,4 s später. Die Röhren selbst sind sofort da, der Text ist also nie unsichtbar.
2. **Atmen (ruhend).** Danach schwankt der Schein sehr langsam zwischen 0,85 und 0,55 Deckkraft. Ein Zug dauert 6 s, also 0,17 Hz. Das liegt weit unter 3 Hz und ist kein Blitzen, sondern ein langsames Heller und Dunkler.
3. **Cursor.** Der Cursor `_` pulsiert dreimal weich (je 1,6 s, Deckkraft 1 ↔ 0,25) und bleibt dann an. Er hört also nach unter 5 s auf (WCAG 2.2.2) und pulsiert, statt hart zu blinken.

Regeln:

- **`prefers-reduced-motion: reduce`:** keine Animation. Der Schein bleibt ruhend stehen, wie bei den App-Symbolen (N3: Ein ruhender Schein ist keine Bewegung). Der globale Block in `styles.css` erledigt das ohnehin, und die SVG-Dateien bringen die Regel zusätzlich mit.
- **Kein Flackern.** Ausdrücklich nicht übernommen wird das typische „Neon springt stotternd an“. Das wären harte Helligkeitssprünge, eventuell über 3 Hz, also ein Risiko bei Fotosensibilität. Alle Übergänge sind weich, und nichts wechselt schneller als einmal in 1,2 s.
- **Keine Verwechslung mit dem Hinweissystem.** Die Hervorhebung `.attn` ist ein 3-px-Rahmen, der dreimal mit 1,4 s pulsiert. Das Logo hat keinen Rahmen, und sein Atmen ist viermal langsamer und schwächer. Wer es noch ruhiger will: Das Atmen weglassen und nur einmal einschalten. Das ist der kleinste sinnvolle Schritt und wäre mein Vorschlag, falls der Orchestrator Zweifel hat.
- **Kosten.** Animiert wird nur `opacity` auf einer gefilterten Ebene. Das ist billig, auch auf schwachen Schulrechnern.

Weitere Ideen, nicht umgesetzt:

- **Hover/Fokus** auf dem Logo: keine Reaktion. Das Logo ist kein Bedienelement.
- **Rangfarbe:** Im Abschluss-Overlay (Rang Neon) könnte die Wortmarke einmal komplett aufglühen. Das wäre ein schöner Moment und passt zum Ende ohne Teaser.
- **Tippen statt Glühen:** `whoami:` erscheint Zeichen für Zeichen wie getippt. Das ist hübsch, aber mehr Bewegung, und der Titel wäre kurz unvollständig. Für den `<h1>` nicht empfohlen.

## 6. Prompts für KI-Bildgeneratoren

Damit lassen sich weitere Richtungen ausprobieren. Ergebnisse sind **Ideenskizzen**. Ins Spiel kommt nur, was danach als eigene Linienzeichnung nachgebaut wurde (siehe 6.4).

### 6.1 Allgemeine Bild-KI (Midjourney-, DALL·E- oder Flux-Stil)

**Prompt 1 – Wortmarke:**

```
Logo wordmark "whoami: Hacker" for an educational browser game for kids aged 10–16, built from glowing neon tube lettering, single continuous monoline strokes with rounded ends, geometric rounded sans-serif letterforms, "whoami:" in bright cyan (#3ef2ff), "Hacker" in neon pink-magenta (#ff7ad9), a small lime-green (#9dff7a) underscore cursor at the end, soft even glow, deep navy-black background (#0b0d1a), flat front view, clean, friendly, minimal, centered, high legibility, vector style, no texture
```

**Prompt 2 – Zeichen/Icon:**

```
Minimal app icon for a friendly coding and cyber-safety learning game, rounded square tile in dark navy (#0b0d1a) with a thin indigo outline (#6872c4), inside a lowercase letter "w" drawn as a single glowing cyan neon tube (#3ef2ff) followed by a colon made of two pink neon dots (#ff7ad9), monoline strokes, rounded caps, 24px grid feel, flat, symmetrical, crisp edges, readable at 16 pixels, no text other than "w:"
```

Parameter-Hinweise: Midjourney mit `--style raw --ar 3:1` (Wortmarke) bzw. `--ar 1:1` (Zeichen) und `--no` mit der Liste aus 6.3. Bei DALL·E und Flux den Satz „Avoid: …“ aus 6.3 an den Prompt hängen. Schrift in Bildern gelingt bei diesen Modellen oft nicht fehlerfrei, also jeden Buchstaben prüfen.

### 6.2 Vektor- bzw. SVG-fähige KI (z. B. Recraft, Illustrator „Text to Vector“, ein Sprachmodell, das SVG-Code schreibt)

**Prompt 3 – SVG-Wortmarke:**

```
Create a clean SVG logo (viewBox about 206×28) reading "whoami: Hacker_". Draw every letter as stroked paths only: fill="none", stroke-width="2", stroke-linecap="round", stroke-linejoin="round", monoline geometric lowercase/rounded letterforms on a grid with baseline y=22, x-height y=10, ascender y=4. Colors: "whoami:" stroke #3ef2ff, "Hacker" stroke #ff7ad9, underscore stroke #9dff7a. Add one <filter> with feGaussianBlur (stdDeviation ~1.4) applied to a duplicate layer for a soft neon glow. No <text> elements, no fonts, no <image>, no external references or URLs, no gradients, no scripts. Include <title>whoami: Hacker</title>.
```

**Prompt 4 – SVG-Zeichen im Icon-Raster:**

```
Create a 24×24 SVG icon: rounded square outline (x 2.5–21.5, corner radius 3.5, stroke #6872c4) on a filled #0b0d1a plate; inside, a lowercase "w" made of two connected U-shaped arcs (stroke #3ef2ff) and a vertical colon of two round dots (stroke #ff7ad9). Only <path> elements, fill="none" for strokes, stroke-width 2, round caps and joins, no text, no fonts, no external references. Must stay legible at 16×16.
```

### 6.3 Negativ-Prompts und Ausschlüsse

Für alle Prompts (Midjourney `--no …`, sonst „Avoid: …“):

```
skull, crossbones, hooded figure, hoodie, faceless hacker, Guy Fawkes or any mask, balaclava, anonymous mask, gun, weapon, blood, horror, evil, dark web, padlock being broken, Matrix-style green code rain, binary digits rain, glitch artifacts, RGB split, scanline noise, flicker, real brand logos, trademarked characters, company names, GitHub, Apple, Windows, Linux penguin, photorealistic people, gore, sexualized content, gambling, coins, cryptocurrency, 3D chrome, heavy gradients, drop shadows, textured brick wall, photo background, watermark, signature
```

Kurz begründet: Es gibt keine echten Marken (Rechte und Verwechslung). Totenkopf, Kapuze und Maske fallen weg, weil das Spiel White-Hat ist und 10- bis 16-Jährige anspricht. Glitch und Flackern fallen weg, weil die neue Richtung ruhiges Neon ist. Ausgeschlossen ist auch alles, was Eltern oder Schulen abschreckt.

### 6.4 Worauf man beim Ergebnis achten sollte

- **Lesbarkeit klein:** das Ergebnis auf 16, 32 und 48 px verkleinern. Ist das Zeichen noch erkennbar und `whoami:` bei 1,25 rem Höhe noch lesbar? Schein abschalten und erneut prüfen, denn ohne Schein (Effekte aus, Kontrastdesign) muss es auch funktionieren.
- **Kontrast:** Farben auf die Theme-Werte zurückführen (Pipette) und nur Theme-Farben verwenden. Gegen `bg`, `panel` und `panel2` prüfen: Text ≥ 4,5 : 1, Linien ≥ 3 : 1. Das rechnet `theme.ts` mit `contrastRatio` nach. Auf Weiß nur mit dunkler Platte.
- **Vektorisierbarkeit:** Gute Entwürfe bestehen aus wenigen gleich dicken Linien mit runden Enden. Das lässt sich ins 24er-Raster bzw. in `erzeugen.mjs` nachbauen. Schlecht sind Verläufe, Texturen, ungleiche Strichstärken und eingebrannter Schein. Automatisch nachgezeichnete Bitmaps (Auto-Trace) ergeben hunderte Knoten und unsaubere Kurven. Besser von Hand nachbauen.
- **SVG-Sauberkeit (bei Vektor-KIs):** kein `<text>`, kein `<image>`, kein `href="http…"`, kein `<script>`, keine `@import`- oder `url(http…)`-Verweise, keine eingebetteten Fonts. Sonst verletzt die Datei die CSP oder lädt etwas nach.
- **Lizenz und Rechte:** Rein KI-generierte Bilder sind in vielen Ländern, darunter Deutschland und die USA, mangels menschlicher Schöpfung meist **nicht urheberrechtlich geschützt**. Andere können sie also frei nutzen, und das Projekt könnte sie nicht exklusiv beanspruchen. Die Nutzungsbedingungen des jeweiligen Dienstes unterscheiden sich, etwa bei kommerzieller Nutzung, Bezahlstufe oder öffentlichen Galerien. Sie gehören vor der Verwendung gelesen. Ein KI-Ergebnis kann einem bestehenden Logo oder einer Marke ähneln, deshalb vorher eine Bild-Rückwärtssuche und eine Markensuche (z. B. DPMA oder EUIPO) machen. **Empfehlung:** KI-Bilder nur als Moodboard verwenden und das endgültige Logo als eigene Linienzeichnung im Repo bauen, wie die Symbole nach N1. Dann ist es eigenes Werk und passt zur MIT-Lizenz des Projekts.
- **Kindgerecht:** Wirkt es freundlich, neugierig und „Team“, und nicht bedrohlich oder „verboten“? Eine kurze Frage an jemanden aus der Zielgruppe hilft mehr als jedes Raster.

## 7. Empfehlung

- **Startseite:** Variante **A** (Wortmarke) mit einmaligem Einschalten und anschließendem Atmen (entschieden, siehe unten). Sie ersetzt den `<h1>` ohne Umbau des Layouts, passt sichtbar zu den App-Symbolen und behält die beiden Farben des heutigen Titels.
- **Favicon:** **C** (`c-favicon-16.svg`). `index.html` hat bisher keins.
- **README und Elternseite:** **B**, auf dunkler Platte.

Gestaltungsfragen, entschieden am 2026-12-14 von der Projektverantwortlichen bzw. dem Projektverantwortlichen:

1. Der Cursor `_` (Lime) bleibt.
2. Der Schein atmet nach dem Einschalten weiter. Abschalten lässt er sich über `prefers-reduced-motion` und im Spiel über „Effekte aus“. Auf der Startseite gibt es diesen Schalter noch nicht (offener Punkt aus dem Review).
3. Es gibt ein Favicon (`public/favicon.svg`).
