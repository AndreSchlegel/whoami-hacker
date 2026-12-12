import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../engine/GameContext';
import type { ChatMessage, ConvId } from '../engine/types';

/**
 * Laufzeit-Marke „bis hierhin gesehen“ je Unterhaltung (design.md D2). Wird nie gespeichert: Nach dem Neuladen gilt
 * alles Geladene als gesehen, das Badge „ungelesen“ aus `state.unread` bleibt davon unberührt.
 */
export interface SeenStore {
  get(conv: ConvId): number;
  set(conv: ConvId, count: number): void;
  /** Neues Spiel: noch nichts gesehen. */
  reset(): void;
  /** Geladener Spielstand (z. B. per Code): alle seine Nachrichten gelten als gesehen. */
  restore(messages: readonly ChatMessage[]): void;
}

export function createSeenStore(messages: readonly ChatMessage[] = []): SeenStore {
  const counts = new Map<ConvId, number>();
  const restore = (list: readonly ChatMessage[]) => {
    counts.clear();
    for (const m of list) counts.set(m.conv, (counts.get(m.conv) ?? 0) + 1);
  };
  restore(messages);
  return {
    get: (conv) => counts.get(conv) ?? 0,
    set: (conv, count) => void counts.set(conv, Math.max(count, counts.get(conv) ?? 0)),
    reset: () => counts.clear(),
    restore,
  };
}

const SeenContext = createContext<SeenStore | null>(null);

/** Stellt die Marke bereit; alles, was beim Start schon im Spielstand steht, gilt als gesehen. */
export function SeenProvider({ children, store }: { children: ReactNode; store?: SeenStore }) {
  const { state } = useGame();
  const [own] = useState(() => store ?? createSeenStore(state.messages));
  return <SeenContext.Provider value={own}>{children}</SeenContext.Provider>;
}

export function useSeenStore(): SeenStore | null {
  return useContext(SeenContext);
}

/**
 * Liefert für eine geöffnete Unterhaltung den Index der ersten noch nicht gesehenen Nachricht. Nachrichten ab diesem
 * Index werden hervorgehoben. Beim Verlassen der Unterhaltung gilt alles bis dahin Angezeigte als gesehen.
 * Ohne Provider gilt alles beim Öffnen Vorhandene als gesehen.
 */
export function useSeen(conv: ConvId, shown: number): number {
  const store = useSeenStore();
  const [firstUnseen] = useState(() => (store ? store.get(conv) : shown));
  const latest = useRef(shown);
  latest.current = shown;
  useEffect(() => () => store?.set(conv, latest.current), [store, conv]);
  return firstUnseen;
}
