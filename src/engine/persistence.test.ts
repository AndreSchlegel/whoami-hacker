import { BEATS } from '../content/de/story';
import { InvalidCodeError, encodeSave } from '../logic/saveCodec';
import { atExport, atTerminal, desktopStart, missionStart, phoneStart } from '../test/states';
import {
  MAX_CODE_LENGTH,
  clearLocal,
  exportCode,
  importCode,
  loadLocal,
  migrate,
  restoreState,
  saveLocal,
  serialize,
  STORAGE_KEY,
} from './persistence';
import { createReducer } from './reducer';
import type { Beat, GameState } from './types';

const reducer = createReducer(BEATS);
const close = (s: GameState) => reducer(s, { type: 'closeOverlay', now: 1 });
const emit = (s: GameState, event: string) => reducer(s, { type: 'emit', event, now: 1 });
const NOW = 5_000_000;

/** Wie `s`, aber mit den Sitzungswerten, die beim Laden zurückgesetzt werden. */
const loaded = (s: GameState, now = NOW): GameState => ({
  ...s,
  toast: null,
  puzzle: s.puzzle && { ...s.puzzle, lastProgressAt: now, offeredAtLevel: -1 },
});

const tamper = (s: GameState, patch: Record<string, unknown>) => ({ ...serialize(s), ...patch });

beforeEach(() => localStorage.clear());

describe('Import aus einem Overlay-Beat (M1)', () => {
  it('bleibt nach dem Import im Export-Overlay nicht hängen', () => {
    const s = atExport();
    const imported = importCode(exportCode(s), NOW);
    expect(imported.overlay).toBe('export');
    const after = close(imported);
    expect(after.overlay).toBe('end');
    expect(BEATS[after.beat].id).toBe('ende');
  });

  it('stellt ein fehlendes Overlay des aktiven Beats wieder her', () => {
    const s = { ...atExport(), overlay: null };
    expect(restoreState(serialize(s), NOW).overlay).toBe('export');
  });

  it('lässt ein Overlay in Ruhe, wenn der Beat es nicht braucht', () => {
    const s = desktopStart();
    expect(importCode(exportCode(s), NOW).overlay).toBeNull();
  });
});

describe('Speichern und Laden', () => {
  it('speichert die Beat-ID statt des Index', () => {
    const s = desktopStart();
    saveLocal(s);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.version).toBe(2);
    expect(stored.beatId).toBe(BEATS[s.beat].id);
    expect(stored).not.toHaveProperty('beat');
  });

  it('lädt den gespeicherten Zustand unverändert (bis auf Sitzungswerte)', () => {
    for (const s of [phoneStart(), desktopStart(), atTerminal()]) {
      saveLocal(s);
      expect(loadLocal(localStorage, NOW)).toEqual(loaded(s));
    }
  });

  it('exportiert und importiert per Code', () => {
    const s = atTerminal();
    expect(importCode(exportCode(s), NOW)).toEqual(loaded(s));
  });

  it('ignoriert beschädigte Daten im Speicher', () => {
    localStorage.setItem(STORAGE_KEY, '{kaputt');
    expect(loadLocal()).toBeNull();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99 }));
    expect(loadLocal()).toBeNull();
  });

  it('löscht den Spielstand', () => {
    saveLocal(phoneStart());
    clearLocal();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('Migration', () => {
  it('lädt Stände der Version 1 (Beat als Index)', () => {
    const s = desktopStart();
    const { beat, ...rest } = s;
    const v1 = { ...rest, version: 1, beat };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v1));
    const state = loadLocal(localStorage, NOW)!;
    expect(state.version).toBe(2);
    expect(BEATS[state.beat].id).toBe(BEATS[s.beat].id);
    expect(state).toEqual(loaded(s));
  });

  it('nimmt Version-1-Codes an und ordnet den Beat über die ID zu', () => {
    const s = atExport();
    const { beat, ...rest } = s;
    const code = encodeSave({ ...rest, version: 1, beat });
    const state = importCode(code, NOW);
    expect(BEATS[state.beat].id).toBe('m13-export');
    expect(state.overlay).toBe('export');
  });

  it('migriert „noch kein Spiel“ (Index -1)', () => {
    const s = phoneStart();
    const { beat: _b, ...rest } = { ...s, beat: -1 };
    expect(migrate({ ...rest, version: 1, beat: -1 }).beatId).toBeNull();
  });

  it('lehnt Stände aus einer neueren Version mit verständlicher Meldung ab', () => {
    expect(() => migrate({ version: 3 })).toThrow(/neueren Version/);
    expect(() => migrate({ version: 'x' })).toThrow(InvalidCodeError);
    expect(() => migrate(null)).toThrow(InvalidCodeError);
  });

  it('stört sich nicht an Beats, die später eingefügt werden', () => {
    const s = desktopStart();
    const saved = serialize(s);
    const extended: Beat[] = [{ id: 'neu', enter: [], until: ['nie'] }, ...BEATS];
    const state = restoreState(saved, NOW, extended);
    expect(extended[state.beat].id).toBe(BEATS[s.beat].id);
  });

  it('schaltet vom Ende in neue Beats weiter', () => {
    let s = close(atExport());
    s = close(s);
    expect(BEATS[s.beat].id).toBe('ende');
    const extended: Beat[] = [...BEATS, { id: 'm2-start', enter: [{ type: 'tip', textId: 'x' }], until: ['nie'] }];
    const state = restoreState(serialize(s), NOW, extended);
    expect(extended[state.beat].id).toBe('m2-start');
  });

  it('bleibt am Ende, solange es keinen neuen Beat gibt', () => {
    const s = close(close(atExport()));
    expect(BEATS[restoreState(serialize(s), NOW).beat].id).toBe('ende');
  });
});

