# Design: Einheitliche Neon-Optik für Symbole und Notebook-Rahmen

## Context

Stand auf `main` (Spielstand v9):

- **Symbole:** `DESKTOP_APPS` in `src/ui/Desktop.tsx:24-36` und `PHONE_APPS` in `src/ui/Phone.tsx:14-17` tragen je ein Feld `icon: string` mit Emoji oder Zeichen. Gerendert wird es in `<span class="icon" aria-hidden="true">`. Auf dem Desktop ist das eine Kachel von 2,4 rem (`.desktop-icon .icon`, Fläche `--c-panel2`, Rahmen `--c-border`, Farbe `--c-cyan`), am Smartphone eine Kachel von 3,6 rem. Emoji ignorieren die Farbe und sehen auf Windows, macOS und ChromeOS verschieden aus.
- **Fenstertitel:** `<h2 class="window-heading">{title}</h2>` ohne Symbol. **Taskleiste:** `.taskbar-windows` mit Text-Knöpfen `btn small`.
- **Badges:** „Neu“ (`.badge`, Magenta) und das ✉ für Ungelesenes am Chat. Der Orientierungs-Change ersetzt das ✉ durch eine Zahl-Pille (D5 dort).
- **Hervorhebung:** `.attn`/`.tip-target` setzen einen 3-px-Umriss in `--c-attn` (= Cyan), einen `box-shadow`-Glow und drei Pulse auf das ganze Element, also die Kachel samt Beschriftung (`styles.css:349-370`).
- **Notebook-Rahmen:** `NotebookFrame.tsx` mit `.notebook-lid` (Einfassung 10/10/18 px), `.notebook-screen` (Container) und `.notebook-base` (14 px). Es gibt keinen Außenabstand: Die Einfassung reicht bis an den Browserrand. Bei 1024 × 768 misst das Display 1004 × 726 px (98 % × 94,5 %). Schmale Variante (4 px, ohne Unterseite) bei `max-width: 1023px` oder „Sehr groß“ mit `max-height: 799px`. Ohne Container-Unterstützung gibt es keinen Rahmen. `notebook.test.tsx:142-146` prüft die px-Werte per Regex.
- **CSP** (`vite.config.ts:12-25`): `default-src 'none'`, `img-src 'self'`, `font-src 'self'`, `style-src 'self'`. Inline-SVG im React-DOM braucht keine Quelle und fällt unter keine dieser Regeln.
- **Abhängigkeiten:** zur Laufzeit nur `react` und `react-dom`.

**Stand bei Umsetzung (2026-12-13):** Orientierung, Anmeldung und Lexikon-Verweise sind gemergt und archiviert. `pwmanager` und `lexikon` stehen in `AppId`, `bericht` nicht (F7). Es gibt `--c-remote`, `--c-p-*`/`--c-me-*`, die Vorrang-Regel und eine Taskleiste mit Symbol-Modus bei Platzmangel und Überlaufknopf „+N“ (`TaskbarWindows.tsx`, `taskbarFit.ts`). `AppIcon` liefert bis zu diesem Change Emoji. Damit gilt: `IconName = AppId` (kein Doppelname), beide vorbereiteten Symbole werden sofort genutzt, und D6 „reine Symbolleiste gibt es nicht“ ist durch den Symbol-Modus ersetzt (siehe D6).

## Goals / Non-Goals

**Goals:**
- Ein einheitlicher, schlichter Symbolsatz, der auf jedem System gleich aussieht und nach „Neon“ aussieht.
- Jedes offene Fenster ist über sein Symbol im Titel und in der Taskleiste der App zuzuordnen.
- Der ruhende Glow bleibt Zierde und wird nie mit dem Hinweissystem verwechselt.
- Der Notebook-Rahmen ist als Gerät erkennbar, und der nutzbare Desktop wird bei 1024 × 768 nicht kleiner als heute zugesichert.
- Keine neue Abhängigkeit, keine externe Quelle, CSP unverändert.

