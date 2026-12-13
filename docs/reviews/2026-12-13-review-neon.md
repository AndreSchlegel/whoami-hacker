# Review: add-neon-optik (Branch worktree-agent-aa04f5e202cbeb227)

Datum: 2026-12-13 · Rolle: Code-, A11y- und Spec-Review, nur lesend · Grundlage: `git diff main...HEAD` (6 Commits, 31 Dateien, +972/−152)

**Läufe im Worktree:**
- `npx vitest run`: 61 Dateien, 1747 Tests grün.
- `npx tsc -b`: Exit 0.
- `openspec validate add-neon-optik --strict`: gültig.
- `vite build` mit Ausgabe in den Scratchpad, also ohne Änderung am Worktree:
  - JS 685.251 B, CSS 44.695 B. Das deckt sich mit dem Dev-Bericht (+4,1 KB, Ziel ≤ 5 KB).
  - Keine Treffer für fonts.googleapis, fontawesome, unpkg oder jsdelivr.
- Worktree danach unverändert (`git status` leer).

**Ergebnis:** 0 Muss, 7 Soll, 10 Kann.

Gesamturteil: Die Umsetzung ist sauber und spec-treu.
- Kein Sicherheits- oder Datenschutzproblem gefunden.
- Barrierefreiheit ist korrekt umgesetzt. Kontraste und Rahmenmaße sind richtig gerechnet; ich habe sie nachgerechnet.
- Die Befunde betreffen einen veralteten Erwachsenen-Text, einen Widerspruch im Delta, Testlücken und die noch offene Browser-Abnahme.

---

## Muss

Keine.

---

## Soll

### S1 Erwachsenen-Text nennt noch das Emoji 📖 als Verweis-Marke
- **Fundstelle:** `src/content/de/ui.ts:343`: „Im Spiel führen markierte Begriffe (📖) direkt ins Lexikon …“
- **Befund:** Die Marke ist jetzt das Linien-Symbol `lexikon` (`src/ui/lexikon.tsx:45`, `AppIcon app="lexikon" plain`). Eltern suchen also ein Zeichen, das es im Spiel nicht mehr gibt. Der Emoji-Scan in `neon.ui.test.tsx:141-147` prüft nur sechs Dateien und hat das deshalb nicht gefunden.
- **Fix:** Text ändern, z. B. in „markierte Begriffe (gepunktet unterstrichen, mit Buch-Symbol)“. Optional `src/content/de/ui.ts` in den Emoji-Scan aufnehmen, mit einer Ausnahmeliste nach D6a.

### S2 Delta widerspricht sich: „Taskleiste zeigt alle Einträge“ gegen Symbol-Modus und „+N“
- **Fundstellen:**
  - `openspec/changes/add-neon-optik/specs/fake-desktop/spec.md:15`: „… und die Taskleiste alle Einträge zeigen.“
  - dagegen `specs/app-icons/spec.md` „Symbol-Modus der Taskleiste erkennbar“ und `src/ui/TaskbarWindows.tsx:118-131` mit dem Überlaufknopf „+N“
- **Befund:** Der Satz stammt aus der Haupt-Spec und war schon vor diesem Change ungenau. Dieser Change ersetzt die Anforderung aber per MODIFIED komplett. Er ist also die Gelegenheit, sie mit dem „+N“-Verhalten in Einklang zu bringen. Sonst archiviert er einen bekannten Widerspruch.
- **Fix:** Formulieren als „… und jedes offene Fenster über die Taskleiste erreichbar sein (notfalls über „+N“), Rang und Hilfe sichtbar“.

### S3 Fehlender Test: Symbol-Modus und Liste „+N“ mit Symbolen
- **Fundstellen:**
  - Spec-Szenario „Viele Fenster bei ‚Sehr groß‘“ (`specs/app-icons/spec.md`, Requirement „Symbol-Modus der Taskleiste erkennbar“)
  - `src/ui/taskbar.test.tsx:37-69` (hat bereits gemockte Breiten, `compact` und das Menü)
