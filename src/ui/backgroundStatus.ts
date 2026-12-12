import { useSyncExternalStore } from 'react';
import type { Level } from '../logic/background/budget';

/**
 * Sparstufe der animierten Hintergründe für diese Sitzung (nicht gespeichert). Die Zeichenschleife stuft still herunter,
 * die Einstellungen zeigen dann „Sparmodus aktiv“. Hochgestuft wird in einer Sitzung nie.
 */
let level: Level = 'full';
const listeners = new Set<() => void>();

export function getSaverLevel(): Level {
  return level;
}

export function setSaverLevel(next: Level): void {
  if (next === level) return;
  level = next;
  listeners.forEach((l) => l());
}

/** Nur für Tests: zurück auf volle Stufe. */
export function resetSaverLevel(): void {
  setSaverLevel('full');
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useSaverLevel(): Level {
  return useSyncExternalStore(subscribe, getSaverLevel, getSaverLevel);
}

/** „Bewegung reduzieren“ des Systems, mit Live-Listener (ohne Neuladen umschaltbar). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, reducedMotion, () => false);
}

const QUERY = '(prefers-reduced-motion: reduce)';

function media(): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null;
}

function reducedMotion(): boolean {
  return !!media()?.matches;
}

function subscribeMotion(l: () => void) {
  const m = media();
  if (!m || typeof m.addEventListener !== 'function') return () => {};
  m.addEventListener('change', l);
  return () => m.removeEventListener?.('change', l);
}