**Non-Goals:**
- **Symbole in der Missionsauswahl und im Lexikon.** Missionen und Lexikon-Artikel sind keine Apps. Ein Symbol dort wäre reine Zierde ohne Zuordnung und brächte bei „Sehr groß“ weniger Platz für Text. Das Symbol `lexikon` liegt trotzdem bereit (D2), falls `add-lexikon-verweise` eine eigene App bringt.
- Avatare im Chat, die zum Orientierungs-Change (D19 dort) gehören. Geteilt wird nur der SVG-Baustein (D3).
- Neue Desktop-Hintergründe und Änderungen an `backgrounds.ts`. Die Hintergründe liegen innerhalb des Displays und sind vom Rahmen nicht betroffen (D7).
- Der Schließen-Knopf „✕“ ist ein Textzeichen, das überall gleich aussieht, und bleibt.
- Eine Einstellung für die Glow-Stärke. Es gilt der bestehende Schalter „Effekte“.

## Decisions

### D1 Symbolquelle: eigene Linien-SVGs im Repo (Empfehlung Frage N1)

Etwa 20 Symbole, jedes ein `viewBox="0 0 24 24"` mit 1–4 Pfaden. Darstellung: `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"`. Das ist dieselbe Bauart wie bei Lucide, ohne Lucide-Pfade zu übernehmen. Die Daten liegen in `src/ui/icons.ts` als Konstanten, und es gibt keine SVG-Dateien. So gilt auch `img-src` nicht.

| Kriterium | Eigene SVGs (A, empfohlen) | Lucide, einzeln importiert (B) | FontAwesome Free (C) |
|---|---|---|---|
| Lizenz | eigenes Werk, keine Pflicht | ISC: Copyright- und Lizenzhinweis muss mitgeliefert werden | Icons CC BY 4.0 (Namensnennung), Code MIT |
| Pflicht erfüllen | – | `THIRD_PARTY_NOTICES.md` plus Zeile in „Für Erwachsene“ | Namensnennung sichtbar im Spiel („Für Erwachsene“) plus Datei |
| Abhängigkeit | keine | `lucide-react` (Tree-Shaking, ca. 0,3–0,5 KB je Symbol) oder Pfade kopieren | `@fortawesome/react-fontawesome` plus `svg-core` (ca. 20–40 KB Laufzeit) oder Pfade kopieren |
| Stil | Linien, passt zu Neon-Röhren | Linien, passt | überwiegend gefüllt („solid“), die Linienvariante „regular“ ist in Free stark eingeschränkt |
| Bündel | ca. 3–4 KB | ca. 6–10 KB | ab ca. 25 KB |
| Pflege | neue App heißt ein Symbol zeichnen | Auswahl aus über 1000 | Auswahl, aber Stilbruch zwischen solid und regular |

- *Warum A:* Es gibt keine neue Abhängigkeit, also auch keinen `npm audit`-Pfad und keine Lieferkette, und keine Lizenzpflicht im Spiel. Für die Neon-Wirkung passen gleichmäßige Linien am besten, und die Zahl der Symbole ist klein und überschaubar.
- *Gefüllte FontAwesome-Symbole* wirken mit Glow wie Flecken statt wie Leuchtröhren. Der Wunsch „eingefärbt mit etwas Glow“ ist mit Linien besser getroffen.
- *Falls B gewählt wird:* Die Pfade werden aus `lucide-static` einmalig nach `icons.ts` kopiert, statt `lucide-react` als Abhängigkeit aufzunehmen. Der Kopf der Datei trägt den ISC-Hinweis, und `THIRD_PARTY_NOTICES.md` wird neu angelegt. Die Erwachsenenseite (`content/de/adults.ts`) bekommt den Satz „Symbole: Lucide (ISC-Lizenz)“.
- *Falls C gewählt wird:* wie B, aber Namensnennung nach CC BY 4.0 („Icons: Font Awesome Free von Fonticons, Inc., CC BY 4.0, Änderungen: Farbe“) sichtbar in „Für Erwachsene“ und in `THIRD_PARTY_NOTICES.md`. Nur Pfade, keine Web-Font, kein Kit-Skript.

