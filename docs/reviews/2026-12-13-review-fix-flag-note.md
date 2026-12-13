# Review: Markier-Hinweis der Netzwerkkarte (Befund Selbsttest, 2026-12-13)

**Befund:** Nach dem Scan eines Geräts stand „Markieren ist eine Notiz für dich, kein Befehl.“ Das wirkte wie eine Rückmeldung zum Scan und passte nicht.
**Ursache:** Der Satz sollte den Knopf „Als auffällig markieren“ erklären. Er stand aber unter allen Knöpfen, blieb auch nach dem Markieren stehen, und „kein Befehl“ war unklar.
**Fix (2704b95, Merge):**
- Der Hinweis erscheint nur, solange der Markieren-Knopf da ist (gescannt, nicht markiert, kein Gast-Gerät).
- Er ist per `aria-describedby` an den Knopf gebunden.
- Neuer Text: „Damit hältst du fest: Dieses Gerät ist mir aufgefallen. Am Gerät selbst ändert sich nichts.“

**Review (Sonnet, lesend):** 1 Muss behoben. Der erste neue Text versprach eine Karte auf der Pinnwand, die es aber nur beim Zielgerät gibt (bei anderen Geräten nicht, das würde das Ziel verraten). Soll behoben: Test für Nicht-Ziel- und Gast-Gerät, einfachere Sprache. Die Bedingung entspricht der Sichtbarkeit des Knopfs, Karte und Liste nutzen dasselbe Detailfeld. Das Lesebudget ist nicht betroffen.
**Browser (M3 admin, 1280×800):** Nach dem Scan des Druckers steht der Hinweis unter „Als auffällig markieren“, und die Beschreibung des Knopfs stimmt.
**Prüfungen:** 1767 Tests grün, `tsc -b` und Build grün.
