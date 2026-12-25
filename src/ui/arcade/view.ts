import type { GameRun, Level, RuleCard } from '../../logic/arcade/types';

/** Was das Bild über den Zustand hinaus wissen muss: Richtung der letzten Bewegung und ob die Katze versetzt wurde. */
export interface BoardView {
  /** Das Feld gehört zum Zustand: Nach einem Wechsel passt der alte Zug nie auf das neue Feld. */
  level: Level;
  run: GameRun;
  /** Letzter Schritt nach oben (+) oder unten (−). */
  dy: number;
  /** Zählt Versetzungen und neue Runden. Dann gleitet nichts quer über das Feld. */
  spawn: number;
  /** Neue Runde: Auch Drohnen und Funken stehen ohne Gleiten am Anfang. */
  round: number;
  /** Hier hat eine Drohne die Katze erwischt. */
  hit: { x: number; y: number } | null;
}

export const firstView = (level: Level, run: GameRun): BoardView => ({ level, run, dy: 0, spawn: 0, round: 0, hit: null });

export const newRound = (v: BoardView, level: Level, run: GameRun): BoardView => ({ level, run, dy: 0, spawn: v.spawn + 1, round: v.round + 1, hit: null });

export function advance(v: BoardView, run: GameRun, card: RuleCard | null = null): BoardView {
  const hit = run.events.includes('drohne');
  const back = hit || (card?.then === 'start' && !run.done && run.events.includes(card.when));
  return { ...v, run, dy: back ? 0 : run.y - v.run.y, spawn: v.spawn + (back ? 1 : 0), hit: hit ? { x: v.run.x, y: v.run.y } : back ? null : v.hit };
}