### D2 Symbolsatz und Namen

`type IconName = AppId | 'pwmanager' | 'lexikon'` und `type UiIconName = 'help' | 'device' | 'remote' | 'report'`. Steht `pwmanager` nach dem Anmelde-Change schon in `AppId`, fällt der Doppelname in der Union weg. `ICONS: Record<IconName, IconDef>` und `UI_ICONS: Record<UiIconName, IconDef>`: Fehlt ein Name, bricht der TypeScript-Build ab.

| Name | Motiv | Gruppe |
|---|---|---|
| `mail` | Briefumschlag | Kommunikation |
| `chat` | Sprechblase mit kleiner Raute (NEON) | Kommunikation |
| `messages` (Smartphone) | Sprechblase | Kommunikation |
| `neon` (Smartphone) | Raute, NEON-Zeichen | Kommunikation |
| `browser`, `phoneBrowser` | Globus | Web |
| `handbook` | offenes Buch | Wissen |
| `pinnwand` | Zettel mit Nadel | Wissen |
| `lexikon` (vorbereitet) | Buch mit Lupe | Wissen |
| `terminal` | Rahmen mit `>_` | Werkzeuge |
| `dateien` | Ordner | Werkzeuge |
| `netzkarte` | drei verbundene Knoten | Werkzeuge |
| `werkstatt` | Schraubenschlüssel | Sicherheit |
| `kryptolabor` | Vorhängeschloss | Sicherheit |
| `pwmanager` (vorbereitet) | Schlüssel | Sicherheit |
| `help` | Glühbirne (statt 💡) | UI (`UiIcon`), ohne Gruppe |
| `device` | Notebook (statt 💻) | UI, ohne Gruppe |
| `remote` | zwei Pfeile ⇄ | UI, ohne Gruppe |
| `report` | Blatt mit Haken (früher App „Bericht“) | UI, ohne Gruppe: Knopf „Bericht verfassen“ in der Mail-App |

UI-Symbole übernehmen die Textfarbe ihres Knopfs (`currentColor`), etwa `--c-warn` bei der Hilfe und `--c-remote` an der Geräte-Kennung. Sie haben **keinen** Glow, damit warn und remote nicht leuchten (D5 und D16 im Orientierungs-Change).

### D3 Komponenten `AppIcon` und `UiIcon`

Der Orientierungs-Change legt die Schnittstelle fest: `AppIcon({ app: AppId })` in `src/ui/AppIcon.tsx`, dekorativ (`aria-hidden`), feste Breite 1,2 rem, bis hierher mit dem alten Emoji. Dieser Change füllt sie und erweitert sie, ohne sie zu brechen:

```tsx
<AppIcon app="mail" />                 // inline, 1,2 rem breit (Taskleiste, Titel) – wie in der Orientierung
<AppIcon app="mail" size="tile" />     // Desktop-Kachel 1,6 rem, Smartphone-Kachel 2 rem
<UiIcon name="help" />                 // UI-Symbole, Farbe vom Text, ohne Glow
// → <svg class="app-icon app-icon--komm app-icon--inline" viewBox="0 0 24 24"
//        aria-hidden="true" focusable="false">…</svg>
```

