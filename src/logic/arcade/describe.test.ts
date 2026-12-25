import { step, start } from './core';
import { look, tell } from './describe';
import { DACH, MAUER, movesOf, STANDARD } from './levels';
import type { GameRun, Move } from './types';

const after = (moves: Move[], from: GameRun = start(DACH, STANDARD)) => moves.reduce((r, m) => step(DACH, r, m), from);

describe('Dachkatze: Umschauen und Ansagen', () => {
  it('Umschauen nennt Wände, Drohne, Funken und Ausgang in Feldern', () => {
    expect(look(DACH, start(DACH, STANDARD))).toBe(
      'Rechts: 4 Felder frei, dann eine Wand, 1 hoch. Links: gleich der Rand. Nächste Drohne: 9 Felder rechts, fliegt nach rechts. Nächster Funke: 2 Felder rechts, 2 hoch. Ausgang: 13 Felder rechts.',
    );
  });

  it('ohne Drohnen und ohne Funken steht das da; am Schnellstart zählen Mauerhöhe und Schild', () => {
    const run = start(DACH, { ...STANDARD, drohnen: 0 });
    const all = ['2,3', '4,1', '6,5', '8,2', '11,4', '12,1'];
    expect(look(DACH, { ...run, taken: all })).toContain('Keine Drohne. Kein Funke mehr da.');
    expect(look(MAUER, start(MAUER, STANDARD))).toBe('Rechts: 3 Felder frei, dann eine Wand, 4 hoch. Links: 1 Feld frei, dann der Rand. Keine Drohne. Schild: 8 Felder rechts, 9 hoch. Ausgang: 9 Felder rechts.');
  });

  it('Ansagen sind kurz und sagen, wo die Katze ist', () => {
    const one = after(movesOf('R'));
    expect(tell(DACH, one, one.events)).toBe('Feld 2, am Boden.');
    const wall = after(movesOf('RRRRR'));
    expect(tell(DACH, wall, ['funke', 'wand'])).toBe('Funke! Rechts ist eine Wand. Feld 5, am Boden.');
    const up = after(movesOf('RRRS'));
    expect(tell(DACH, up, up.events)).toBe('Feld 4, 1 hoch, in der Luft.');
    expect(tell(DACH, { ...one, taken: ['4,1'], events: ['drohne'] }, ['drohne'])).toContain('Drohne! Zurück zum Start. Deine Funken bleiben.');
    expect(tell(DACH, { ...one, done: true, taken: [] }, ['tuer'])).toBe('Die Katze ist am Ausgang! Diesmal ohne Funken.');
  });
});
