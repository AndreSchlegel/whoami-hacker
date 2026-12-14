# Review: Timeout für Beat-Schleifen-Tests (2026-12-14)

Anlass: Der Deploy-Lauf 49233992804 ist an Test 7.4 in `src/ui/orientierung.ui.test.tsx` gescheitert (TestTimeoutError, 5000 ms). Lokal braucht der Test etwa 1 s. Das ist der schon bekannte Test, der unter Last wackelt.

Änderung: Test 7.4 und Test 3.4 (beide rendern in einer Schleife jeden Beat neu) bekommen ein eigenes Timeout von 30 s.

Review (Subagent): Kein Muss. Es ist reine CPU-Last, ohne Timer und ohne Warten, also kein versteckter Fehler. Den Vorschlag, auch 3.4 abzusichern, habe ich umgesetzt. Nicht umgesetzt: ein globales `testTimeout` (das Kennzeichen pro Test bleibt so erhalten) und `playAll` in den `describe`-Block ziehen.

Prüfung: 1782 Tests grün, `tsc -b` und Build grün.