- Das Symbol ist immer `aria-hidden="true"` und `focusable="false"`, ohne `<title>`. Den Namen trägt immer der umgebende Knopf bzw. die Überschrift.
- Größen in rem/em, sie wachsen also mit der Schriftgröße. `inline` hält die 1,2 rem Breite aus der Orientierung, damit Taskleisten-Tests dort gültig bleiben.
- `AppIcon` nimmt `AppId`. Die vorbereiteten Namen `pwmanager` und `lexikon` liegen nur in `ICONS` und werden erst nutzbar, wenn die jeweilige App-ID existiert.
- Gemeinsamer Baustein `Svg({ paths })`: Den kann der Orientierungs-Change für seine Avatare nutzen bzw. umgekehrt. Wer zuerst umsetzt, legt ihn an.
- Einsatz: Desktop-Kachel (`.desktop-icon .icon`), `Window`-Kopf (vor `<h2>`, Abstand 0,4 rem), Fensterknöpfe der Taskleiste (Platz aus der Orientierung), Smartphone-Kachel (`.phone-icon .icon`), dazu Hilfe-Knopf und Geräte-Kennung (`UiIcon`).
- Die Orientierungs-Spec „Platz für ein App-Symbol“ enthält den Übergangssatz, dass `AppIcon` bis zu diesem Change das heutige Symbol liefert. Nach dem Archivieren der Orientierung steht er in `openspec/specs/fake-desktop`. Task 1.2 nimmt ihn per MODIFIED-Delta heraus. Heute geht das noch nicht, weil die Anforderung auf `main` noch fehlt und `validate` sonst scheitert.

### D4 Neon-Stil: fünf Farbgruppen (Empfehlung Frage N2)

| Gruppe | Token | Farbe | Kontrast auf bg / panel / panel2 |
|---|---|---|---|
| Kommunikation | `--c-cyan` | #3ef2ff | 14,1 / 12,6 / 11,1 |
| Web | `--c-sky` (neu) | #6cc4ff | 10,1 / 9,0 / 7,9 |
| Wissen (Handbuch, Pinnwand, Lexikon) | `--c-magenta` | #ff7ad9 | 8,3 / 7,4 / 6,5 |
| Werkzeuge | `--c-lime` | #9dff7a | 15,7 / 14,0 / 12,3 |
| Sicherheit | `--c-violet` (neu) | #b49bff | 8,4 / 7,4 / 6,5 |

- Alle liegen weit über 3:1 (Nicht-Text-Kontrast) auf jeder Fläche, auf der ein Symbol steht: Desktop-Kachel und Smartphone-Kachel (`panel2`), Titelleiste (`panel2`), Taskleiste (`panel`). `theme.test.ts` bekommt die Paare in `UI_BORDER_PAIRS`.
- **Bewusst nicht verwendet:** `--c-warn` (Hilfe und Tipps), `--c-danger` und `--c-remote` (fremdes Gerät). So bleibt jede dieser Farben eindeutig. Der Test prüft, dass keine Gruppenfarbe einem dieser Tokens gleicht, und zu `--c-remote` einen Abstand ΔE ≥ 15, wie der Orientierungs-Change ihn für Figurenfarben vorsieht.
- Die genauen Werte von `sky` und `violet` darf UX noch fein abstimmen, solange der Test grün bleibt.
- Farbe ist hier reine Zierde und trägt keine Information, die nicht auch als Text dasteht.
- *Alternativen:* einheitlich Cyan (B) oder je App eine eigene Farbe (C). Bei 14 Apps gibt es nicht genug unterscheidbare Neon-Töne, die nicht mit warn, danger, remote oder den Figurenfarben kollidieren. Siehe Frage N2.

### D5 Ruhiger Glow und Abgrenzung zum Hinweissystem (Empfehlung Frage N3)

```css
.app-icon { color: var(--icon-c); filter: drop-shadow(0 0 2px color-mix(in srgb, var(--icon-c) 60%, transparent)); }
.app-icon--inline { filter: drop-shadow(0 0 1px color-mix(in srgb, var(--icon-c) 60%, transparent)); }
.app-icon--ui { color: currentColor; filter: none; }
.no-effects .app-icon { filter: none; }
@media (forced-colors: active) { .app-icon { filter: none; color: currentColor; } }
```

