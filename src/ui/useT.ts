import { useCallback } from 'react';
import { useGame } from '../engine/GameContext';
import { TEXTS, type TextKey } from '../content/de/texts';
import { WORLD_PARAMS } from '../content/de/world';
import { fillParams, resolveText } from '../logic/text';
import type { TextDef } from '../engine/types';

type Params = Record<string, string>;

/**
 * Liefert eine Funktion, die Texte im aktuellen Spielstil auflöst.
 * `t(key)` nimmt nur gültige Textschlüssel (Typfehler sonst); `t.def(text)` löst einen Text direkt auf
 * (z. B. gestaffelte Hinweise, die als Text-Definition vorliegen).
 */
export function useT() {
  const { state } = useGame();
  const style = state.settings.style;
  const name = state.name ?? '';
  return useCallback(
    Object.assign(
      (key: TextKey | Exclude<TextDef, string>, params: Params = {}) => {
        const def: TextDef = typeof key === 'string' ? TEXTS[key] : key;
        return fillParams(resolveText(def, style), { ...WORLD_PARAMS, name, ...params });
      },
      {
        def: (def: TextDef, params: Params = {}) => fillParams(resolveText(def, style), { ...WORLD_PARAMS, name, ...params }),
      },
    ),
    [style, name],
  );
}
