import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { BEATS } from '../content/de/story';
import { createReducer, initialState, type Action } from './reducer';
import { loadLocal, saveLocal } from './persistence';
import type { GameState, Settings } from './types';

type Payload<T> = T extends { now: number } ? Omit<T, 'now'> : T;
export type GameAction = Payload<Action>;

interface GameApi {
  state: GameState;
  /** Dispatch; die aktuelle Zeit wird automatisch ergänzt. */
  act: (a: GameAction) => void;
  emit: (event: string) => void;
}

const Ctx = createContext<GameApi | null>(null);

export const gameReducer = createReducer(BEATS);

export function defaultSettings(): Settings {
  const reduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { style: 'admin', fontSize: 'normal', effects: !reduce };
}

export function GameProvider({ children, initial }: { children: ReactNode; initial?: GameState }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => initial ?? loadLocal() ?? initialState(defaultSettings()));

  useEffect(() => {
    if (state.beat >= 0) saveLocal(state);
  }, [state]);

  const act = useCallback((a: GameAction) => dispatch({ ...a, now: Date.now() } as Action), []);
  const emit = useCallback((event: string) => dispatch({ type: 'emit', event, now: Date.now() }), []);
  const api = useMemo(() => ({ state, act, emit }), [state, act, emit]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useGame(): GameApi {
  const g = useContext(Ctx);
  if (!g) throw new Error('useGame außerhalb von GameProvider');
  return g;
}
