import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import { HINTS, HINT_CHIPS } from './de/texts';
import { resolveText } from '../logic/text';
import { createReducer } from '../engine/reducer';
import type { GameState } from '../engine/types';
import { directM2, playM2 } from '../test/m2';
import { directM3, playM3 } from '../test/m3';
import { directM4, playM4 } from '../test/m4';
import { restoreState } from '../engine/persistence';
import { SAVE_V8_SCAN } from '../engine/fixtures/saveV8';

/**
 * Review M4, M1: Jeder Chip einer Hinweisstufe muss zu Beginn seines Rätsels funktionieren, also ohne „Pfad unbekannt“
 * und ohne Fehlversuch. Generisch für alle Missionen: Die Durchspiel-Helfer liefern die Zustände, der erste Zustand mit
 * dem jeweiligen Rätsel ist der Start seines Beats.
 */
const reducer = createReducer(BEATS);
const run = (s: GameState, raw: string) => reducer(s, { type: 'terminalRun', raw, now: 1_000 });
const fails = (s: GameState) => s.puzzle?.totalFails ?? 0;

function puzzleStarts(states: GameState[], into: Map<string, GameState>) {
  for (const s of states) if (s.puzzle && Object.hasOwn(HINT_CHIPS, s.puzzle.id) && !into.has(s.puzzle.id)) into.set(s.puzzle.id, s);
}

function collect(): Map<string, GameState> {
  const starts = new Map<string, GameState>();
  puzzleStarts(playM2(directM2({ style: 'user' })), starts);
  puzzleStarts(playM3(directM3({ style: 'user' })), starts);
  puzzleStarts(playM4(directM4({ style: 'user' })), starts);
  return starts;
}

/** Startzustand je Rätsel mit Chips (Stil user). */
const STARTS = collect();

describe('Hinweis-Chips funktionieren zu Beginn ihres Rätsels (alle Missionen)', () => {
  it('jedes Rätsel mit Chips kommt in einem Durchspiel vor', () => {
    expect([...STARTS.keys()].sort()).toEqual(Object.keys(HINT_CHIPS).sort());
  });

  const cases = Object.entries(HINT_CHIPS).flatMap(([id, levels]) =>
    Object.entries(levels).map(([level, chips]) => [id, level, chips!] as const),
  );

  it.each(cases)('%s, Stufe %s: kein „Pfad unbekannt“, kein Fehlversuch', (id, _level, chips) => {
    let s = STARTS.get(id)!;
    const before = fails(s);
    for (const chip of chips) {
      s = run(s, chip);
      expect(s.flags.includes('path.unknown') || s.terminal.lines.some((l) => l.key === 'path.unknown'), `${id}: ${chip}`).toBe(false);
    }
    expect(fails(s), id).toBe(before);
  });

  it('der Test schlägt bei einem Chip ohne Ordner an', () => {
    const s = run(STARTS.get('caesar')!, 'caesar 7 notiz-technik-ag.txt');
    expect(s.terminal.lines.some((l) => l.key === 'path.unknown')).toBe(true);
  });
});

describe('Mission 4: H3-Chips lösen das Rätsel, auch aus dem Stand vom Ende von Mission 3', () => {
  const fromV8 = reducer(restoreState(SAVE_V8_SCAN, 1), { type: 'closeOverlay', now: 1 });
  const m4 = playM4({ ...fromV8, settings: { ...fromV8.settings, style: 'user' } }, { way: 'b' });
  const starts = new Map<string, GameState>();
  puzzleStarts(m4, starts);

  it.each([
    ['caesar', 'caesar.read:notiz'],
    ['pruefsumme', 'hash.diff:backup-neu'],
    ['gruss', 'caesar.read:gruss'],
  ])('%s', (id, flag) => {
    let s = starts.get(id)!;
    expect(s.remote?.cwd).toBe('/home/kiste');
    for (const chip of HINT_CHIPS[id][3]!) s = run(s, chip);
    expect(s.flags).toContain(flag);
  });

  it('jeder Chip steht wörtlich in seiner Hinweisstufe', () => {
    for (const id of ['caesar', 'pruefsumme', 'schluessel', 'gruss']) {
      for (const [level, chips] of Object.entries(HINT_CHIPS[id])) {
        const text = resolveText(HINTS[id][Number(level) - 1], 'user');
        for (const chip of chips!) {
          // Der Schlüssel steht im Text nur als Hinweis auf die Pinnwand, nicht als „•••“.
          const expected = chip.replace(/ •••$/, '');
          expect(text, `${id} H${level}`).toContain(expected);
        }
      }
    }
  });
});