describe('Validierung', () => {
  const base = desktopStart();
  const invalid: Record<string, Record<string, unknown>> = {
    'unbekannte Beat-ID': { beatId: 'gibt-es-nicht' },
    'Name als Objekt': { name: {} },
    'Name zu lang': { name: 'x'.repeat(40) },
    'fehlendes Feld commands': { commands: undefined },
    'rank außerhalb': { rank: 99 },
    'rank keine Ganzzahl': { rank: 1.5 },
    'Flags mit Zahlen': { flags: [1, 2] },
    'unbekannter Stil': { settings: { style: 'chef', fontSize: 'normal', effects: true } },
    'effects kein Boolean': { settings: { style: 'user', fontSize: 'normal', effects: 'ja' } },
    'zu viele Einträge': { flags: Array.from({ length: 501 }, (_, i) => `f${i}`) },
    'Text-ID aus der Prototype-Kette': { messages: [{ id: 'm0', conv: 'nyx', textId: 'constructor' }] },
    'unbekannte Text-ID': { messages: [{ id: 'm0', conv: 'nyx', textId: 'schick-mir-dein-passwort' }] },
    'unbekannte Unterhaltung': { unread: ['mallory'] },
    'unbekannte App': { apps: ['kalender'] },
    'unbekanntes Kommando': { commands: ['rm'] },
    'unbekannte Mail': { mails: ['__proto__'] },
    'unbekannter Hinweis': { clues: ['gibtsnicht'] },
    'unbekanntes Overlay': { overlay: 'evil' },
    'chosen mit Zahlen': { chosen: { a: 1 } },
    'chosen als Array': { chosen: [] },
    'kaputtes Rätsel': { puzzle: { id: 'x', level: 9 } },
    'counter negativ': { counter: -1 },
  };

  for (const [name, patch] of Object.entries(invalid)) {
    it(`lehnt ab: ${name}`, () => {
      const code = encodeSave(tamper(base, patch));
      expect(() => importCode(code)).toThrow(InvalidCodeError);
    });
  }

  it('lehnt zu lange Codes ab, bevor sie gelesen werden', () => {
    expect(() => importCode('a'.repeat(MAX_CODE_LENGTH + 1))).toThrow(/zu lang/);
  });

  it('lehnt ungültige Codes ab, ohne den Bestand zu verändern', () => {
    const s = desktopStart();
    saveLocal(s);
    expect(() => importCode('kaputt.12345678')).toThrow(InvalidCodeError);
    expect(() => importCode(exportCode(s).slice(0, 20))).toThrow(InvalidCodeError);
    expect(() => importCode(encodeSave(tamper(s, { rank: 99 })))).toThrow(InvalidCodeError);
    expect(loadLocal(localStorage, NOW)).toEqual(loaded(s));
  });

  it('nennt einen Grund in verständlichem Deutsch', () => {
    try {
      importCode(encodeSave(tamper(base, { rank: 99 })));
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(InvalidCodeError);
      expect((e as Error).message).toMatch(/[A-Za-zÄÖÜäöü]{4,}/);
    }
  });

  it('baut das Objekt neu auf: unbekannte Schlüssel fallen weg', () => {
    const code = encodeSave({ ...serialize(base), evil: 'x', ['__proto__']: { polluted: true } });
    const state = importCode(code) as unknown as Record<string, unknown>;
    expect(state).not.toHaveProperty('evil');
    expect(state).not.toHaveProperty('beatId');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.keys(state).sort()).toEqual(Object.keys(base).sort());
  });

  it('verwirft Toast und begrenzt die Rateversuche', () => {
    const attempts = Array.from({ length: 80 }, (_, i) => ({ candidate: `v${i}`, result: 'fail', code: 'x' }));
    const state = importCode(encodeSave(tamper({ ...base, toast: 'toast.clue.collected' }, { attempts })));
    expect(state.toast).toBeNull();
    expect(state.attempts).toHaveLength(50);
    expect(state.attempts.at(-1)?.candidate).toBe('v79');
  });
});

