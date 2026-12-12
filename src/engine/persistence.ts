import { decodeSave, encodeSave, InvalidCodeError } from '../logic/saveCodec';
import type { GameState } from './types';

export const STORAGE_KEY = 'whoami-hacker.save';

function isGameState(x: unknown): x is GameState {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<GameState>;
  return (
    s.version === 1 &&
    typeof s.beat === 'number' &&
    !!s.settings &&
    ['user', 'admin', 'root'].includes(s.settings.style) &&
    Array.isArray(s.flags) &&
    Array.isArray(s.messages) &&
    Array.isArray(s.apps)
  );
}

export function saveLocal(state: GameState, storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Speicher voll oder gesperrt (z. B. privater Modus): Spiel läuft ohne Speichern weiter.
  }
}

export function loadLocal(storage: Storage = localStorage): GameState | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearLocal(storage: Storage = localStorage): void {
  storage.removeItem(STORAGE_KEY);
}

export function exportCode(state: GameState): string {
  return encodeSave(state);
}

/** Liest einen Export-Code. Wirft `InvalidCodeError`, ohne irgendetwas zu verändern. */
export function importCode(code: string): GameState {
  const data = decodeSave(code);
  if (!isGameState(data)) throw new InvalidCodeError('Kein Spielstand');
  return { ...data, overlay: null, toast: null };
}
