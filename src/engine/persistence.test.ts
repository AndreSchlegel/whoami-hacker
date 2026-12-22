import { BEATS } from '../content/de/story';
import type { TextKey } from '../content/de/texts';
import { InvalidCodeError, decodeCode, encodeSave } from '../logic/saveCodec';
import { atAbschluss, atTerminal, desktopStart, missionStart, phoneStart } from '../test/states';
import {
  MAX_CODE_LENGTH,
  TAB_KEY,
  clearLocal,
  exportCode,
  importCode,
  BACKUP_KEY,
  loadLocal,
  loadLocalResult,
  readBackup,
  migrate,
  restoreState,
  saveLocal,
  serialize,
  STORAGE_KEY,
} from './persistence';
import { initialTerminal } from '../logic/terminal';
import { SAVE_V1, SAVE_V1_BEAT_ID } from './fixtures/saveV1';
import { SAVE_V4_ENDE, SAVE_V4_EXPORT } from './fixtures/saveV4';
import { SAVE_V5 } from './fixtures/saveV5';
import { SAVE_V6, SAVE_V6_GROUP } from './fixtures/saveV6';
import { createReducer, DEFAULT_SETTINGS, initialState } from './reducer';
import { SAVE_VERSION, type Beat, type GameState } from './types';

const reducer = createReducer(BEATS);
const close = (s: GameState) => reducer(s, { type: 'closeOverlay', now: 1 });
const NOW = 5_000_000;

/** Wie `s`, aber mit den Sitzungswerten, die beim Laden zurückgesetzt werden. */
const loaded = (s: GameState, now = NOW): GameState => ({
  ...s,
  toast: null,
  // Eingaben (`key`) werden nie gespeichert.
  attempts: s.attempts.map(({ result, code }) => ({ result, code })),
  puzzle: s.puzzle && { ...s.puzzle, lastProgressAt: now, offeredAtLevel: -1 },
});

const tamper = (s: GameState, patch: Record<string, unknown>) => ({ ...serialize(s), ...patch });

beforeEach(() => localStorage.clear());

describe('Import aus einem Overlay-Beat (M1)', () => {
  it('bleibt nach dem Import im Abschluss-Overlay nicht hängen', async () => {
    const s = atAbschluss();
    const imported = await importCode(await exportCode(s), NOW);
    expect(imported.overlay).toBe('rank-1');
    const after = close(imported);
    expect(after.overlay).toBeNull();
    // Nach dem Abschluss von Mission 1 geht es mit Mission 2 weiter (save-system: Weiterspielen in neuen Missionen).
    expect(BEATS[after.beat].id).toBe('m2-post');
  });

  it('stellt ein fehlendes Overlay des aktiven Beats wieder her', () => {
    const s = { ...atAbschluss(), overlay: null };
    expect(restoreState(serialize(s), NOW).overlay).toBe('rank-1');
  });

  it('lässt ein Overlay in Ruhe, wenn der Beat es nicht braucht', async () => {
    const s = desktopStart();
    expect((await importCode(await exportCode(s), NOW)).overlay).toBeNull();
  });
});

describe('Migration v4 → v5 (ein Abschluss statt drei Overlays)', () => {
  it('zeigt Stände im alten Export-Overlay den Abschluss', () => {
    const state = restoreState(SAVE_V4_EXPORT, NOW);
    expect(state.version).toBe(SAVE_VERSION);
    // Der Abschluss war schon geschlossen: Der Stand läuft in Mission 2 weiter und zeigt den Abschluss noch einmal.
    expect(BEATS[state.beat].id).toBe('m2-post');
    expect(state.overlay).toBe('rank-1');
    expect(close(state).overlay).toBeNull();
  });

  it('lädt Stände im alten Ende-Overlay und beim Beat `ende` ohne Overlay', () => {
    const wieder = restoreState(SAVE_V4_ENDE, NOW);
    expect(BEATS[wieder.beat].id).toBe('m2-post');
    expect(wieder.overlay).toBe('rank-1');
    const ohne = restoreState({ ...SAVE_V4_ENDE, overlay: null }, NOW);
    expect(BEATS[ohne.beat].id).toBe('m2-post');
    expect(ohne.overlay).toBeNull();
  });

  it('lässt Stände im Rang-Overlay (noch nicht geschlossen) im Abschluss', () => {
    const flags = SAVE_V4_EXPORT.flags.filter((f) => f !== 'overlay.closed:rank-1');
    const state = restoreState({ ...SAVE_V4_EXPORT, beatId: 'm13-spark', overlay: 'rank-1', flags }, NOW);
    expect(BEATS[state.beat].id).toBe('m13-spark');
    expect(state.overlay).toBe('rank-1');
  });

  it('migriert auch den Import-Code mit altem Export-Overlay', async () => {
    const code = encodeSave({ ...SAVE_V4_EXPORT } as never);
    const state = await importCode(code, NOW);
    expect(BEATS[state.beat].id).toBe('m2-post');
  });
});