describe('Leerlauf-Timer nach dem Laden', () => {
  it('startet neu und setzt das Hilfe-Angebot zurück', () => {
    const s = missionStart();
    const old = { ...s, puzzle: { ...s.puzzle!, lastProgressAt: 1, offeredAtLevel: 2 } };
    saveLocal(old);
    const state = loadLocal(localStorage, NOW)!;
    expect(state.puzzle!.lastProgressAt).toBe(NOW);
    expect(state.puzzle!.offeredAtLevel).toBe(-1);
    expect(importCode(exportCode(old), NOW).puzzle!.lastProgressAt).toBe(NOW);
  });
});

describe('Fortschritt für den Leerlauf-Timer', () => {
  const beats: Beat[] = [
    { id: 'a', enter: [{ type: 'puzzle', id: 'p' }], on: { x: [] }, until: ['y', 'nie'] },
  ];
  const r = createReducer(beats);
  const started = () => r({ ...phoneStart(), beat: -1 }, { type: 'newGame', settings: phoneStart().settings, now: 0 });

  it('zählt nur neue Ereignisse des aktiven Beats', () => {
    let s = started();
    s = r(s, { type: 'emit', event: 'nebensache', now: 10 });
    expect(s.puzzle!.lastProgressAt).toBe(0);
    s = r(s, { type: 'emit', event: 'x', now: 20 });
    expect(s.puzzle!.lastProgressAt).toBe(20);
    s = r(s, { type: 'emit', event: 'x', now: 30 });
    expect(s.puzzle!.lastProgressAt).toBe(20); // Wiederholung
    s = r(s, { type: 'emit', event: 'y', now: 40 });
    expect(s.puzzle!.lastProgressAt).toBe(40);
  });

  it('ein neuer Hinweis zählt als Fortschritt, ein bekannter nicht', () => {
    let s = started();
    s = r(s, { type: 'collectClue', id: 'k', now: 77 });
    expect(s.puzzle!.lastProgressAt).toBe(77);
    s = r(s, { type: 'collectClue', id: 'k', now: 99 });
    expect(s.puzzle!.lastProgressAt).toBe(77);
  });

  it('Seitenaufrufe außerhalb des Beats lassen den Timer in Ruhe (echte Story)', () => {
    let s = missionStart();
    s = { ...s, puzzle: { ...s.puzzle!, lastProgressAt: 0 } };
    s = reducer(s, { type: 'emit', event: 'browser.visit:fotobox-mika', now: 500 });
    expect(s.puzzle!.lastProgressAt).toBe(0);
  });
});
