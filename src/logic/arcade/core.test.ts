import { clampRules, replay, sparksOf, start, step } from './core';
import { TESTZETTEL } from '../../content/de/arcade';
import { compare, recount } from './judge';
import { BOOST, BOOST_DEMO, DACH, DACH_DEMO, MAUER, movesOf, STANDARD } from './levels';
import type { GameRun, Level, Move, Rules } from './types';

const MOVES: Move[] = ['links', 'rechts', 'springen', 'warten'];

/** Kürzester Weg zu einem Ziel, per Breitensuche über alle erreichbaren Zustände. */
export function solve(level: Level, rules: Rules, goal: (r: GameRun) => boolean, max = 80_000): Move[] | null {
  const key = (r: GameRun) => `${r.x},${r.y},${r.steig},${[...r.taken].sort().join(';')},${r.drones.map((d) => d.x * d.dir).join()},${r.sign}`;
  let layer = [start(level, rules)];
  const seen = new Set(layer.map(key));
  while (layer.length && seen.size < max) {
    const next: GameRun[] = [];
    for (const r of layer)
      for (const m of MOVES) {
        const n = step(level, r, m);
        if (goal(n)) return [...n.moves];
        const k = key(n);
        if (n.done || seen.has(k)) continue;
        seen.add(k);
        next.push(n);
      }
    layer = next;
  }
  return null;
}

describe('Dachkatze: Kern', () => {
  it('gleiche Regeln und Züge ergeben dasselbe', () => {
    expect(replay(DACH, STANDARD, DACH_DEMO)).toEqual(replay(DACH, STANDARD, DACH_DEMO));
  });

  it('die Vorführung holt alle sechs Funken und erreicht die Tür ohne Drohnentreffer', () => {
    let run = start(DACH, STANDARD);
    const hits = DACH_DEMO.filter((m) => (run = step(DACH, run, m)).events.includes('drohne'));
    expect(hits).toEqual([]);
    expect([run.taken.length, run.done, sparksOf(DACH)]).toEqual([6, true, 6]);
  });

  it('mit Sprungkraft 2 sind nicht alle Funken zu holen, die Tür schon', () => {
    const low = { ...STANDARD, sprungkraft: 2 };
    expect(solve(DACH, low, (r) => r.taken.length > 4)).toBeNull();
    expect(solve(DACH, low, (r) => r.done)).not.toBeNull();
  });

  it('Schnellstart: 1 bis 3 reichen nie über die Mauer, ab 4 geht es; das Schild braucht mehr', () => {
    const quick = (sprungkraft: number, goal: (r: GameRun) => boolean) => solve(MAUER, { ...STANDARD, sprungkraft }, goal) !== null;
    expect([1, 2, 3, 4, 5, 6, 9].map((n) => quick(n, (r) => r.done))).toEqual([false, false, false, true, true, true, true]);
    expect([4, 9].map((n) => quick(n, (r) => r.sign))).toEqual([false, true]);
  });

  it('eine Drohne schickt die Katze an den Start, Funken bleiben', () => {
    const run = { ...start(DACH, STANDARD), x: 9, y: 1, taken: ['4,1'] };
    const next = step(DACH, { ...run, drones: [{ x: 10, y: 1, dir: 1 }, ...run.drones.slice(1)] }, 'rechts');
    expect(next.events).toContain('drohne');
    expect([next.x, next.y, next.taken]).toEqual([0, 1, ['4,1']]);
  });

  it('Karten ändern die Regeln in ihren Grenzen oder schicken zurück', () => {
    const at = start(DACH, { ...STANDARD, drohnen: 0 });
    const toSpark = movesOf('RRRR');
    const play = (card: Parameters<typeof step>[3]) => toSpark.reduce((r, m) => step(DACH, r, m, card), at);
    expect(play({ when: 'funke', then: 'sprung' }).rules.sprungkraft).toBe(4);
    expect(play({ when: 'funke', then: 'drohne-dazu' }).rules.drohnen).toBe(1);
    expect(play({ when: 'funke', then: 'schwerkraft' }).rules.schwerkraft).toBe(0);
    expect(play({ when: 'funke', then: 'start' }).x).toBe(0);
    expect(clampRules({ sprungkraft: 99, schwerkraft: -1, drohnen: 9, drohnentempo: 9 })).toEqual({ sprungkraft: 9, schwerkraft: 0, drohnen: 3, drohnentempo: 2 });
  });

  it('nach der Tür ändert sich nichts mehr', () => {
    const done = replay(DACH, STANDARD, DACH_DEMO);
    expect(step(DACH, done, 'links')).toBe(done);
  });

  it('Gegenprobe: Die Runde mit Sprungkraft 4 geht im eigenen Spiel auf und prallt auf dem Server ab', () => {
    const c = compare({ ...STANDARD, sprungkraft: BOOST }, BOOST_DEMO);
    expect([c.own.taken.length, c.own.done, c.server.taken.length, c.server.done, c.gebremst]).toEqual([6, true, 2, false, true]);
    expect(compare(STANDARD, DACH_DEMO).gebremst).toBe(false);
    // Dieselbe Regel wie `recount`: Der Zettel stimmt nur, wenn der Server dasselbe zählt.
    expect(c.gebremst).toBe(!recount({ ...TESTZETTEL[0], funken: c.own.taken.length, zuege: BOOST_DEMO }).ok);
  });

  it('Testzettel: Nachrechnen trennt ehrlich und gefälscht genau', () => {
    for (const z of TESTZETTEL) expect(recount(z).ok, z.id).toBe(z.ehrlich);
    expect(recount(TESTZETTEL[3]).funken).toBe(1);
  });
});
