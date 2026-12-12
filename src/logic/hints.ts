import type { PuzzleState, Style } from '../engine/types';

/** Ab wann Nyx von sich aus Hilfe anbietet. root: nur auf Anfrage. */
export const HINT_RULES: Record<Style, { fails: number; idleMs: number } | null> = {
  user: { fails: 2, idleMs: 60_000 },
  admin: { fails: 3, idleMs: 120_000 },
  root: null,
};

export const MAX_HINT_LEVEL = 3;
export const STYLE_SUGGESTION_FAILS = 5;

export function newPuzzle(id: string, now: number): PuzzleState {
  return {
    id,
    level: 0,
    fails: 0,
    totalFails: 0,
    lastProgressAt: now,
    offeredAtLevel: -1,
    styleSuggested: false,
  };
}

export function shouldOfferHint(style: Style, p: PuzzleState, now: number): boolean {
  const rule = HINT_RULES[style];
  if (!rule) return false;
  if (p.level >= MAX_HINT_LEVEL) return false;
  if (p.offeredAtLevel === p.level) return false;
  return p.fails >= rule.fails || now - p.lastProgressAt >= rule.idleMs;
}

export function shouldSuggestStyle(style: Style, p: PuzzleState): boolean {
  return style === 'root' && !p.styleSuggested && p.totalFails >= STYLE_SUGGESTION_FAILS;
}

export function requestHint(p: PuzzleState, now: number): PuzzleState {
  return { ...p, level: Math.min(MAX_HINT_LEVEL, p.level + 1), fails: 0, lastProgressAt: now };
}

export function registerFail(p: PuzzleState): PuzzleState {
  return { ...p, fails: p.fails + 1, totalFails: p.totalFails + 1 };
}
