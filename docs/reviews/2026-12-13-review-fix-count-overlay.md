# Review: Fix Zahl-Abzeichen (Befund Selbsttest, 2026-12-13)

**Befund:** Die Zahl ungelesener Nachrichten stand als eigene Zeile unter dem Symbol. Kamen ungelesene Nachrichten dazu, wurde das Symbol höher und die übrigen Elemente verschoben sich.
**Fix:**
- `<Count>` sitzt jetzt im `.icon`-Span von Desktop und Smartphone.
- `.icon` hat `position: relative`, `.icon > .count` sitzt absolut oben rechts (`top: -0.5rem; right: -0.8rem`).
- Die Zahl folgt im DOM auf das SVG und wird darüber gezeichnet.
- Die Chat-Liste behält die Zahl im Textfluss.

**Review (Sonnet, lesend):** 0 Muss.
- Soll 1 behoben: Die Pille schnitt auf dem Desktop das Symbol an. Sie ist jetzt schmaler und sitzt weiter außen.
- Soll 2 behoben: Ein Kommentar erklärt, warum die DOM-Reihenfolge trägt.
- Barrierefreiheit, Beschnitt und forced-colors sind unkritisch.

**Browser (1280×800, M2 admin):**
- Normal: Mail mit „1“ ist 72 px hoch, genauso wie die Symbole ohne Zahl.
- „Sehr groß“: Alle Symbole sind 98 px hoch. Die Pille beginnt bei x = 135,7, das Symbol endet bei 133,4, es gibt also keine Überlappung.

**Prüfungen:** 1758 Tests grün, `tsc -b` und Build grün.

**Offen (nicht Teil des Fixes):** Das Abzeichen „Neu“ unter der Beschriftung macht Symbole ebenfalls höher (92 statt 72 px).
