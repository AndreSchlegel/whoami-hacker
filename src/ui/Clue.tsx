import type { ReactNode } from 'react';
import { useGame } from '../engine/GameContext';
import { ui } from '../logic/text';

/** Sammelbare Textstelle: Klick oder Enter legt den Hinweis auf die Pinnwand. */
export function Clue({ id, children }: { id: string; children: ReactNode }) {
  const { state, act } = useGame();
  const collected = state.clues.includes(id);
  return (
    <button
      type="button"
      className={`clue ${collected ? 'collected' : ''}`}
      title={collected ? ui('clue.saved') : ui('clue.collect')}
      aria-label={`${typeof children === 'string' ? children : ''} – ${collected ? ui('clue.collected') : ui('clue.collectAria')}`}
      onClick={() => act({ type: 'collectClue', id })}
    >
      {children}
      {collected && <span aria-hidden="true"> 📌</span>}
    </button>
  );
}
