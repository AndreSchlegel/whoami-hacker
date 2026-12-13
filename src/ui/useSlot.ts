import { useEffect, useState } from 'react';
import { useGame } from '../engine/GameContext';

/**
 * Platz für einen Knopf in einer fremden Leiste (Portal, design.md D9): das Element zum Selektor, sobald Desktop oder
 * Smartphone es gerendert haben. Bei jedem Szenenwechsel neu gesucht; ohne Platz `null` (Rückfall auf die feste Lage).
 */
export function useSlot(selector: string): HTMLElement | null {
  const { state } = useGame();
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const find = () => {
      const found = document.querySelector<HTMLElement>(selector);
      setEl((old) => (old === found ? old : found));
    };
    find();
    // Szenenwechsel oder späteres Einhängen der Leiste: kurz nachsehen, bis der Platz da ist.
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(find);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [selector, state.scene]);
  return el?.isConnected ? el : null;
}
