# Review: „Neu“-Abzeichen am Symbol und Höhe der Netzwerkkarte (Befunde Selbsttest, 2026-12-13)

## „Neu“-Abzeichen (afe927d, Merge 2334ed8)
**Befund:** Wie zuvor die Zahl machte auch „Neu“ unter der Beschriftung die Symbole höher (92 statt 72 px).
**Fix:** Das `.badge` sitzt im `.icon`-Span (Desktop und Smartphone), absolut oben links außen an der Kachel, gegenüber der Zahl. Im Knopfnamen steht „neu“ weiterhin über `aria-label`.
**Browser (M3 admin, 1280×800):** Alle Symbole sind 72 px hoch, mit und ohne „Neu“ oder Zahl. Das „Neu“ berührt das Linien-Symbol nicht. Ausnahme ist der Passwort-Manager mit 91 px, weil seine Beschriftung zweizeilig ist.

## Netzwerkkarte (49777f3 + 2a1c548, Merge 9b5b1f5)
**Befund:** Die Kartenfläche war immer so hoch wie das ganze Netz (mindestens 34 rem, 10:11). Das eigene Gerät (y = 60 %) lag unter dem sichtbaren Bereich.
**Fix:**
- `src/ui/apps/mapBand.ts` berechnet den senkrechten Ausschnitt mit sichtbaren Geräten (±4 %).
- Knoten und Linien werden darauf umgerechnet, die Höhe ist proportional mit gleichen Pixeln je Prozentpunkt (der Mindestabstand bleibt). Die Untergrenze ist `max(9rem, …)`.
- Dazu kommt ein fester Rand `--map-pad: 1.6rem` oben und unten gegen Anschnitt (Review-Soll).
**Browser:**
- Nur das eigene Gerät: Die Karte ist 162 px hoch, das Gerät sofort sichtbar.
- 10 Geräte bei 1280×800: 446 px, ganze Karte im Fenster ohne Scrollen, 42 px Rand.
- Bei 1024×768 (vor dem Rand-Fix) war das eigene Gerät ebenfalls sichtbar.

## Review (Sonnet, lesend)
- „Neu“: 0 Muss, 0 Soll.
- Netzwerkkarte: 0 Muss. Soll (Anschnitt mehrzeiliger Knoten) behoben. Kann behoben: vertauschter JSDoc, Export aus der Komponentendatei.
- Gewollt: Kommen Geräte dazu, wird die Karte höher und die Knoten wandern. Der Fokus bleibt dabei auf demselben Knoten.

**Prüfungen:** 1763 Tests grün, `tsc -b` und Build grün.