- **Befund:** Kein Test prüft, dass im Modus `compact` jeder sichtbare Knopf `svg.app-icon.app-icon--<gruppe>` mit `data-icon` seiner App trägt. Ebenso fehlt die Prüfung, dass die Einträge der Liste „+N“ Symbol und Namen zeigen. `neon.ui.test.tsx` deckt nur den Normalmodus ab.
- **Fix:** Den Test in `taskbar.test.tsx` erweitern:
  - Für `.taskbar-windows.compact > .taskbar-win` gilt `iconOf(btn) === app`, und der zugängliche Name ist der App-Name.
  - Für jeden `.taskbar-menu-item` gibt es `svg[data-icon]` und `textContent === label`.

### S4 Fehlender Test: Symbol im Fern-Fenster behält die Gruppenfarbe
- **Fundstellen:**
  - Spec-Szenario „Keine Verwechslung mit dem fremden Gerät“ (`specs/app-icons/spec.md`)
  - `src/ui/styles.css:695-696` (`.window.remote .window-title { color: var(--c-remote) }`)
- **Befund:** Der Code ist richtig. Das Symbol nutzt `--icon-c` und nicht `currentColor`, also färbt die Remote-Titelfarbe es nicht. Abgesichert ist aber nur die Farbtabelle (`theme.test.ts`), nicht der DOM- und CSS-Weg. Eine spätere Regel wie `.remote .app-icon { --icon-c: … }` oder die Umstellung auf `currentColor` bliebe unbemerkt.
- **Fix:** In `neon.ui.test.tsx` einen Desktop im Stand `m2-finden` rendern und das Terminal öffnen. Prüfen, dass das SVG im `.window.remote` die Klasse `app-icon--werkzeug` hat. Dazu prüfen, dass keine CSS-Regel mit `.remote` den Selektor `.app-icon` enthält oder `--icon-c` setzt.

### S5 Leer durchlaufende oder zu enge Tests
- `src/ui/neon.ui.test.tsx:218-222` „Mehrere neue Apps: höchstens ein Hervorhebungsrahmen“:
  - Es fehlt die Prüfung, dass in `desktopStart()` wirklich mehrere Apps neu sind. Ohne neue Apps ist `≤ 1` immer erfüllt.
  - Die zweite Prüfung (`app-icon--tile`) hat mit Schein oder Vorrang nichts zu tun.
  - **Fix:** Mit `expect(state.newApps.length).toBeGreaterThan(1)` die Voraussetzung sichern. Dann `=== 1` erwarten, wenn der Tipp aus ist und Neues da ist. Außerdem prüfen, dass alle SVGs dieselbe Klassenliste haben wie im Zustand ohne Neues.
- `src/ui/neon.ui.test.tsx:186-188` „kein .attn-Selektor verändert .app-icon“:
  - Geprüft werden nur Selektoren, die `.app-icon` enthalten. Regeln wie `.attn svg`, `.attn .icon > *` oder `.desktop-icon.attn .icon { color: … }` rutschen durch.
  - **Fix:** Alle Selektoren mit `.attn` oder `.tip-target` prüfen: kein `svg`, kein `.icon`, kein `.app-icon` im Selektor, kein `filter`/`--icon-c` in den Deklarationen.
- `src/ui/neon.ui.test.tsx:141-147` (Emoji-Scan):
  - Der Scan prüft nur sechs Dateien und eine feste Zeichenliste. Er hat S1 nicht gefunden.
  - **Fix:** Über `src/ui/**/*.tsx` und `src/content/de/ui.ts` scannen. Die Ausnahmen aus D6a als Liste von Datei und Zeichen führen.