| Merkmal | Symbol-Glow (Zierde) | Hervorhebung `attn`/`tip-target` (Hinweis) |
|---|---|---|
| Wo | nur an den Linien des Symbols (`filter` am `<svg>`) | Rahmen um die ganze Kachel samt Beschriftung |
| Form | weicher Schein von 1–2 px | 3-px-Umriss, Abstand 3 px, Schein 0,7 rem |
| Bewegung | nie | drei Pulse, dann ruhig |
| Wann | immer, bei jeder App | nur am einen Ziel (Vorrang-Regel im Orientierungs-Change) |
| Text | – | dazu „Neu“ bzw. ein Tipp |

- Die Regeln für `.app-icon` enthalten nie `outline`, `box-shadow`, `animation` oder `transition`. Das prüft ein Test.
- Am `attn`-Element ändert sich der Symbol-Glow nicht: kein stärkerer Schein und keine Farbänderung. So hängt „hier geht es weiter“ allein am Rahmen.
- Der Glow ist ruhend und keine Bewegung. Bei „Bewegung reduzieren“ bleibt er also. „Effekte aus“ schaltet ihn ab, wie es auch den Schein des `attn`-Rahmens abschaltet. So gilt eine einfache Regel: Effekte aus heißt kein Leuchten.
- `forced-colors`: Filter aus, Farbe aus dem Knopf, also `ButtonText`. Die Kachel bekommt `border-color: ButtonBorder`, damit sie als Fläche erkennbar bleibt.
- *Glow-Stärke:* 2 px bei 60 % gegenüber 4 px + 8 px (kräftig) oder gar keinem Glow, siehe Frage N3 und die Vorschau.

### D6 Fenstertitel, Taskleiste und Badges

- **Titel:** `<header class="window-title"><AppIcon name={app} size="inline"/><h2 …>{title}</h2> … </header>`. Das Symbol steht außerhalb von `<h2>`, damit `aria-labelledby` des Fensters nur den Titel liefert. Der Name des Schließen-Knopfs bleibt „{title} schließen“.
- **Taskleiste:** Im Knopf (`.taskbar-item` nach dem Orientierungs-Change) steht das Symbol vor dem Text. Der zugängliche Name bleibt der App-Name, auch für `getByRole('button', { name: 'Terminal' })`. Text bleibt sichtbar, solange er passt. Bei Platzmangel zeigt die Taskleiste seit `add-lexikon-verweise` nur die Symbole (Name als `aria-label`/`title`) und danach „+N“ mit einer Liste. Die Linien-Symbole in Gruppenfarbe machen diesen Modus erst gut erkennbar; die Liste zeigt Symbol und Namen.
- **Fern-Fenster (`.window.remote`):** Das Symbol behält die Farbe seiner Gruppe. Den Unterschied zeigen der doppelte Rahmen, der Titel in `--c-remote` und der Zusatz „– auf ag-pc“. Das Symbol nimmt also nicht die Akzentfarbe an.
- **Badges:** „Neu“ und die Zahl-Pille bleiben, wo sie sind (Kachel bzw. Beschriftung), und überdecken das Symbol nicht. Zugängliche Namen („Mail, neu, 2 ungelesen“) ändern sich nicht.
- **Smartphone:** dieselbe Komponente. Die abgerundete Kachel bleibt als vertraute Handy-Form, darin steht das Linien-Symbol. *Begründung:* Der Prolog ist der erste Kontakt mit NEON. Dieselbe Symbolsprache auf beiden Geräten zeigt, dass der Browser auf dem Smartphone und auf dem Notebook dasselbe Werkzeug ist. Die Raute verbindet die NEON-App am Smartphone mit dem NEON-Chat auf dem Desktop.

### D6a Übrige Zeichen nach der Suche (Task 3.6)

