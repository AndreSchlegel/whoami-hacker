import { useCallback } from 'react';
import { useGame } from '../engine/GameContext';
import { TEXTS } from '../content/de/texts';
import { fillParams, resolveText } from '../logic/text';
import type { TextDef } from '../engine/types';

/** Liefert eine Funktion, die Texte im aktuellen Spielstil auflöst. */
export function useT() {
  const { state } = useGame();
  const style = state.settings.style;
  const name = state.name ?? '';
  return useCallback(
    (key: string | TextDef, params: Record<string, string> = {}) => {
      const def = typeof key === 'string' ? (Object.hasOwn(TEXTS, key) ? TEXTS[key] : key) : key;
      return fillParams(resolveText(def, style), { name, ...params });
    },
    [style, name],
  );
}
