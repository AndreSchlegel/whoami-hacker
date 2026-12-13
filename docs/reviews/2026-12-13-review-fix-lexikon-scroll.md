# Review: Fix Lexikon-Scroll (Befund Selbsttest, 2026-12-13)

**Befund:** Ein Lexikon-Begriff, der aus dem Chat geöffnet wurde, schob den ganzen Desktop nach oben. Der obere Fensterrand war danach nicht mehr sichtbar.
**Ursache:** `ArticleView` rief `section.scrollIntoView` auf. Das scrollt alle Vorfahren mit, auch `.game`, `.notebook`, `.notebook-screen` und `.desktop` mit `overflow: hidden`.

**Fix (8ec425c, Merge 4e0c5dd):**
- `src/ui/scrollWithin.ts` scrollt nur den nächsten Container, der wirklich überläuft. Dabei werden `scroll-margin-top` und `clientTop` berücksichtigt, außerdem „Bewegung reduzieren“.
- Der Überschriften-Fokus nutzt `preventScroll`.
- Die vier Rahmen bekommen `overflow: clip` (mit `hidden` als Fallback). Damit können auch andere `focus()`- und `scrollIntoView`-Aufrufe (Terminal, Chat) sie nicht mehr verschieben.

**Review (Sonnet, lesend):** 0 Muss. Die 3 Soll-Punkte sind behoben: scroll-margin, Rahmen des Containers, Container ohne Überlauf überspringen. Die Kann-Punkte sind dokumentiert: Browser ohne `clip` (Safari vor 16) behalten für Fokus und Chat-Scroll das alte Verhalten. Der Begriff-Sprung ist dort trotzdem behoben.

**Browser (1280×800, M2 admin):** Mit dem Sprung zu „Ordner ansehen und Dateien lesen“ bleiben alle Rahmen bei `scrollTop` 0. Der Fensterinhalt ist gescrollt, der Begriff steht 8 px unter der Oberkante, die Titelleiste ist sichtbar.

**Prüfungen:** 1758 Tests grün, `tsc -b` und Build grün.