- **Durch Symbole ersetzt:** Verweis-Marke 📖 im Spieltext und der Lexikon-Knopf in Kryptolabor/Netzwerkkarte zeigen das Lexikon-Symbol (im Text als `plain`: Textfarbe, ohne Schein; der Knopf mit Gruppenfarbe). Die Marke 📌 an gesammelten Hinweisen zeigt das Pinnwand-Symbol (`plain`).
- **NEON-Website-Logo** (`pages.tsx`, Startseite und Team-Seite): zeigt das Raute-Symbol der App NEON (`plain`) statt „◆“, weil es für NEON steht und je nach System anders aussah (Review S6).
- **Bewusst Text geblieben**, weil sie für keine App stehen (Inhalts- oder Bedienzeichen):
  - „💡“ vor Tipp-Texten (`Feedback.tsx`, `check.tipYes`/`check.tipNo` in `ui.ts`), „💬“ vor der Rückmeldung von Nyx im Bericht (`mail/ReportCompose.tsx`), 💻 in Nyx' Nachricht `nyx.laptop` (Story-Text).
  - Inhaltszeichen in den Apps: „▣ Die Kiste“ (Logo der fiktiven Website, keine App), 🔗 (Link im Chat), 📎 und 🔒 (Anhang, verschlüsselte Mail), 📄/📁/🔒 in der Dateien-App, 🔒 in Netzwerkkarte und Browser-Adresszeile.
  - Bedienzeichen: 📶 🔋 (Smartphone-Statuszeile), ⚙ (Einstellungen), ◎/▾/▴ (Aufgabe), ✕, ✔, ✦ (Rang-Overlay), ⚠ und „…“ beim Verbinden.
  - Der Test `neon.ui.test.tsx` „3.6“ scannt `src/ui/**/*.tsx` und `ui.ts` auf frühere App-Zeichen und führt die Ausnahmen als Liste.

### D7 Notebook-Rahmen mit Außenabstand (Empfehlung Frage N4)

Maße in px bzw. `vmin`, unabhängig von der Schriftgröße. Sie stehen als CSS-Variablen am `.notebook.framed`, damit Tests sie lesen können:

| Variable | Normal | Schmal |
|---|---|---|
| `--nb-gap` (Außenabstand links, rechts, oben) | `clamp(8px, 2vmin, 32px)` | 4px |
| Abstand unten (unter der Unterseite) | `calc(var(--nb-gap) / 2)` | 4px |
| `--nb-bezel` (Einfassung links, rechts, oben) | 14px | 4px |
| `--nb-chin` (Einfassung unten) | 22px | 4px |
| `--nb-base` (Unterseite) | 16px | 0 (ausgeblendet) |

Rechnung bei 1024 × 768 (normal, `--nb-gap` = 15,36 px):
- Breite: 1024 − 2 · 15,36 − 2 · 14 = 965 px, also **94,3 %**.
- Höhe: 768 − 15,36 − 7,68 − 14 − 22 − 16 = 693 px, also **90,2 %**.
- Die bestehende Zusage (≥ 94 % × 90 %) bleibt also erhalten.
- Bei 1366 × 768 gilt dieselbe Höhe. Bei 1920 × 1080 ist der Abstand 21,6 px, bei 2560 × 1440 28,8 px.

**Gehäuse erkennbar machen:**
- Die Einfassung bekommt eine 1-px-Kante in `--c-border`, die gegen den Seitenhintergrund (`bg`) 4,4:1 erreicht. Heute ist die Kante innen und kaum sichtbar.
- Dazu kommt ein ruhiger Schlagschatten nach unten (`0 1rem 2rem rgb(0 0 0 / 55%)`), **kein** farbiger Glow, damit der Rahmen nicht wie ein Hinweis wirkt.
- Die Unterseite wird 16 px hoch, mit Griffmulde und einer hellen Oberkante in `--c-line`.
- Der Seitenhintergrund bleibt der radiale Verlauf.

**Varianten** (alle berücksichtigt):
1. *Normal:* wie oben.
2. *Schmal:* bei `max-width: 1023px` oder „Sehr groß“ mit `max-height: 799px`. Abstand 4 px, Einfassung 4 px, keine Unterseite, kein Kamerapunkt. Bei 1024 × 768 „Sehr groß“: Display 1008 × 752 px. Automatisch ausgeblendet wird der Rahmen weiter nie.
3. *Rahmen aus* (Einstellung): Vollfläche wie heute, ohne Abstand.
4. *Ohne Container-Unterstützung:* Vollfläche, wie heute.
5. *Smartphone-Szene:* unverändert, ohne Rahmen.

