# Review: Ports heißen „Port“ statt „Tür“ (Befund Selbsttest, 2026-12-13)

**Befund:** „Offene Türen“ war für Ports unpassend. Die Tür-Metapher zog sich durch rund 45 Stellen.
**Entscheidung (Nutzer:in):** Metaphern sind in Erklärungen gut. In der Oberfläche steht der korrekte Begriff, und bei Unklarheiten hilft der Lexikon-Verweis.

**Umsetzung (Dev-Agent, Commit 1630f4f, dazu zwei Commits Orchestrator):**
- Oberfläche und Spieltexte nennen jetzt „Port“ bzw. „offene Ports“: Terminal (`scan`-Hilfe und -Ausgabe), Netzwerkkarte, Tipps und Chat (user/admin/root), Rang-Text, Ethik-Satz. Nyx sagt beim Scan „prüft, welche Dienste ein Gerät anbietet“, weil „Port“ auf Nyx' Spoiler-Liste steht.
- Handbuch „Ports“ und Lexikon „Ports und Dienste“ beginnen mit dem markierten Vergleich „Ports sind wie nummerierte Türen eines Geräts …“. Danach heißt es nur noch „Port“, ergänzt um „Daten kommen mit Adresse und Portnummer an …“.
- Bewusst geblieben: der Router als „Tür zum Internet“ und die echte Tür des Jugendtreffs.
- Die vorhandenen Lexikon-Verweise auf `ports-dienste` in den Tipps bleiben. Terminalzeilen zeigen keine Verweise.
- Neuer Test `src/content/ports-begriff.content.test.ts`: kein „Tür“ in Spieltexten außer der Ausnahmeliste, und Handbuch und Lexikon erklären den Vergleich.
- Die toten Schlüssel `map.scanned` und `map.scannedNone` sind entfernt.

**Lektorat (Sonnet, lesend):** 0 Muss. Grammatik und Genus stimmen, Platzhalter und Verweise sind intakt, fachlich korrekt. Soll (toter Schlüssel) behoben.
**Lesebudget M3 (admin):** 900, unverändert.
**Browser (M3 admin, 1280×800):**
- `scan 10.0.0.1` zeigt „Offene Ports von kiste-router (10.0.0.1)“.
- Netzwerkkarte, Drucker gescannt: „Offene Ports“ im Detailfeld, Live-Meldung „Offene Ports gefunden: 2“, kein „Tür“ im Fenster.

**Prüfungen:** 1766 Tests grün, `tsc -b` und Build grün.