### S6 D6a „bewusst Text geblieben“ ist unvollständig
- **Fundstellen, nicht in D6a genannt:**
  - `src/ui/apps/pages.tsx:32` „▣ Die Kiste“, `:68` und `:117` „◆ NEON“ (Website-Logo mit demselben Motiv wie das App-Symbol `neon`)
  - `src/ui/apps/mail/ReportCompose.tsx:124` „💬“ (Rückmeldung von Nyx)
  - `src/ui/apps/Chat.tsx:170` „🔗“
  - `src/ui/apps/Mail.tsx:164/166` „📎“ und „🔒“
  - `src/ui/apps/Dateien.tsx:75` „📄/🔒/📁“ und `:84` „🔒“
  - `src/ui/apps/Netzkarte.tsx:270/305` „🔒“
  - `src/ui/apps/Browser.tsx:44` „🔒“
  - `src/ui/Overlays.tsx:119` „✦“
- **Befund:** Keine dieser Stellen ist ein App-Symbol im Sinne der Spec. Ein Verstoß gegen das MUST NOT liegt also nicht vor. Task 3.6 verlangt aber, die Suche zu dokumentieren. Das NEON-Logo „◆“ steht faktisch für die App NEON und sieht je nach System anders aus.
- **Fix:** Die Stellen in design.md D6a ergänzen (Begründung: Inhaltszeichen, kein App-Symbol). Für das NEON-Logo entscheiden, ob dort `AppIcon app="neon" plain` stehen soll. Das wäre einheitlich und günstig.

### S7 Browser-Abnahme (Task 6.3) und UX-Blick (6.4) stehen aus
- **Befund:** Folgende Punkte sind nur rechnerisch oder per CSS-Text geprüft, jsdom rechnet kein Layout:
  - Layout bei 1024 × 768 „Sehr groß“
  - Symbol-Modus mit „+N“
  - Kürzung des Fenstertitels mit „…“
  - `forced-colors`
  - das Szenario „Konsole ohne CSP-Verstoß“

  Meine Rechnung ist schlüssig (siehe „Geprüft ohne Befund“). Das MUST-Szenario „Gebautes Spiel mit strenger CSP“ ist aber erst im Browser erfüllt.
- **Fix:** Vor dem Merge den Wegweiser aus `docs/reviews/2026-12-13-dev-neon.md` abarbeiten, Schwerpunkte:
  - Chat-Kachel mit `attn` neben ruhendem Cyan-Schein
  - Werkstatt-Symbol bei 1,2 rem
  - forced-colors-Emulation

---

## Kann

- **K1 Fenstertitel: Der Schließen-Knopf kann theoretisch schrumpfen.**
  - Fundstellen: `src/ui/styles.css:228` (`.window-title-main` ohne `flex`), `:231` (`.window-close` ohne `flex: none`).
  - Befund: Der Titel steht jetzt auf `nowrap`. Wird er zu lang, verteilt Flexbox das Schrumpfen anteilig, also auch auf den Knopf, bis zu dessen Inhaltsbreite. Mit den heutigen Längen tritt das nicht auf. Beispiel 1024 × 768 „Sehr groß“: Fenster 832 px, längster Titel etwa 400 px.
  - Fix: `.window-title-main { flex: 1 1 auto; }` und `.window-close { flex: none; }`.
- **K2 API von `AppIcon`.**
  - Fundstelle: `src/ui/AppIcon.tsx:33-40`.
  - Befund: `plain` und `size` lassen sich kombinieren, `size` wird dann still ignoriert. Außerdem erzeugen `AppIcon plain` und `UiIcon` dieselbe Klassenzeichenkette, das ist kleiner doppelter Code.
  - Fix: Eine Prop `variant: 'inline' | 'tile' | 'plain'` statt zwei Props, dazu eine kleine Hilfe `LineIcon({ id, paths, className })`, die beide nutzen.
- **K3 Kein Schutz bei unbekannter App-ID.**
  - Fundstelle: `src/ui/AppIcon.tsx:34` (`ICONS[app].group`).
  - Befund: Die alte Version prüfte mit `Object.hasOwn`. Eine unbekannte ID wirft jetzt einen Fehler. Heute ist das abgesichert, weil `persistence.ts` die App-IDs prüft.
  - Fix: `if (!Object.hasOwn(ICONS, app)) return null;` oder ein `assertNever` im Dev-Modus.