Alle vier Desktop-Hintergründe liegen im Display (`.notebook-screen`) und sind davon unabhängig. Ihr `maxColor` grenzt an `--c-line` (Displaykante) und nicht an das Gehäuse. Es ändert sich nichts an `backgrounds.ts`.

`notebook.test.tsx:142-146` wird bewusst umgestellt: Statt fester px-Werte liest der Test die Variablen und berechnet die Displaygröße für 1024 × 768, 1366 × 768, 1920 × 1080 und die schmale Variante. Erwartet werden ≥ 94 % × 90 % und ein Abstand von ≥ 12 px bei 1024 × 768 bzw. ≥ 20 px bei 1920 × 1080.

### D8 Nur eigene Mittel, CSP unverändert

- `icons.ts` enthält nur Pfaddaten. Ein Test rendert alle Symbole und prüft, dass kein `href`, `xlink:href`, `url(` und kein `http` vorkommt.
- `styles.css`: kein `@import`, kein `@font-face`, kein `url(` mit Schema. Das prüft ein Test.
- `CSP` aus `vite.config.ts` wird per Test gegen den heutigen Wortlaut verglichen und darf sich nicht ändern.
- `package.json`: Ein Test bestätigt, dass die Laufzeitabhängigkeiten genau `react` und `react-dom` sind. Bei Variante B oder C entfällt dieser Test bzw. wird angepasst.
- Nach `npm run build` prüft eine Task, dass `dist/` keine Font-Dateien und keine Verweise auf `fonts.googleapis`, `use.fontawesome`, `unpkg`, `jsdelivr` oder `cdn` enthält. Lexikon-Links auf Wikipedia und Klexikon sind gewollte Navigation und bleiben erlaubt.

### D9 Reihenfolge und Berührungspunkte

Die Umsetzung kommt **nach** `add-orientierung-und-hinweise`. Berührungspunkte:

| Thema | Orientierung legt fest | Neon-Optik ergänzt |
|---|---|---|
| Taskleiste | Zonen, `.taskbar-item`, Scrollbereich der Fensterknöpfe (D3, D9, D10) | Symbol im Fensterknopf, keine eigene Leiste |
| Hilfe-Knopf | „💡 Hilfe“ in `--c-warn`, ohne Füllung | 💡 wird `UiIcon name="help"` (ohne Glow) |
| Geräte-Kennung | „💻 Dein Notebook“, „⇄ ag-pc“, `--c-remote` | 💻/⇄ werden `device`/`remote`, Farbe vom Text |
| Zahl-Pille | ruhige Pille statt ✉ (D5) | bleibt, überdeckt das Symbol nicht |
| Vorrang-Regel, `attn` | höchstens ein leuchtendes Symbol (D4) | Symbol-Glow ändert sich am Ziel nicht (D5) |
| Fern-Fenster | `.window.remote`, `--c-remote` | Symbol behält Gruppenfarbe |
| `AppIcon`-Schnittstelle | `AppIcon({ app })`, 1,2 rem, Übergang mit Emoji (Spec „Platz für ein App-Symbol“) | füllt sie mit SVG, ergänzt `size` und `UiIcon`, streicht den Übergangssatz (Task 1.2) |
| Avatare | Inline-SVG, 1,5 rem (D19) | gemeinsamer Baustein `Svg` |
| Farben | `--c-p-*`, `--c-remote` | `--c-sky`, `--c-violet`. Ein gemeinsamer Abstandstest in `theme.test.ts` |
| Bericht als Mail (D17) | App „Bericht“ entfällt, Formular als „Bericht verfassen“ in der Mail-App | kein App-Symbol `bericht` mehr; `UiIcon name="report"` am Knopf „Bericht verfassen“ |
| Spielstand | v10 | keine Änderung |

