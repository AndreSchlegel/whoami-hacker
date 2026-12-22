import { FEATURES, SWITCHES, type FeatureId } from '../content/de/uebungsraum';
import { pathDone, greetingDone, leakDone, protocol, groupsOpen, ruleExtra, ruleHits, ruleResult, type SwitchState } from './uebungsraum';

const subsets = <T,>(all: readonly T[]): T[][] => all.reduce<T[][]>((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]]);

describe('Regel (add-mission-7-gruppenchat D4)', () => {
  const rules = subsets<FeatureId>(FEATURES).filter((r) => r.length > 0);

  it('der Wortfilter meldet Spaß und Streit und übersieht das Mobbing', () => {
    expect(ruleHits(['schimpfwort'])).toEqual(['kicken', 'referat']);
  });

  it('von 15 Regeln passen genau sechs: „Schimpfwort“ aus und nicht nur „immer wieder“', () => {
    expect(rules).toHaveLength(15);
    const ok = rules.filter((r) => ruleResult(r) === 'ok');
    expect(ok).toHaveLength(6);
    for (const r of rules) expect(ruleResult(r) === 'ok', r.join('+')).toBe(!r.includes('schimpfwort') && (r.includes('richtung') || r.includes('viele')));
  });

  it('alle 15 Ergebnisse', () => {
    for (const r of rules) {
      const expected = r.includes('schimpfwort') ? 'fehlt' : r.join() === 'immer' ? 'zuviel' : 'ok';
      expect(ruleResult(r), r.join('+')).toBe(expected);
    }
    expect(ruleResult([])).toBe('leer');
    expect(ruleExtra(['immer'])).toBe('kicken');
  });

  it('jede passende Regel meldet genau Robins Gruppe und die Überraschungsparty', () => {
    for (const r of rules.filter((x) => ruleResult(x) === 'ok')) expect(ruleHits(r), r.join('+')).toEqual(['klasse', 'party']);
  });

  it('jede Regel, die Robins Gruppe findet, meldet auch die Überraschungsparty', () => {
    for (const r of rules) expect(ruleHits(r).includes('klasse'), r.join('+')).toBe(ruleHits(r).includes('party'));
  });
});

describe('Protokoll der Meldestelle (D7)', () => {
  const states = subsets(SWITCHES).map((on) => Object.fromEntries(SWITCHES.map((s) => [s, on.includes(s)])) as SwitchState);

  it('16 Stellungen: je eingeschaltetem Schalter genau eine Zeile, geschlossen nur ohne „Gruppe informieren“', () => {
    expect(states).toHaveLength(16);
    for (const st of states) {
      const p = protocol(st);
      const key = JSON.stringify(st);
      expect(p.lines, key).toHaveLength(SWITCHES.filter((s) => st[s]).length);
      expect(new Set(p.lines).size, key).toBe(p.lines.length);
      expect(p.lines.includes('gruppe'), key).toBe(st.gruppe);
      expect(p.closed, key).toBe(st.petrovic && st.eingang && st.vertretung && !st.gruppe);
      expect(p.notes, key).toHaveLength([!st.petrovic, !st.eingang, !st.vertretung, st.gruppe].filter(Boolean).length);
    }
    expect(states.filter((s) => protocol(s).closed)).toHaveLength(1);
  });

  it('fertig erst mit markierter Zeile, zweiter Meldung und passender Stellung', () => {
    const good = ['zwei', 'petrovic', 'eingang', 'vertretung'];
    const st = (zeilen: string[], meldung: string[]) => ({ marks: { 'm7-zeilen': zeilen, 'm7-meldung': meldung }, dials: {} });
    expect(leakDone(st(['gruppe'], good))).toBe(true);
    expect(leakDone(st([], good))).toBe(false);
    expect(leakDone(st(['gruppe'], ['eins', ...good.slice(1)]))).toBe(false);
    expect(leakDone(st(['gruppe'], [...good, 'gruppe']))).toBe(false);
  });
});

it('Begrüßungstext: „Niemand erfährt je davon.“ lässt sich nicht übernehmen', () => {
  const g = (a: number, b: number) => greetingDone({ marks: {}, dials: { 'm7-text-a': a, 'm7-text-b': b } });
  expect([g(1, 1), g(2, 2), g(1, 3), g(0, 1), g(1, 0)]).toEqual([true, true, false, false, false]);
});

it('Hinschauen: zuerst die Gruppe mit anderer Antwort nennen, sonst die noch nicht angesehenen', () => {
  expect(groupsOpen(['kicken-streit'])).toEqual({ retry: 'kicken', open: ['kicken', 'referat', 'klasse'] });
  expect(groupsOpen(['kicken-spass'])).toEqual({ retry: undefined, open: ['referat', 'klasse'] });
  expect(groupsOpen(['kicken-spass', 'referat-streit', 'klasse-mobbing']).open).toEqual([]);
});

it('Weg zur Hilfe (Mission 8): „Weiter“ kommt erst, wenn auch der Rat zum Sichern mit der Bilder-Ausnahme gelesen ist', () => {
  const all = ['oma', 'zeigen', 'sichern', 'schuld'];
  expect(pathDone({ marks: { 'm8-weg': all }, dials: {} })).toBe(true);
  for (const missing of all) expect(pathDone({ marks: { 'm8-weg': all.filter((x) => x !== missing) }, dials: {} }), missing).toBe(false);
});