- **K4 Tests auf CSS-Texte.**
  - Fundstellen: `neon.ui.test.tsx:159-164` (exakte drop-shadow-Zeichenkette), `:171-185`, `notebook.test.tsx` (Regex auf Paddings).
  - Befund: Diese Tests sichern Wortlaut ab, kein Verhalten. Zwei echte Risiken fehlen:
    1. die Reihenfolge, denn `.app-icon--ui { filter: none }` muss nach `.app-icon` stehen
    2. die Spec-Pflicht „Bei ‚Bewegung reduzieren‘ SHALL der Schein bleiben“
  - Fix: Die Reihenfolge per Index der Regeln prüfen. Zusätzlich prüfen, dass im Block `@media (prefers-reduced-motion: reduce)` keine Regel `.app-icon` oder `filter` enthält.
- **K5 Knapper Spielraum bei 1024 × 768.**
  - Befund: Die Displayhöhe ist 692,96 px bei geforderten ≥ 692. Jede Änderung um 1 px, etwa an `--nb-chin` oder an der Kante der Unterseite außerhalb von border-box, verletzt die Spec. Der Test fängt das ab.
  - Fix: Ein Kommentar in `styles.css:477`, dass nur etwa 1 px Reserve bleibt.
- **K6 Chat-Kachel ganz in Cyan.**
  - Befund: Der Schein der Gruppe Kommunikation und der `attn`-Rahmen sind beide `#3ef2ff`. Die Abgrenzung liegt in Form, Puls und „Neu“, so wie in D5 akzeptiert.
  - Fix: Im UX-Blick bewerten. Falls nötig, Kommunikation auf einen etwas anderen Ton setzen, z. B. `--c-cyan` gegen einen eigenen Token `comm`. ΔE und Kontrast-Test gelten weiter.
- **K7 Farbfehlsichtigkeit: Gruppenpaare liegen nah beieinander.**
  - Befund: sky/violet ΔE 7,7, magenta/violet 12,1 (Dev-Bericht). Das ist zulässig, weil Form und Name immer dabei sind.
  - Fix: Im UX-Blick ansehen, eventuell violet etwas röter oder heller abstimmen.
- **K8 Rang-Overlay ohne Symbole.**
  - Fundstelle: `src/ui/Overlays.tsx:119`.
  - Befund: Die Liste „Neu“ nennt freigeschaltete Apps mit „✦“. Ein `AppIcon` dort würde die neue App gleich mit ihrem Symbol verbinden. Das ist optional, design.md schließt nur die Missionsauswahl aus.
- **K9 Doppelte `.avatar`-Regel.**
  - Fundstellen: `src/ui/styles.css:208` (4,5 rem, Hintergrund `panel2`, rund) und `:723` (1,5 rem).
  - Befund: Die erste Regel gibt den Chat-SVG-Avataren ungewollt Hintergrund und Rundung. Nach dem Wegfall von `width`/`height` in `Avatar.tsx:27` hängt die Größe nur noch an der zweiten Regel. Das stammt nicht aus diesem Change.
  - Fix: Die erste Regel auf ihren eigentlichen Einsatzort einschränken.
- **K10 Test 3.5 „Gleich in jedem Spielstil“ hat wenig Aussagekraft.**
  - Fundstelle: `neon.ui.test.tsx:127-138`.
  - Befund: `AppIcon` hängt gar nicht vom Spielstil ab. Der Test schadet nicht.
  - Fix: Ihn bei Bedarf auf eine Prüfung der Klassenliste je Stil in einer Schleife verkürzen.

---

## Geprüft ohne Befund

