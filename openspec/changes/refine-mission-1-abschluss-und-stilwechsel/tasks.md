## 1. Tests zuerst

- [x] 1.1 Fixture `src/engine/fixtures/saveV4.ts` (Stände im Export-Overlay, im Beat `ende`, im Rang-Overlay); Tests für Migration v4→v5 und für die Kette ab v1 in `persistence.test.ts`
- [x] 1.2 Engine-Test: Ablauf endet mit einem Abschluss-Overlay `rank-1` und danach im letzten Beat; Tests in `engine.test.ts`/`persistence.test.ts` auf neuen Ablauf anpassen
- [x] 1.3 Logik-Tests für `shouldSuggestStyle` (admin: 5 Fehlversuche, Hinweisstufe 3, einmalig per Flag, nicht im Stil user); Reducer-Test für das Flag

## 2. O7 Abschluss-Overlay

- [x] 2.1 `SAVE_VERSION` 5, Migration v4→v5 in `persistence.ts`
- [x] 2.2 Beats `m13-export` und `ende` entfernen; Overlays `export`/`end` entfernen; Rang-1-Overlay als Abschluss (Rang, Freischaltungen, Export-Code, Pause, Knopf) in `Overlays.tsx`, Texte in `ui.ts`
- [x] 2.3 Testhilfe `src/test/states.ts` anpassen

## 3. O8 Stilwechsel

- [x] 3.1 `hints.ts` und `reducer.ts` (Flag), `HintPanel.tsx` (Ziel nach Stil), Texte in `texts.ts`

## 4. Abschluss

- [x] 4.1 Tastaturprüfung des Abschluss-Overlays im Browser
- [x] 4.2 `openspec validate refine-mission-1-abschluss-und-stilwechsel --strict`, `npm test`, `npm run build`
