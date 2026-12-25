import { useGame } from '../../engine/GameContext';
import { useReducedMotion } from '../backgroundStatus';

/** Wahr, wenn sich im Feld etwas gleitend bewegen darf. */
export function useGlide(): boolean {
  const reduced = useReducedMotion();
  return useGame().state.settings.effects && !reduced;
}