**1. Sicherheit und Datenschutz**
- CSP in `vite.config.ts` unverändert. Der Test `neon.resources.test.ts:8-27` vergleicht sie wörtlich.
- Kein `dangerouslySetInnerHTML` und kein `innerHTML`. Die SVGs entstehen als React-Elemente aus `src/ui/icons.ts` (nur Pfaddaten) in `AppIcon.tsx:13-27`.
- `style` erscheint nur bei `Avatar` (`Avatar.tsx:27`). React setzt es per CSSOM, das ist mit `style-src 'self'` verträglich und war schon vorher so. Die Symbole haben kein `style`-Attribut.
- Keine externen Ressourcen: kein `href`/`url(` in den SVGs (Test `icons.test.tsx:26`), kein `@import`/`@font-face`/externes `url()` in `styles.css`. `index.html` und `dist/` sind sauber.
- Laufzeitabhängigkeiten sind nur `react` und `react-dom`.

**2. Barrierefreiheit**
- `Svg` setzt immer `aria-hidden="true"` und `focusable="false"`, ohne `<title>` (`AppIcon.tsx:15`).
- Das Symbol im Titel steht außerhalb von `<h2>` (`Desktop.tsx:386-391`). Der Fenstername bleibt „Mail“, der Schließen-Knopf heißt „{title} schließen“.
- Fensterknöpfe heißen wie die App (`aria-label` in `TaskbarWindows.tsx:107`).
- Reiter „Bericht verfassen“: Der Name ist unverändert, das Symbol ist verborgen (`Tabs.tsx:73`, `Mail.tsx:263`).
- Umbenennung „💡 Hilfe“ → „Hilfe“:
  - Kein Test bricht. Die Tests nutzen `/Hilfe$/`, `/Hilfe/` oder `'Hilfe'`.
  - `src/content/de/ask.ts:146-147` verweist auf „Hilfe“ und passt jetzt genau.
  - Haupt-Specs nennen nur „Hilfe-Knopf“. Im Repo gibt es keinen Verweis mehr auf „💡 Hilfe“.
- `forced-colors` (`styles.css:459-462`): Filter aus, `currentColor`, Kachel mit `ButtonBorder`.
- `prefers-reduced-motion`: Keine Regel entfernt den Schein. Das ist korrekt, weil der Schein ruht.
- „Effekte aus“: `.no-effects .app-icon { filter: none }` (`styles.css:457`), und `App.tsx:52` setzt `.no-effects` an der Wurzel.
- Kontrast nachgerechnet mit der WCAG-Formel (`theme.ts:162-192`, sRGB-Linearisierung, (L1+0,05)/(L2+0,05)):
  - sky 10,10 / 9,01 / 7,92
  - violet 8,35 / 7,44 / 6,54
  - magenta 8,32 / 7,42 / 6,52 auf bg / panel / panel2
- Die tatsächlichen Hintergründe stimmen mit `ICON_SURFACES` überein:
  - Desktop- und Smartphone-Kachel: `panel2` (`styles.css:168, 224`)
  - Titelleiste: `panel2`
  - Fensterknopf: `panel2` (`:257`)
  - Liste „+N“: `panel` (`:267`)
  - Lexikon-Knopf `.btn`: `panel2`
- Gehäusekante `--c-border` #6872c4: 4,41 gegen bg und 3,46 gegen panel2, das hellste Ende des Verlaufs. Der Schatten darunter dunkelt ab und erhöht den Kontrast.

**3. Glow-Semantik**
- Der Schein ist ein `filter: drop-shadow` am SVG. Die Hervorhebung ist ein `outline` mit `box-shadow`-Puls am Knopf.
- Am `.attn`-Element bleiben die SVG-Klassen gleich (Test `neon.ui.test.tsx:205-216`). `glowTarget` und die Vorrangregel sind unangetastet.
- Bediensymbole und `plain` haben `filter: none`.
- `--c-remote`: kleinster ΔE 86,9 normal und 17,5 unter Farbfehlsichtigkeit (Test ≥ 15). Im Fern-Fenster bleibt die Gruppenfarbe, weil das Symbol `--icon-c` nutzt, nicht `currentColor`.