describe('Speichern und Laden', () => {
  it('speichert die Beat-ID statt des Index', () => {
    const s = desktopStart();
    saveLocal(s);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.version).toBe(SAVE_VERSION);
    expect(stored.beatId).toBe(BEATS[s.beat].id);
    expect(stored).not.toHaveProperty('beat');
  });

  it('lädt den gespeicherten Zustand unverändert (bis auf Sitzungswerte)', () => {
    for (const s of [phoneStart(), desktopStart(), atTerminal()]) {
      saveLocal(s);
      expect(loadLocal(localStorage, NOW)).toEqual(loaded(s));
    }
  });

  it('Direkteinstieg: Stand läuft unverändert durch Speichern, Laden und Export/Import (kein neues Format)', async () => {
    const s = reducer(initialState(), { type: 'startMission', mission: 'm1', settings: DEFAULT_SETTINGS, name: 'Nova-Fuchs', now: 1 });
    expect(s.flags).toEqual(['start.direct', 'start.direct:m1']);
    expect(serialize(s).version).toBe(SAVE_VERSION);
    saveLocal(s);
    expect(loadLocal(localStorage, NOW)).toEqual(loaded(s));
    expect(await importCode(await exportCode(s), NOW)).toEqual(loaded(s));
  });

  it('exportiert und importiert per Code', async () => {
    const s = atTerminal();
    expect(await importCode(await exportCode(s), NOW)).toEqual(loaded(s));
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

  it('löscht auch Sicherungskopie und Tab-Stand: Danach ist kein Schlüssel des Spiels übrig', () => {
    saveLocal(phoneStart());
    localStorage.setItem(BACKUP_KEY, '{kaputt');
    sessionStorage.setItem(TAB_KEY, '{}');
    clearLocal();
    expect([localStorage.length, sessionStorage.length]).toEqual([0, 0]);
  });
});

describe('Migration', () => {
  it('lädt eingefrorene Stände der Version 1 (Beat als Index)', () => {
    expect(BEATS[SAVE_V1.beat].id).toBe(SAVE_V1_BEAT_ID);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVE_V1));
    const state = loadLocal(localStorage, NOW)!;
    expect(state).not.toBeNull();
    expect(state.version).toBe(SAVE_VERSION);
    expect(BEATS[state.beat].id).toBe(SAVE_V1_BEAT_ID);
    expect(state.name).toBe(SAVE_V1.name);
    expect(state.clues).toEqual(SAVE_V1.clues);
    expect(state.flags).toEqual(SAVE_V1.flags);
  });

  it('nimmt Version-1-Codes an und ordnet den Beat über die ID zu', async () => {
    const s = atAbschluss();
    const { beat, ...rest } = s;
    // Index 16 = `m13-export` in der Beat-Liste der Version 1; dieser Beat ist mit v5 im Abschluss aufgegangen.
    void beat;
    const code = encodeSave({ ...rest, version: 1, beat: 16, overlay: 'export' });
    const state = await importCode(code, NOW);
    expect(BEATS[state.beat].id).toBe('m13-spark');
    expect(state.overlay).toBe('rank-1');
  });

  it('ordnet Version-1-Indizes nach neuen Beats über die eingefrorene Liste zu', () => {
    // Index 12 war `m10-report`, Index 17 `ende` (jetzt im Abschluss `m13-spark` aufgegangen) – auch nachdem `m7-reallife` eingefügt wurde.
    for (const [beat, id] of [[12, 'm10-report'], [17, 'm13-spark']] as const) {
      const state = restoreState({ ...SAVE_V1, beat }, NOW);
      expect(BEATS[state.beat].id).toBe(id);
    }
    expect(migrate({ ...SAVE_V1, beat: 11 }).beatId).toBe('m8-workshop');
  });

  it('migriert „noch kein Spiel“ (Index -1)', () => {
    const s = phoneStart();
    const { beat: _b, ...rest } = { ...s, beat: -1 };
    expect(migrate({ ...rest, version: 1, beat: -1 }).beatId).toBeNull();
  });

  it('lehnt Stände aus einer neueren Version mit verständlicher Meldung ab', () => {
    expect(() => migrate({ version: SAVE_VERSION + 1 })).toThrow(/neueren Version/);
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

  /** Story-Stand vor Mission 2: endet mit dem Abschluss von Mission 1. */
  const OLD = BEATS.slice(0, BEATS.findIndex((b) => b.id === 'm13-spark') + 1);
  const closeOld = (s: GameState) => createReducer(OLD)(s, { type: 'closeOverlay', now: 1 });

  it('schaltet vom Ende in neue Beats weiter', () => {
    const s = closeOld(atAbschluss());
    expect(OLD[s.beat].id).toBe('m13-spark');
    const extended: Beat[] = [...OLD, { id: 'm2-start', enter: [{ type: 'tip', textId: 'x' as TextKey }], until: ['nie'] }];
    const state = restoreState(serialize(s, OLD), NOW, extended);
    expect(extended[state.beat].id).toBe('m2-start');
    // Mit der echten Story landet der Stand im ersten Beat von Mission 2.
    expect(BEATS[restoreState(serialize(s, OLD), NOW).beat].id).toBe('m2-post');
  });

  it('bleibt am Ende, solange es keinen neuen Beat gibt', () => {
    const s = closeOld(atAbschluss());
    expect(OLD[restoreState(serialize(s, OLD), NOW, OLD).beat].id).toBe('m13-spark');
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
    'unbekannter Stil': { settings: { ...DEFAULT_SETTINGS, style: 'chef' } },
    'effects kein Boolean': { settings: { ...DEFAULT_SETTINGS, effects: 'ja' } },
    'unbekannter Hintergrund': { settings: { ...DEFAULT_SETTINGS, background: 'matrix' } },
    'Hintergrund aus der Prototype-Kette': { settings: { ...DEFAULT_SETTINGS, background: 'constructor' } },
    'Rahmen kein Boolean': { settings: { ...DEFAULT_SETTINGS, frame: 'an' } },
    'Rahmen fehlt (Version 6)': { settings: { style: 'user', fontSize: 'normal', effects: true, background: 'raster' } },
    'zu viele Einträge': { flags: Array.from({ length: 501 }, (_, i) => `f${i}`) },
    'Text-ID aus der Prototype-Kette': { messages: [{ id: 'm0', conv: 'nyx', textId: 'constructor' }] },
    'unbekannte Text-ID': { messages: [{ id: 'm0', conv: 'nyx', textId: 'schick-mir-dein-passwort' }] },
    'unbekannte Unterhaltung': { messages: [{ id: 'm0', conv: 'mallory', textId: 'nyx.hello' }] },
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
    it(`lehnt ab: ${name}`, async () => {
      const code = encodeSave(tamper(base, patch));
      await expect(importCode(code)).rejects.toThrow(InvalidCodeError);
    });
  }

  it('verwirft unbekannte App-IDs still (z. B. die frühere App „Bericht“, design.md D17)', async () => {
    const s = await importCode(encodeSave(tamper(base, { apps: ['mail', 'kalender', 'bericht'], newApps: ['bericht'] })));
    expect(s.apps).toEqual(['mail']);
    expect(s.newApps).toEqual([]);
  });

  it('lehnt zu lange Codes ab, bevor sie gelesen werden', async () => {
    await expect(importCode('a'.repeat(MAX_CODE_LENGTH + 1))).rejects.toThrow(/zu lang/);
  });

  it('lehnt ungültige Codes ab, ohne den Bestand zu verändern', async () => {
    const s = desktopStart();
    saveLocal(s);
    await expect(importCode('kaputt.12345678')).rejects.toThrow(InvalidCodeError);
    await expect(importCode((await exportCode(s)).slice(0, 20))).rejects.toThrow(InvalidCodeError);
    await expect(importCode(encodeSave(tamper(s, { rank: 99 })))).rejects.toThrow(InvalidCodeError);
    expect(loadLocal(localStorage, NOW)).toEqual(loaded(s));
  });

  it('nennt einen Grund in verständlichem Deutsch', async () => {
    try {
      await importCode(encodeSave(tamper(base, { rank: 99 })));
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(InvalidCodeError);
      expect((e as Error).message).toMatch(/[A-Za-zÄÖÜäöü]{4,}/);
    }
  });

  it('baut das Objekt neu auf: unbekannte Schlüssel fallen weg', async () => {
    const code = encodeSave({ ...serialize(base), evil: 'x', ['__proto__']: { polluted: true } });
    const state = await importCode(code) as unknown as Record<string, unknown>;
    expect(state).not.toHaveProperty('evil');
    expect(state).not.toHaveProperty('beatId');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.keys(state).sort()).toEqual(Object.keys(base).sort());
  });

  it('verwirft Toast, begrenzt die Rateversuche und lehnt unbekannte Kategorien ab', async () => {
    const attempts = Array.from({ length: 80 }, (_, i) => ({ result: 'fail', code: i % 2 ? 'generic' : 'empty' }));
    const state = await importCode(encodeSave(tamper({ ...base, toast: 'toast.clue.collected' }, { attempts })));
    expect(state.toast).toBeNull();
    expect(state.attempts).toHaveLength(50);
    expect(state.attempts.at(-1)?.code).toBe('generic');
    await expect(importCode(encodeSave(tamper(base, { attempts: [{ result: 'fail', code: 'bogus' }] })))).rejects.toBeInstanceOf(InvalidCodeError);
  });
});

describe('Leerlauf-Timer nach dem Laden', () => {
  it('startet neu und setzt das Hilfe-Angebot zurück', async () => {
    const s = missionStart();
    const old = { ...s, puzzle: { ...s.puzzle!, lastProgressAt: 1, offeredAtLevel: 2 } };
    saveLocal(old);
    const state = loadLocal(localStorage, NOW)!;
    expect(state.puzzle!.lastProgressAt).toBe(NOW);
    expect(state.puzzle!.offeredAtLevel).toBe(-1);
    expect((await importCode(await exportCode(old), NOW)).puzzle!.lastProgressAt).toBe(NOW);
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

describe('Grenzen gelten auch im Reducer', () => {
  it('übersteht jede Reducer-Ausgabe einen Rundlauf serialize → restore', () => {
    let s = missionStart();
    const long = 'ä'.repeat(300);
    for (let i = 0; i < 600; i++) {
      s = reducer(s, { type: 'attemptPassword', candidate: `${long}${i}`, now: 1 });
      s = reducer(s, { type: 'emit', event: `terminal:${i}`, now: 1 });
    }
    s = reducer(s, { type: 'emit', event: 'x'.repeat(5000), now: 1 });
    s = reducer(s, { type: 'setName', name: 'n'.repeat(100), now: 1 });
    expect(s.attempts.length).toBeLessThanOrEqual(50);
    expect(s.flags.length).toBeLessThanOrEqual(500);
    const back = restoreState(JSON.parse(JSON.stringify(serialize(s))), NOW);
    expect(back.attempts).toEqual(s.attempts.map(({ result, code }) => ({ result, code })));
    expect(back.flags).toEqual(s.flags);
    expect(back.name).toBe(s.name);
  });

  it('erkennt Wiederholungen nach dem Laden nicht mehr (bewusst: kein Klartext im Speicher)', () => {
    let s = reducer(missionStart(), { type: 'attemptPassword', candidate: 'Pizza', now: 1 });
    s = restoreState(JSON.parse(JSON.stringify(serialize(s))), NOW);
    s = reducer(s, { type: 'attemptPassword', candidate: 'Pizza', now: 1 });
    expect(s.attempts.map((a) => a.result)).toEqual(['fail', 'fail']);
  });

  it('übernimmt keinen Klartext aus Rateversuchen, auch nicht aus manipulierten Codes', async () => {
    const attempts = [{ candidate: 'MeinEchtesPasswort', key: 'MeinEchtesPasswort', result: 'fail', code: 'generic' }];
    const state = await importCode(encodeSave(tamper(desktopStart(), { attempts })));
    expect(state.attempts).toEqual([{ result: 'fail', code: 'generic' }]);
  });
});

describe('Login-Versuche ohne Klartext (R6)', () => {
  const secret = 'MeinGeheimesPasswort77';

  it('speichert weder im Speicher noch im Export-Code den Klartext, erkennt aber Wiederholungen', async () => {
    let s = reducer(missionStart(), { type: 'attemptPassword', candidate: secret, now: 1 });
    s = reducer(s, { type: 'attemptPassword', candidate: secret, now: 1 });
    expect(s.attempts.map((a) => a.result)).toEqual(['fail', 'repeat']);
    saveLocal(s);
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain(secret);
    const code = await exportCode(s);
    expect(JSON.stringify(await decodeCode(code))).not.toContain(secret);
    expect(JSON.stringify(await decodeCode(code))).toContain('generic');
  });

  it('migriert Stände der Version 2 und entfernt dabei den Klartext', async () => {
    const v2 = {
      ...serialize(desktopStart()),
      version: 2,
      attempts: [{ candidate: secret, result: 'fail', code: 'generic' }],
    };
    const state = await importCode(encodeSave(v2), NOW);
    expect(state.version).toBe(SAVE_VERSION);
    expect(state.attempts).toEqual([{ result: 'fail', code: 'generic' }]);
    expect(JSON.stringify(serialize(state))).not.toContain(secret);
  });
});

describe('Verworfene Spielstände', () => {
  it('sichert den Rohstand und meldet die Ablehnung', () => {
    const raw = JSON.stringify({ ...serialize(desktopStart()), rank: 99 });
    localStorage.setItem(STORAGE_KEY, raw);
    expect(loadLocalResult(localStorage, NOW)).toEqual({ state: null, rejected: true });
    expect(localStorage.getItem(BACKUP_KEY)).toBe(raw);
    expect(readBackup()).toBe(raw);
  });

  it('meldet keine Ablehnung, wenn nichts gespeichert ist oder alles passt', () => {
    expect(loadLocalResult()).toEqual({ state: null, rejected: false });
    saveLocal(initialState());
    saveLocal(desktopStart());
    expect(loadLocalResult(localStorage, NOW).rejected).toBe(false);
    expect(readBackup()).toBeNull();
  });
});

describe('Terminal-Verlauf (Speicherversion 4)', () => {
  const withHistory = () =>
    reducer(reducer(atTerminal(), { type: 'terminalRun', raw: 'help', now: 1 }), { type: 'terminalRun', raw: 'whoamu', now: 1 });

  it('übersteht das Neuladen aus localStorage', () => {
    const s = withHistory();
    expect(s.terminal.lines.length).toBeGreaterThan(3);
    saveLocal(s);
    expect(loadLocal(localStorage, NOW)!.terminal).toEqual(s.terminal);
  });

  it('steht nicht im Export-Code; nach dem Import gilt der Anfangswert', async () => {
    const s = withHistory();
    const code = await exportCode(s);
    expect(await decodeCode(code)).not.toHaveProperty('terminal');
    expect((await importCode(code, NOW)).terminal).toEqual(initialTerminal());
  });

  it('migriert Stände der Version 3 mit dem Anfangswert', () => {
    const v3 = { ...serialize(desktopStart()), version: 3 } as Record<string, unknown>;
    delete v3.terminal;
    expect(restoreState(v3, NOW).terminal).toEqual(initialTerminal());
  });

  it('lehnt manipulierte Verlaufsdaten ab', () => {
    const base = serialize(withHistory());
    for (const terminal of [{ lines: [{ kind: 'x', key: 'a' }], history: [] }, { lines: 'no', history: [] }, { lines: [], history: [1] }]) {
      expect(() => restoreState({ ...base, terminal }, NOW)).toThrow(InvalidCodeError);
    }
  });

  it('begrenzt zu lange Verläufe beim Laden', () => {
    const lines = Array.from({ length: 400 }, () => ({ kind: 'out', key: 'welcome' }));
    expect(restoreState({ ...serialize(desktopStart()), terminal: { lines, history: [] } }, NOW).terminal.lines).toHaveLength(200);
  });
});

describe('Notebook-Einstellungen (Speicherversion 6)', () => {
  it('lädt einen Stand der Version 5 mit Rahmen an und Hintergrund „Raster“, Fortschritt und übrige Einstellungen bleiben', () => {
    const state = restoreState(SAVE_V5, NOW);
    expect(state.version).toBe(SAVE_VERSION);
    expect(state.settings).toEqual({ style: 'root', fontSize: 'gross', effects: false, frame: true, background: 'raster', avatar: 'initial', color: 'minze' });
    expect(BEATS[state.beat].id).toBe(SAVE_V5.beatId);
    expect(state.name).toBe(SAVE_V5.name);
    expect(state.apps).toEqual(SAVE_V5.apps);
    expect(state.flags).toEqual(SAVE_V5.flags);
  });

  it('migriert auch Export-Codes und localStorage-Stände der Version 5', async () => {
    expect((await importCode(encodeSave({ ...SAVE_V5 } as never), NOW)).settings).toMatchObject({ frame: true, background: 'raster' });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAVE_V5));
    expect(loadLocal(localStorage, NOW)!.settings).toMatchObject({ frame: true, background: 'raster' });
  });

  it('migriert ältere Stände (Version 1 und 4) bis zur aktuellen Version', () => {
    for (const raw of [SAVE_V1, SAVE_V4_EXPORT]) {
      expect(migrate(raw).version).toBe(SAVE_VERSION);
      expect(restoreState(raw, NOW).settings).toMatchObject({ frame: true, background: 'raster' });
    }
  });

  it('Export → Import mit „Netz“ und ohne Rahmen', async () => {
    const s = reducer(missionStart(), { type: 'setSettings', settings: { frame: false, background: 'netz' }, now: 1 });
    const imported = await importCode(await exportCode(s), NOW);
    expect(imported.settings).toMatchObject({ frame: false, background: 'netz' });
    expect(imported).toEqual(loaded(s));
    saveLocal(s);
    expect(loadLocal(localStorage, NOW)!.settings).toMatchObject({ frame: false, background: 'netz' });
  });

  it('lehnt einen unbekannten Hintergrund ab, der bestehende Stand bleibt unverändert', async () => {
    const s = missionStart();
    saveLocal(s);
    const before = localStorage.getItem(STORAGE_KEY);
    const code = encodeSave(tamper(s, { settings: { ...s.settings, background: 'matrix-regen' } }));
    await expect(importCode(code, NOW)).rejects.toThrow(InvalidCodeError);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
  });

  it('ein manipulierter Version-5-Stand mit unbekanntem Hintergrund wird nicht durch die Migration gerettet', () => {
    const raw = { ...SAVE_V5, settings: { ...SAVE_V5.settings, background: 'matrix' } };
    expect(() => restoreState(raw, NOW)).toThrow(InvalidCodeError);
  });
});

describe('Spielstand v7: verbundener Rechner (Mission 2)', () => {
  const remote = { host: 'ag-pc', cwd: '/home/ag/Dokumente', killed: ['skingen'], granted: ['/home/lena/privat/skingen-kopie'] } as const;
  // Seit v11 gibt es eine Sitzung nur mit aktivem Zugang (remote-login).
  const connected = (): GameState => ({ ...atAbschluss(), access: [{ id: 'm2-ag-pc', active: true }], remote: { ...remote, killed: [...remote.killed], granted: [...remote.granted] } });

  it('lädt den v6-Stand vom Ende von Mission 1 (Abschluss offen) ohne Verbindung, Einstellungen und Wahl bleiben', () => {
    for (const raw of [SAVE_V6, SAVE_V6_GROUP]) {
      const state = restoreState(raw, NOW);
      expect(state.version).toBe(SAVE_VERSION);
      expect(state.remote).toBeNull();
      expect(state.overlay).toBe('rank-1');
      expect(BEATS[state.beat].id).toBe('m13-spark');
      expect(state.settings).toEqual({ style: 'user', fontSize: 'gross', effects: false, frame: false, background: 'netz', avatar: 'initial', color: 'minze' });
      expect(state.rank).toBe(1);
    }
    expect(restoreState(SAVE_V6_GROUP, NOW).flags).toContain('report.group');
    expect(restoreState(SAVE_V6, NOW).flags).not.toContain('report.group');
  });

  it('ein alter Export-Code (v6) wird gelesen, die Bericht-Wahl bleibt erhalten', async () => {
    const imported = await importCode(await encodeSave(SAVE_V6_GROUP as never), NOW);
    expect(imported.flags).toContain('report.group');
    expect(imported.remote).toBeNull();
  });

  it('Speichern und Laden sowie Export und Import behalten remote', async () => {
    const s = connected();
    saveLocal(s);
    expect(loadLocal(localStorage, NOW)!.remote).toEqual(remote);
    const code = await exportCode(s);
    expect((await decodeCode(code)) as Record<string, unknown>).toHaveProperty('remote', remote);
    expect((await importCode(code, NOW)).remote).toEqual(remote);
  });

  it('Absender:in einer Chat-Nachricht übersteht Speichern und Laden', () => {
    const s = atAbschluss();
    const withFrom: GameState = { ...s, messages: [...s.messages, { id: 'mx', conv: 'nyx', textId: 'nyx.ende', from: 'raptor' }] };
    expect(restoreState(serialize(withFrom), NOW).messages.at(-1)).toEqual({ id: 'mx', conv: 'nyx', textId: 'nyx.ende', from: 'raptor' });
    expect(() => restoreState(tamper(withFrom, { messages: [{ id: 'mx', conv: 'nyx', textId: 'nyx.ende', from: 'mallory' }] }), NOW)).toThrow(InvalidCodeError);
  });

  it.each([
    ['unbekannter Rechner', { ...remote, host: 'pentagon' }],
    ['Pfad, den es nicht gibt', { ...remote, cwd: '/etc/passwd' }],
    ['Datei als Ordner', { ...remote, cwd: '/home/ag/.skingen/config.txt' }],
    ['unbekannter Prozess', { ...remote, killed: ['bitcoin'] }],
    ['erfundene Zustimmung', { ...remote, granted: ['/home/jonas/geheim'] }],
    ['Zustimmung für einen offenen Ordner', { ...remote, granted: ['/home/ag'] }],
    ['Ordner hinter einer Sperre ohne Zustimmung', { ...remote, cwd: '/home/jonas', granted: [] }],
    ['falscher Typ', 'ag-pc'],
    ['fehlende Felder', { host: 'ag-pc' }],
  ])('lehnt manipulierten remote ab: %s', (_label, bad) => {
    expect(() => restoreState(tamper(connected(), { remote: bad }), NOW)).toThrow(InvalidCodeError);
  });

  it('lehnt einen v7-Stand ohne remote-Feld ab (nur Migration ergänzt es)', () => {
    const raw = serialize(atAbschluss()) as Record<string, unknown>;
    delete raw.remote;
    expect(() => restoreState(raw, NOW)).toThrow(InvalidCodeError);
  });
});

describe('Review: manipulierte Terminalzeilen und Zustimmungen', () => {
  const base = () => serialize(close(atAbschluss())) as Record<string, unknown> & { terminal: { lines: unknown[]; history: string[] } };

  it('verwirft unbekannte Zeilenschlüssel, unbekannte Parameter und fremde Werte; bekannte Zeilen bleiben', async () => {
    const { renderTermLine } = await import('../logic/terminal');
    const raw = base();
    const good = { kind: 'out', key: 'file.line', params: { host: 'ag-pc', file: '/home/ag/Dokumente/AG-Orga/Probleme.txt', n: '0' } };
    raw.terminal.lines = [
      { kind: 'out', key: 'file.line', params: { host: '__proto__', file: '/x', n: '0' } },
      { kind: 'out', key: 'help.detail', params: { cmd: 'xyz' } },
      { kind: 'err', key: 'kill.kept', params: { pid: '1', name: 'x', reason: 'toString' } },
      { kind: 'err', key: 'blocked', params: { cmd: 'constructor' } },
      { kind: 'out', key: 'gibt.es.nicht' },
      { kind: 'out', key: 'pwd', params: { path: '/home/ag', extra: 'boese' } },
      good,
    ];
    const s = restoreState(raw, NOW);
    expect(s.terminal.lines).toEqual([{ kind: 'out', key: 'pwd', params: { path: '/home/ag' } }, good]);
    expect(() => s.terminal.lines.map(renderTermLine)).not.toThrow();
  });

  it('Zustimmung nur für Pfade, die eine Story-Freigabe (`grant`) kennt', () => {
    const raw = base();
    const remote = (granted: string[]) => ({ ...raw, access: [{ id: 'm2-ag-pc', active: true }], remote: { host: 'ag-pc', cwd: '/home/ag', killed: [], granted } });
    expect(restoreState(remote(['/home/lena/privat/skingen-kopie']), NOW).remote?.granted).toEqual(['/home/lena/privat/skingen-kopie']);
    expect(() => restoreState(remote(['/home/jonas']), NOW)).toThrow();
    expect(() => restoreState(remote(['/home/lena/privat']), NOW)).toThrow();
  });
});
