import { BOX_CARDS, BOX_SOLUTION, LABS, M5_DIALS, MO_LOG, POSTS, ROUND_SLOTS, SWYP, TOPICS, WEIGHT_IDS, weightDial, type Brakes, type LabId, type Weights } from '../content/de/feed';
import type { Style } from '../engine/types';
import { allWishes, appliedBrakes, appliedWeights, asksGuess, checkBox, freeWeights, guessOptions, matches, nextTry, placeHits, rank, rounds, score, topicCount, wishes, withFixed } from './feed';

const STYLES: Style[] = ['user', 'admin', 'root'];
const LEVELS = [0, 1, 2, 3];
const ALL: Weights[] = LEVELS.flatMap((look) => LEVELS.flatMap((like) => LEVELS.flatMap((follow) => LEVELS.map((hype) => ({ look, like, follow, hype })))));
const BRAKES: Brakes[] = [0, 1].flatMap((ende) => [0, 1].flatMap((autoplay) => [0, 1, 2].map((push) => ({ ende, autoplay, push }))));
const show = (w: Weights) => WEIGHT_IDS.map((k) => w[k]).join('/');
/** Alle Einstellungen, die ein Stil überhaupt erreichen kann. */
const settings = (lab: LabId, style: Style) => ALL.filter((w) => show(withFixed(lab, style, w)) === show(w));
const good: Brakes = { ende: 1, autoplay: 0, push: 0 };
const start = (style: Style) => ({ dials: {}, settings: { style } });

describe('Daten von Mission 5 (1.2)', () => {
  it('Beiträge: höchstens zwölf, Alter paarweise verschieden, Themen bekannt', () => {
    expect(POSTS.length).toBeLessThanOrEqual(12);
    expect(new Set(POSTS.map((p) => p.age)).size).toBe(POSTS.length);
    expect(new Set(POSTS.map((p) => p.id)).size).toBe(POSTS.length);
    for (const p of POSTS) expect(TOPICS.some((t) => t.id === p.topic)).toBe(true);
  });
  it('Protokoll von Freitag: 24 Zeilen, 2820 Sekunden, zuletzt um 17:03 getippt, 20 Videos von selbst', () => {
    expect(MO_LOG).toHaveLength(24);
    expect(MO_LOG.reduce((n, l) => n + Number(/(\d+)s$/.exec(l)![1]), 0)).toBe(47 * 60);
    const tapped = MO_LOG.filter((l) => l.includes('getippt'));
    expect(tapped).toHaveLength(4);
    expect(tapped.at(-1)).toMatch(/^17:03 /);
    expect(MO_LOG.filter((l) => l.includes('von-selbst'))).toHaveLength(20);
  });
  it('jede Startzeit passt zu den Längen davor (auf die Minute abgerundet)', () => {
    let t = 0;
    for (const l of MO_LOG) {
      const [h, m] = l.slice(0, 5).split(':').map(Number);
      expect((h - 17) * 60 + m, l).toBe(Math.floor(t / 60));
      t += Number(/(\d+)s$/.exec(l)![1]);
    }
  });
});

