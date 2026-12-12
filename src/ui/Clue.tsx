import type { ReactNode } from 'react';
import { useGame } from '../engine/GameContext';

/** Sammelbare Textstelle: Klick oder Enter legt den Hinweis auf die Pinnwand. */
export function Clue({ id, children }: { id: string; children: ReactNode }) {
  const { state, act } = useGame();
  const collected = state.clues.includes(id);
  return (
    <button
      type="button"
      className={`clue ${collected ? 'collected' : ''}`}
      title={collected ? 'Schon auf der Pinnwand' : 'Als Hinweis sammeln'}
      aria-label={`${typeof children === 'string' ? children : ''} – ${collected ? 'gesammelt' : 'als Hinweis sammeln'}`}
      onClick={() => act({ type: 'collectClue', id })}
    >
      {children}
      {collected && <span aria-hidden="true"> 📌</span>}
    </button>
  );
}
