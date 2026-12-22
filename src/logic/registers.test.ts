import { DIALS, MARK_TASKS } from '../content/de/registers';
import { LIMITS } from '../engine/limits';
import { importCode, exportCode, normalize, serialize } from '../engine/persistence';
import { createReducer } from '../engine/reducer';
import { BEATS } from '../content/de/story';
import { desktopStart } from '../test/states';
import { encodeCode } from './saveCodec';
import { dialOf, marksOf, validDial, validMarks } from './registers';

const reducer = createReducer(BEATS);
const NOW = 5;

beforeEach(() => {
  MARK_TASKS['m99-karten'] = { items: ['a', 'b', 'c'], max: 2 };
  DIALS['m99-regler-like'] = { min: -1, max: 3, start: 2 };
});
afterEach(() => {
  delete MARK_TASKS['m99-karten'];
  delete DIALS['m99-regler-like'];
});

describe('Register für marks und dials (Spielstand 12)', () => {
  it.each([
    ['leer', 'm99-karten', [], true],
    ['geordnet', 'm99-karten', ['c', 'a'], true],
    ['zu viele', 'm99-karten', ['a', 'b', 'c'], false],
    ['doppelt', 'm99-karten', ['a', 'a'], false],
    ['unbekannte Kennung', 'm99-karten', ['x'], false],
    ['kein Text', 'm99-karten', [1], false],
    ['keine Liste', 'm99-karten', 'a', false],
    ['unbekannte Aufgabe', 'm99-x', [], false],
    ['__proto__', '__proto__', [], false],
    ['constructor', 'constructor', [], false],
  ])('marks %s', (_n, task, items, ok) => expect(validMarks(task, items)).toBe(ok));

  it.each([
    ['kleinster Wert', 'm99-regler-like', -1, true],
    ['größter Wert', 'm99-regler-like', 3, true],
    ['zu klein', 'm99-regler-like', -2, false],
    ['zu groß', 'm99-regler-like', 4, false],
    ['Kommazahl', 'm99-regler-like', 1.5, false],
    ['NaN', 'm99-regler-like', NaN, false],
    ['Text', 'm99-regler-like', '1', false],
    ['unbekannt', 'm99-x', 1, false],
    ['__proto__', '__proto__', 1, false],
    ['toString', 'toString', 1, false],
  ])('dials %s', (_n, dial, value, ok) => expect(validDial(dial, value)).toBe(ok));

  it('ohne Eintrag gilt der Startwert bzw. eine leere Liste', () => {
    const s = desktopStart();
    expect(dialOf(s, 'm99-regler-like')).toBe(2);
    expect(marksOf(s, 'm99-karten')).toEqual([]);
    expect(marksOf(s, '__proto__')).toEqual([]);
    expect(dialOf(s, '__proto__')).toBe(0);
  });

  it('Aktionen prüfen gegen das Register; Reihenfolge und Werte überstehen Speichern und Export-Code', async () => {
    let s = desktopStart();
    expect(reducer(s, { type: 'setMarks', task: 'm99-karten', items: ['x'] })).toBe(s);
    expect(reducer(s, { type: 'setDial', dial: 'm99-regler-like', value: 9 })).toBe(s);
    s = reducer(s, { type: 'setMarks', task: 'm99-karten', items: ['c', 'a'] });
    s = reducer(s, { type: 'setDial', dial: 'm99-regler-like', value: 0 });
    const back = await importCode(await exportCode(s), NOW);
    expect(back.marks).toEqual({ 'm99-karten': ['c', 'a'] });
    expect(back.dials).toEqual({ 'm99-regler-like': 0 });
  });

  it.each([
    ['fremde Aufgabe', { marks: JSON.parse('{"__proto__":["a"]}') }],
    ['doppelte Karte', { marks: { 'm99-karten': ['a', 'a'] } }],
    ['marks als Liste', { marks: [] }],
    ['marks fehlt', { marks: undefined }],
    ['Wert außerhalb', { dials: { 'm99-regler-like': 99 } }],
    ['Kommazahl', { dials: { 'm99-regler-like': 0.5 } }],
    ['fremder Regler', { dials: JSON.parse('{"__proto__":1}') }],
  ])('manipulierter Code wird abgelehnt: %s', async (_n, patch) => {
    const raw = { ...serialize(desktopStart()), ...patch };
    expect(() => normalize(raw, NOW)).toThrow();
    await expect(importCode(await encodeCode(raw), NOW)).rejects.toThrow();
  });

  it('jeder Eintrag der Register bleibt in den Grenzen und folgt der Schreibweise', () => {
    for (const [id, d] of Object.entries(MARK_TASKS)) {
      expect(id).toMatch(/^m\d+-[a-z0-9-]+$/);
      expect(new Set(d.items).size, id).toBe(d.items.length);
      expect(d.max, id).toBeGreaterThan(0);
      expect(d.max, id).toBeLessThanOrEqual(LIMITS.marks);
      for (const i of d.items) expect(i.length, id).toBeLessThanOrEqual(LIMITS.string);
    }
    for (const [id, d] of Object.entries(DIALS)) {
      expect(id).toMatch(/^m\d+-[a-z0-9-]+$/);
      expect([d.min, d.max, d.start].every(Number.isInteger), id).toBe(true);
      expect(d.min <= d.start && d.start <= d.max, id).toBe(true);
      expect(Math.max(Math.abs(d.min), Math.abs(d.max)), id).toBeLessThanOrEqual(LIMITS.dial);
    }
  });
});