**4. Layout (nachgerechnet)**
- Notebook-Rahmen bei 1024 × 768 normal:
  - Abstand 15,36 px
  - Breite 1024 − 30,72 − 28 = 965,28 px (94,3 %)
  - Höhe 768 − 15,36 − 7,68 − 14 − 22 − 16 = 692,96 px (90,2 %)
  - Der Ring liegt als `box-shadow` ohne Einfluss aufs Layout, die Kante der Unterseite fällt wegen der globalen border-box nicht ins Gewicht.
  - Sichtbarer Abstand oben 14,36 px, mindestens 12 gefordert.
- Abstand bei 1920 × 1080: 21,6 px, mindestens 20 gefordert.
- Schmale Variante (beide Media-Queries, die Spezifität greift): 1008 × 752. Fenster bei „Sehr groß“: `--win-h` = min(924, 752 − 101) = 651 px, `--win-w` = 832 px.
- Rahmen aus und `@supports not`: kein Abstand.
- Taskleiste: Das Symbol hat feste 1,2 rem und `flex: none`, wie die frühere Emoji-Breite. Die Messkopien in `TaskbarWindows.tsx:170-182` enthalten dieselben SVGs, `fitTaskbar` bleibt also stimmig. Im Modus `compact` misst ein Knopf 2,1 rem + 2 px.
- Fenstertitel: `min-width: 0`, `overflow: hidden`, `text-overflow: ellipsis` und `nowrap` am `<h2>` funktionieren in der Flex-Kette (siehe K1).
- Smartphone: Kachel 3,6 rem mit Symbol 2 rem. Der Hilfe-Knopf ohne Leiste hat Abstand über `.hint-btn:not(.taskbar-item)`.

**5. Code-Qualität**
- `Record<AppId, AppIconDef>` erzwingt ein Symbol für jede App.
- `GLOBE` und `circle()` werden geteilt, Avatar nutzt `Svg`.
- `tabIcon` ist optional und rückwärtskompatibel.
- Bündel +4,1 KB, nachgemessen.

**6. Tests**
- `icons.test.tsx` deckt Abdeckung, Doppelungen, Attribute und Pfadzeichen gut ab.
- `notebook.test.tsx` rechnet die Displaymaße aus den Variablen, statt feste px-Werte zu prüfen, und ist damit belastbar.

**7. Spec-Treue**
- Jedes MUST/SHALL der drei Deltas (app-icons, fake-desktop, attention-highlight) ist im Code erfüllt.
- Ausnahmen:
  - Der Widerspruch in S2.
  - Die CSP-Konsole erfordert noch den Browser-Check (S7).
  - Das MUST NOT gegen Emoji als App-Symbole ist eingehalten. Die übrigen Zeichen sind keine App-Symbole (S6).
# Browser-Abnahme Neon (Orchestrator, 2026-12-13)
Getestet: M4-Direkteinstieg admin, 1024×768, Normal und Sehr groß, Port 4181. Keine Konsolenfehler, nur lokale Netzanfragen.

OK:
- Linien-Symbole in 5 Farben auf dem Desktop, in Fenstertiteln, Taskleiste und „+N“-Liste.
- Notebook-Rahmen mit 15 px Abstand, bei „Sehr groß“ schmal.
- Aufmerksamkeits-Glow (Rahmen um die Mail-Kachel) klar stärker als das Icon-Leuchten.
- Bei 12 Fenstern und „Sehr groß“: 3 Symbole und „+6“, gut erkennbar.

Kann:
- K-B1: Nach dem Szenenwechsel (Enter im Namensfeld) hat `main.game` den Fokus und zeigt einen 3 px gelben Outline-Rahmen um das ganze Bild. Vermutlich älter. Für programmatisch fokussierte Container mit tabindex=-1 `outline: none` setzen bzw. nur `:focus-visible` auf interaktiven Elementen.

## Nachabnahme und UX-Blick (Orchestrator)
Nach den Fixes: kein Fokusrahmen nach Szenenwechsel, Symbole und Farbgruppen auf dem Desktop klar unterscheidbar. K6 (Chat-Cyan = Hinweis-Cyan) und K7 (Farbfehlsichtigkeit sky/violet) akzeptiert: Form, Puls, „Neu“ und Name unterscheiden; Farbabnahme mit Kindern im Playtest.
