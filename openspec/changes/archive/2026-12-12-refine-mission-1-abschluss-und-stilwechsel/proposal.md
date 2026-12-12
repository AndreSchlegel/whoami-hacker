## Why

Nach dem Höhepunkt von Mission 1 folgen drei Overlays, die nur zum Weiterklicken da sind (Rang Spark, Spielstand sichern, Ende). Das Gamedesign-Review (B-S5) nennt das eine Lesestrecke ohne eigene Handlung (Entscheidung O7). Außerdem schlägt das Spiel nur von root nach admin einen Stilwechsel vor; wer im Stil admin festhängt, bekommt keinen Weg zu mehr Hilfe angeboten (Entscheidung O8). Beides soll vor Mission 2 stehen.

## What Changes

- **Ein Abschluss-Overlay** statt drei: Rang Spark, Freischaltungen, Export-Code mit Hinweis und eine Pause ohne Countdown stehen in einem Fenster. Die Beats `m13-export` und `ende` entfallen. Inhalte bleiben, nur die Struktur ändert sich.
- **Spielstand v5**: Migration v4→v5 bildet die entfallenden Beats und Overlays auf den Abschluss ab. Ältere Stände laufen über die Kette weiter.
- **Stilwechsel admin → user**: Im Stil admin bietet Nyx einmalig an, zu user zu wechseln, nach 5 Fehlversuchen im selben Rätsel oder wenn alle drei Hinweise genutzt wurden. Neutral formuliert, ablehnbar, nie wiederholt.
- Der bestehende Vorschlag root → admin wird ebenfalls nur einmal pro Spielstand gemacht (statt einmal pro Rätsel).

Der Prolog bleibt unverändert (Folge-Entscheidung, falls der Playtest es zeigt).

## Capabilities

### New Capabilities
Keine.

### Modified Capabilities
- `progression`: Der Aufstieg nach Mission 1 und die Pause am Missionsende laufen in einem Abschluss-Overlay.
- `hint-system`: Einmaliger Stilwechsel-Vorschlag auch im Stil admin.
- `save-system`: Export-Hinweis am Missionsende im Abschluss-Overlay; Migration auf v5.

## Impact

- `src/content/de/story.ts` (Beats), `src/ui/Overlays.tsx`, `src/content/de/ui.ts`, `src/content/de/texts.ts`
- `src/engine/persistence.ts`, `src/engine/types.ts` (`SAVE_VERSION` 5), Fixture `saveV4`
- `src/logic/hints.ts`, `src/engine/reducer.ts`, `src/ui/HintPanel.tsx`
- Der Change `add-mission-2-unter-der-oberflaeche` plant ebenfalls „v5“; seine Migration wird v5→v6.