`add-anmeldung-fremde-geraete`: Das Symbol `pwmanager` (Schlüssel, Gruppe Sicherheit) ist vorbereitet. Kommt der Anmelde-Change zuerst, erzwingt `Record<IconName, …>` das Symbol ohnehin. Kommt er danach, steht es schon bereit, und die App braucht nur ihren Eintrag in `DESKTOP_APPS`.

`add-lexikon-verweise`: Das Symbol `lexikon` ist vorbereitet, wird aber nur genutzt, wenn eine Lexikon-App kommt.

Konflikte in Dateien: `Desktop.tsx`, `Phone.tsx`, `styles.css`, `theme.ts`, `theme.test.ts`. Deshalb wird erst nach dem Merge von Orientierung auf dessen Stand begonnen.

## Risks / Trade-offs

- [Eigene Symbole wirken laienhaft] → Raster 24 px, einheitliche Strichstärke 2, nur Grundformen. Prüfung in der Vorschau und per UX-Blick vor dem Merge. Lässt sich später gegen Lucide-Pfade tauschen, ohne die API zu ändern (D1 B).
- [Glow macht Linien bei kleiner Größe unscharf] → In Titel und Taskleiste nur 1 px. Browser-Check bei 1024 × 768 in allen drei Schriftgrößen.
- [Cyan-Symbol neben Cyan-`attn`-Rahmen] → Die Unterscheidung liegt in der Form (Rahmen statt Linien-Schein), in der Bewegung und im „Neu“. Prüfung in der Vorschau, und der Test sichert, dass `.app-icon` keinen Rahmen und keine Animation hat.
- [Kleineres Display auf großen Bildschirmen] → Höchstens 2 · 32 + 28 px Breite, bei 2560 × 1440 also etwa 3,5 %. Bei 1024 × 768 bleibt die Zusage von 94 % × 90 %.
- [`filter: drop-shadow` kostet Leistung] → Es sind wenige kleine Elemente ohne Animation, also unkritisch. Animierte Hintergründe liegen in einer eigenen Ebene.
- [Bestehende Tests mit festen Rahmenmaßen] → werden bewusst auf die Variablen umgestellt (Task 5.x).

## Migration Plan

1. Nach dem Merge von `add-orientierung-und-hinweise`: Branch von `main`.
2. Tokens und Kontrasttests, danach `icons.ts`, `AppIcon` (Schnittstelle aus der Orientierung) und `UiIcon` mit Tests.
3. Einsatz auf Desktop, Titel, Taskleiste, Smartphone und UI-Symbole der Orientierung.
4. Notebook-Rahmen mit CSS-Variablen und umgestellten Tests.
5. Build-Prüfung und Browser-Check.

Kein Spielstand, keine Migration. Zurückrollen heißt, den Merge-Commit zurückzunehmen.

## Open Questions

Keine. Die Fragen N1–N4 sind entschieden, jeweils nach Empfehlung (`docs/reviews/2026-12-13-plan-neon-optik-fragen.md`, Abschnitt „Entscheidungen“):

- **N1:** eigene Linien-SVGs (D1 A). Keine Lizenzdatei und kein Hinweis in „Für Erwachsene“ nötig.
- **N2:** fünf Farbgruppen (D4).
- **N3:** ruhiger Schein mit 2 px, inline 1 px (D5).
- **N4:** mittlerer Abstand `clamp(8px, 2vmin, 32px)` (D7). Die Zusage 94 % × 90 % bei 1024 × 768 bleibt.

Folge aus `add-orientierung-und-hinweise` (D17 dort, F7 entschieden): Die App „Bericht“ entfällt. Das Formular steht als „Bericht verfassen“ in der Mail-App. Das frühere App-Symbol bleibt nur als UI-Symbol `report` am Knopf „Bericht verfassen“. Es hat die Textfarbe und keinen Glow, wie Hilfe und Gerät. So gilt weiter die Regel: leuchtende Gruppenfarben nur für Apps.