describe('Punkte und Reihenfolge (2.1)', () => {
  it('Swyps Regel ergibt die Punkte aus D3, alle verschieden', () => {
    expect(rank(SWYP).map((p) => [p.id, score(p, SWYP).total])).toEqual([
      ['zoff-knall', 13], ['skate-rekord', 12], ['zoff-antwort', 11], ['zoff-erklaert', 9], ['skate-rampe', 8],
      ['musik-hit', 7], ['tier-kater', 6], ['musik-probe', 5], ['bastel-lampe', 1], ['all-mond', 0],
    ]);
  });
  it('Anteile: 9 für Hinschauen und 4 für den reißerischen Titel', () => {
    expect(score(POSTS[0], SWYP).parts).toEqual({ look: 9, like: 0, follow: 0, hype: 4 });
  });
  it('alle Gewichte 0: der neueste zuerst', () => {
    expect(rank({ look: 0, like: 0, follow: 0, hype: 0 }).map((p) => p.age)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
  it('248 der 256 Einstellungen haben Gleichstände, deshalb gehört „neuer zuerst“ zum Modell', () => {
    expect(ALL.filter((w) => new Set(POSTS.map((p) => score(p, w).total)).size < POSTS.length)).toHaveLength(248);
  });
});

describe('Beweis: alle 256 Einstellungen (2.2)', () => {
  it.each([['user', 16], ['admin', 64], ['root', 256]] as const)('Nachbau %s: genau eine von %i passt', (style, n) => {
    const all = settings('nachbau', style);
    expect(all).toHaveLength(n);
    expect(all.filter((w) => matches(style, w)).map(show)).toEqual(['3/1/0/2']);
  });
  it.each([
    ['user', 16, ['0/1/1/0', '0/1/2/0', '0/1/3/0', '1/1/2/0', '1/1/3/0'], 15],
    ['admin', 64, ['0/1/1/0', '0/1/2/0', '0/1/3/0', '1/1/2/0', '1/1/3/0'], 15],
    ['root', 256, ['1/1/2/0', '1/1/3/0', '1/2/3/0'], 9],
  ] as const)('Umbau %s: von %i passen %j, mit Bremsen %i', (style, n, list, withBrakes) => {
    const all = settings('umbau', style);
    expect(all).toHaveLength(n);
    expect(all.filter((w) => allWishes(style, w, good)).map(show)).toEqual(list);
    expect(all.flatMap((w) => BRAKES.filter((b) => allWishes(style, w, b)))).toHaveLength(withBrakes);
  });
  it('Swyps Regel erfüllt keinen der Wünsche 1 bis 3', () => {
    expect(wishes('root', SWYP, good).filter((w) => w.id <= 3).map((w) => w.ok)).toEqual([false, false, false]);
  });
  it.each(STYLES)('Startwerte lösen im Stil %s kein Rätsel', (style) => {
    expect(matches(style, appliedWeights(start(style), 'nachbau'))).toBe(false);
    expect(allWishes(style, appliedWeights(start(style), 'umbau'), good)).toBe(false);
    expect(allWishes(style, appliedWeights(start(style), 'umbau'), appliedBrakes({ dials: {} }))).toBe(false);
  });
  it('freie Regler je Stil', () => {
    expect(STYLES.map((s) => freeWeights('nachbau', s))).toEqual([['look', 'hype'], ['look', 'like', 'hype'], ['look', 'like', 'follow', 'hype']]);
    expect(STYLES.map((s) => freeWeights('umbau', s))).toEqual([['look', 'follow'], ['look', 'follow', 'hype'], ['look', 'like', 'follow', 'hype']]);
    for (const lab of ['nachbau', 'umbau'] as const) for (const w of WEIGHT_IDS) expect(M5_DIALS[weightDial(lab, w)]).toBeDefined();
  });
  it('geprüfte Plätze einzeln: Hinschauen allein trifft nicht alles', () => {
    expect(placeHits('admin', SWYP)).toEqual([true, true, true, true]);
    expect(placeHits('root', SWYP)).toHaveLength(LABS.nachbau.root.places);
    expect(placeHits('user', { look: 3, like: 1, follow: 0, hype: 0 })).toContain(false);
  });
});

describe('Runden (2.3)', () => {
  it('Swyps Regel: vier, drei, zwei Themen, genau wie in D6', () => {
    expect(rounds(SWYP)).toEqual([
      ['zoff', 'skaten', 'zoff', 'skaten', 'tiere', 'musik'],
      ['zoff', 'skaten', 'zoff', 'skaten', 'zoff', 'tiere'],
      ['zoff', 'skaten', 'zoff', 'skaten', 'zoff', 'skaten'],
    ]);
    expect(rounds(SWYP).map(topicCount)).toEqual([4, 3, 2]);
  });
  it('jede Umbau-Lösung behält in allen Runden mindestens vier Themen', () => {
    for (const style of STYLES)
      for (const w of settings('umbau', style).filter((x) => allWishes(style, x, good)))
        for (const r of rounds(w)) {
          expect(r).toHaveLength(ROUND_SLOTS);
          expect(topicCount(r), show(w)).toBeGreaterThanOrEqual(4);
        }
  });
});

describe('Vorhersage (2.5)', () => {
  it('immer drei verschiedene, der neue Platz 1 ist dabei, alphabetisch', () => {
    for (const before of ALL.filter((_, i) => i % 5 === 0))
      for (const after of ALL) {
        const o = guessOptions(before, after);
        expect(new Set(o).size).toBe(3);
        expect(o).toContain(rank(after)[0]);
        expect(o).toContain(rank(before)[0]);
      }
    const titles = guessOptions(SWYP, { look: 1, like: 1, follow: 3, hype: 0 }).map((p) => p.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'de')));
  });
  it('gefragt wird im Nachbau zweimal, im Umbau einmal', () => {
    const s = (dials: Record<string, number>, totalFails = 0) => ({ dials, puzzle: { id: 'x', level: 0, fails: 0, totalFails, lastProgressAt: 0, offeredAtLevel: -1, styleSuggested: false } });
    expect(asksGuess(s({}), 'nachbau')).toBe(true);
    expect(asksGuess(s({ 'm5-nachbau-versuche': 1 }), 'nachbau')).toBe(true);
    expect(asksGuess(s({ 'm5-nachbau-versuche': 2 }), 'nachbau')).toBe(false);
    expect(asksGuess(s({ 'm5-nachbau-versuche': 1 }, 1), 'nachbau')).toBe(false);
    expect(asksGuess(s({}), 'umbau')).toBe(true);
    expect(asksGuess(s({ 'm5-umbau-versuche': 1 }), 'umbau')).toBe(false);
  });
});

describe('Zähler und Erklärkasten', () => {
  it('jede vierte Berechnung zählt', () => {
    expect([0, 1, 2, 3].map(nextTry)).toEqual([{ tries: 1, fail: false }, { tries: 2, fail: false }, { tries: 3, fail: false }, { tries: 0, fail: true }]);
  });
  it('genau eine von 720 Belegungen stimmt (user: eine von 24)', () => {
    const perms = (left: readonly string[], n: number): string[][] => (n === 0 ? [[]] : left.flatMap((c) => perms(left.filter((x) => x !== c), n - 1).map((r) => [c, ...r])));
    const all = perms(BOX_CARDS, 5);
    expect(all).toHaveLength(720);
    expect(all.filter((c) => checkBox(c).ok)).toEqual([[...BOX_SOLUTION]]);
    expect(all.filter((c) => c[0] === 'haengen' && c[4] === 'geld')).toHaveLength(24);
  });
  it('nennt den ersten falschen Platz und die Schuld-Karte', () => {
    expect(checkBox(['haengen', 'merkt', 'laenger', 'schwach', 'geld'])).toEqual({ ok: false, wrong: 3, blame: true });
    expect(checkBox([])).toEqual({ ok: false, wrong: 1, blame: false });
  });
});
