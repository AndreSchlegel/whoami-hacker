import { describe, expect, it } from 'vitest';
import { applyCrypto, createReducer, DEFAULT_SETTINGS, initialState } from './reducer';
import { exportCode, importCode, migrate, restoreState, saveLocal, serialize } from './persistence';
import { decodeCode, encodeCode } from '../logic/saveCodec';
import { BEATS } from '../content/de/story';
import { BACKUP_KEY, CLUE_KEY, UEBERGABE_PATHS } from '../content/de/uebergabe';
import { KISTE_INBOX } from '../content/de/postfach';
import { SAVE_V8_AUSHANG, SAVE_V8_MELDEN, SAVE_V8_SCAN } from './fixtures/saveV8';
import { SAVE_VERSION, type Beat, type CryptoState, type GameState } from './types';
import { loginWith, logout } from '../test/login';
import { beat4, choose4, directM4, emit4, fails4, M4_INPUT, M4_STEPS, mark4, term4 } from '../test/m4';
import { afterEnd } from '../test/story';

const T = 1_000;
const reducer = createReducer(BEATS);

/**
 * Test-Beats: ag-pc, dann kiste-pc (Zugang Mission 3), dann neuer Zugang für kiste-pc (Mission 4): Die Freigabe aus
 * Mission 3 endet vorher, ein Rätsel zählt Fehlversuche.
 */
const TEST_BEATS: Beat[] = [
  { id: 't-ag', enter: [{ type: 'shareAccess', id: 'm2-ag-pc' }], until: ['go'] },
  { id: 't-kiste', enter: [{ type: 'revokeAccess', id: 'm2-ag-pc' }, { type: 'shareAccess', id: 'm3-kiste-netz' }, { type: 'puzzle', id: 'caesar' }], until: ['again'] },
  {
    id: 't-again',
    enter: [
      { type: 'revokeAccess', id: 'm3-kiste-netz' },
      { type: 'shareAccess', id: 'm4-kiste-ag' },
      { type: 'clue', id: CLUE_KEY },
      { type: 'clue', id: CLUE_KEY },
      { type: 'clue', id: '__proto__' },
    ],
    until: ['never'],
  },
];
const testReducer = createReducer(TEST_BEATS);
const tEmit = (s: GameState, event: string) => testReducer(s, { type: 'emit', event, now: T });
const start = () => loginWith(testReducer, testReducer(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T }), 'm2-ag-pc');

/** Mission 4 bis zum Postfach (Direkteinstieg). */
const atPostfach = (style: 'user' | 'admin' | 'root' = 'admin') => M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4({ style }))));
/** Mission 4 bis zur Schlüssel-Wahl. */
const atSchluessel = (style: 'user' | 'admin' | 'root' = 'admin') => M4_STEPS.grenze(M4_STEPS.phishing(atPostfach(style)), 'b');

describe('2.1 Anmeldung je Auftrag, crypto beim Anmelden', () => {
  it('ag-pc → kiste-pc: Freigabe-Ende meldet ab; neue Anmeldung mit neuem Pfad, neuem Netz, crypto leer', () => {
    const ag = start();
    expect(ag.remote?.host).toBe('ag-pc');
    expect(ag.crypto).toEqual({ verified: [], decrypted: [], marked: [] });
    const out = tEmit(ag, 'go');
    expect(out.remote).toBeNull();
    expect(out.access).toEqual([{ id: 'm2-ag-pc', active: false }, { id: 'm3-kiste-netz', active: true }]);
    const k = loginWith(testReducer, out, 'm3-kiste-netz');
    expect(k.remote).toEqual({ host: 'kiste-pc', cwd: '/home/kiste', killed: [], granted: [] });
    expect(k.net?.dns).toBe('alt-dns');
  });

  it('neuer Zugang für kiste-pc: repariertes DNS und Gerätestand bleiben, Pfad beginnt im Home-Ordner', () => {
    let s = loginWith(testReducer, tEmit(start(), 'go'), 'm3-kiste-netz');
    s = { ...s, net: { ...s.net!, dns: 'isp-dns', discovered: ['self', 'router'] }, remote: { ...s.remote!, cwd: '/home/kiste/Notizen' } };
    s = logout(testReducer, s);
    const again = tEmit(s, 'again');
    expect(again.access.filter((a) => a.active)).toEqual([{ id: 'm4-kiste-ag', active: true }]);
    const back = loginWith(testReducer, again, 'm4-kiste-ag');
    expect(back.net).toEqual(s.net);
    expect(back.remote).toEqual({ host: 'kiste-pc', cwd: '/home/kiste', killed: [], granted: [] });
  });

  it('Direkteinstieg: Anmeldung baut den Anfangszustand auf, crypto wird leer', () => {
    const s = M4_STEPS.accept(directM4());
    expect(s.remote?.host).toBe('kiste-pc');
    expect(s.net?.dns).toBe('alt-dns');
    expect(s.crypto).toEqual({ verified: [], decrypted: [], marked: [] });
    expect(s.commands).not.toEqual(expect.arrayContaining(['ipconfig']));
  });

  it('aus dem v8-Stand (Ende Mission 3) bleibt das reparierte Netz erhalten', () => {
    let s = reducer(restoreState(SAVE_V8_MELDEN, T), { type: 'closeOverlay', now: T });
    expect(beat4(s)).toBe('m4-post');
    s = M4_STEPS.accept(s);
    expect(s.net?.dns).toBe('isp-dns');
    expect(s.crypto).toEqual({ verified: [], decrypted: [], marked: [] });
  });
});

describe('2.2 Effekt clue', () => {
  it('legt die Karte einmal an und ignoriert unbekannte IDs (auch __proto__)', () => {
    const s = tEmit(tEmit(start(), 'go'), 'again');
    expect(s.clues).toEqual([CLUE_KEY]);
  });
});

describe('2.3 terminalRun übernimmt crypto', () => {
  it('verified und decrypted nur mit bekannten IDs', () => {
    let s = atSchluessel();
    expect(s.crypto?.verified).toEqual(['backup']);
    s = M4_STEPS.decrypt(M4_STEPS.key(s));
    expect(s.crypto?.decrypted).toEqual(['backup']);
  });

  it.each<[string, CryptoState]>([
    ['unbekannte ID', { verified: ['gibtsnicht'], decrypted: [], marked: [] }],
    ['__proto__', { verified: ['__proto__'], decrypted: [], marked: [] }],
    ['doppelt', { verified: ['backup', 'backup'], decrypted: [], marked: [] }],
    ['decrypted ohne verified', { verified: [], decrypted: ['backup'], marked: [] }],
    ['zu lang', { verified: [], decrypted: [], marked: [...KISTE_INBOX.mails.map((m) => m.id), 'speicher'] }],
  ])('Grenzwerte: %s wird verworfen', (_n, next) => {
    const prev: CryptoState = { verified: [], decrypted: [], marked: [] };
    expect(applyCrypto(prev, next)).toBe(prev);
  });
});

describe('2.4 mailMark', () => {
  it('Phishing wird markiert, phish.done erst, wenn alle sichtbaren markiert sind (admin: 3)', () => {
    let s = atPostfach();
    expect(beat4(s)).toBe('m4-postfach');
    s = mark4(s, 'speicher');
    expect(s.crypto?.marked).toEqual(['speicher']);
    expect(s.flags).toContain('mail.marked:speicher');
    s = mark4(s, 'gewinn');
    expect(s.flags).not.toContain('phish.done');
    s = mark4(s, 'chef');
    expect(s.flags).toContain('phish.done');
    expect(beat4(s)).toBe('m4-grenze');
  });

  it('echte Mail: mail.kept, Fehlversuch, keine Änderung', () => {
    const s = atPostfach();
    const next = mark4(s, 'rechnung');
    expect(next.crypto).toEqual(s.crypto);
    expect(next.flags).toContain('mail.kept:rechnung');
    expect(fails4(next)).toEqual([fails4(s)[0] + 1, fails4(s)[1] + 1]);
  });

  it('dieselbe echte Mail noch einmal markiert: kein weiterer Fehlversuch (Review Kann 1)', () => {
    const once = mark4(atPostfach(), 'rechnung');
    expect(mark4(mark4(once, 'rechnung'), 'rechnung')).toBe(once);
    expect(fails4(mark4(once, 'uebung'))[0]).toBe(fails4(once)[0] + 1);
  });

  it('doppelt, unsichtbar (root-Mail im Stil admin) und __proto__ ändern nichts', () => {
    const s = mark4(atPostfach(), 'speicher');
    for (const id of ['speicher', 'doppel', '__proto__', 'constructor', 'toString', 'hasOwnProperty', 'prototype']) expect(mark4(s, id)).toBe(s);
  });

  it('vor dem Postfach-Beat ist Markieren wirkungslos', () => {
    const s = M4_STEPS.notiz(M4_STEPS.accept(directM4()));
    expect(s.flags).not.toContain(KISTE_INBOX.flag);
    expect(mark4(s, 'speicher')).toBe(s);
  });

  it('Stilwechsel user → root mit offenem Rätsel: neue Mails bleiben offen, zurück zu user löst', () => {
    let s = atPostfach('user');
    s = mark4(mark4(s, 'speicher'), 'gewinn');
    expect(beat4(s)).toBe('m4-grenze');
    // Neuer Durchgang: erst eine markieren, dann Stil wechseln.
    let u = mark4(atPostfach('user'), 'speicher');
    u = reducer(u, { type: 'setSettings', settings: { style: 'root' }, now: T });
    u = mark4(u, 'gewinn');
    expect(beat4(u)).toBe('m4-postfach');
    u = mark4(mark4(u, 'chef'), 'doppel');
    expect(beat4(u)).toBe('m4-grenze');
  });

  it('Stilwechsel root → user löst das Rätsel, wenn alle user-Mails markiert sind', () => {
    let s = mark4(mark4(atPostfach('root'), 'speicher'), 'gewinn');
    expect(beat4(s)).toBe('m4-postfach');
    s = reducer(s, { type: 'setSettings', settings: { style: 'user' }, now: T });
    expect(s.flags).toContain('phish.done');
    expect(beat4(s)).toBe('m4-grenze');
  });
});

describe('2.5 Fehlversuche', () => {
  const counting: Array<[string, (s: GameState) => GameState, (s: GameState) => GameState]> = [
    ['decrypt.wrong', (s) => M4_STEPS.key(s), (s) => term4(s, 'entschluessele Uebergabe/webseite-backup.kiste FALSCH-1')],
    ['mail.kept', (s) => s, (s) => mark4(s, 'rechnung')],
    ['path.unknown', (s) => s, (s) => term4(s, 'caesar 3 gibtsnicht.txt')],
    ['choice:m4-schluessel-mail', (s) => s, (s) => choose4(s, 'm4-schluessel-mail')],
    ['choice:m4-schluessel-alle', (s) => s, (s) => choose4(s, 'm4-schluessel-alle')],
  ];

  it.each(counting)('%s zählt', (name, prep, act) => {
    const base = name === 'mail.kept' ? atPostfach() : name === 'path.unknown' ? M4_STEPS.accept(directM4()) : atSchluessel();
    const before = prep(base);
    const after = act(before);
    expect(fails4(after)).toEqual([fails4(before)[0] + 1, fails4(before)[1] + 1]);
  });

  const neutral: Array<[string, () => GameState, string]> = [
    ['caesar.try', () => M4_STEPS.accept(directM4()), 'caesar 3 Uebergabe/notiz-technik-ag.txt'],
    ['caesar alle', () => M4_STEPS.accept(directM4()), 'caesar alle Uebergabe/notiz-technik-ag.txt'],
    ['crypto.invalid', () => M4_STEPS.accept(directM4()), 'caesar 26 Uebergabe/notiz-technik-ag.txt'],
    ['hash.diff (alt)', () => M4_STEPS.notiz(M4_STEPS.accept(directM4())), `pruefsumme Uebergabe/webseite-backup-alt.kiste ${M4_INPUT.hashReal.split(' ').pop()}`],
    ['hash.other', () => M4_STEPS.notiz(M4_STEPS.accept(directM4())), 'pruefsumme Uebergabe/webseite-backup.kiste 0000-0000'],
    ['decrypt.unverified', () => atSchluessel(), `entschluessele Downloads/webseite-backup-neu.kiste ${BACKUP_KEY}`],
    ['cmd.blocked:hashcat', () => M4_STEPS.accept(directM4()), 'hashcat login-liste.txt'],
    ['cmd.blocked:john', () => M4_STEPS.accept(directM4()), 'john'],
  ];

  it.each(neutral)('%s zählt nicht', (_n, base, cmd) => {
    const before = base();
    expect(fails4(term4(before, cmd))).toEqual(fails4(before));
  });

  it('mail.blocked zählt nicht', () => {
    const before = atPostfach();
    expect(fails4(emit4(before, 'mail.blocked'))).toEqual(fails4(before));
  });

  it('Grenz-Wahlen zählen nicht und schlagen keinen Stilwechsel vor', () => {
    let s = M4_STEPS.phishing(atPostfach());
    expect(beat4(s)).toBe('m4-grenze');
    const before = fails4(s);
    s = M4_STEPS.grenze(s, 'a+b');
    expect(beat4(s)).toBe('m4-schluessel');
    expect(s.flags.some((f) => f.startsWith('style.suggested'))).toBe(false);
    expect(before[0]).toBe(0);
  });
});

describe('2.6 Spielstand v9', () => {
  it.each([
    ['scan+aushang', SAVE_V8_SCAN],
    ['aushang', SAVE_V8_AUSHANG],
    ['melden', SAVE_V8_MELDEN],
  ])('v8-Stand (%s) lädt mit crypto: null, abgemeldet (Rang-Beat), DNS repariert', (_n, raw) => {
    const s = restoreState(raw, T);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.crypto).toBeNull();
    expect(s.remote).toBeNull();
    expect(s.devices.map((d) => d.host)).toEqual(['kiste-pc']);
    expect(s.net?.dns).toBe('isp-dns');
    expect(s.overlay).toBe('mission-3-end');
    expect(beat4(s)).toBe('m3-flare');
  });

  it('Migration v8 → v9 ergänzt crypto: null', () => {
    const m = migrate(structuredClone(SAVE_V8_MELDEN));
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.crypto).toBeNull();
  });

  it('Export → Import mit crypto; der Export-Code enthält weder Schlüssel noch Terminal-Eingaben', async () => {
    const s = M4_STEPS.decrypt(M4_STEPS.key(atSchluessel()));
    const code = await exportCode(s);
    const back = await importCode(code, T);
    expect(back.crypto).toEqual(s.crypto);
    const decoded = (await decodeCode(code)) as Record<string, unknown>;
    expect(Object.hasOwn(decoded, 'terminal')).toBe(false);
    const raw = JSON.stringify(decoded);
    expect(raw).not.toContain(BACKUP_KEY);
    expect(raw).not.toContain('•••');
    expect(raw).not.toContain('webseite-backup.kiste');
  });

  it.each([
    ['__proto__', { verified: ['__proto__'], decrypted: [], marked: [] }],
    ['constructor', { verified: [], decrypted: [], marked: ['constructor'] }],
    ['unbekannte ID', { verified: ['backup'], decrypted: ['backup', 'notiz-x'], marked: [] }],
    ['doppelt', { verified: ['backup', 'backup'], decrypted: [], marked: [] }],
    ['decrypted ohne verified', { verified: [], decrypted: ['backup'], marked: [] }],
    ['kein Objekt', 'backup'],
  ])('manipuliertes crypto (%s) wird abgelehnt, der bestehende Stand bleibt', async (_n, crypto) => {
    const s = atSchluessel();
    const before = structuredClone(s.crypto);
    const raw = { ...serialize(s), crypto } as unknown as Record<string, unknown>;
    await expect(importCode(await encodeCode(raw), T)).rejects.toThrow();
    expect(s.crypto).toEqual(before);
  });

  it('cwd in einem Ordner, dessen Flag fehlt, wird auf den Home-Ordner gesetzt', () => {
    const s = M4_STEPS.accept(directM4());
    const raw = { ...serialize(s), flags: s.flags.filter((f) => f !== 'm4.uebergabe'), remote: { ...s.remote!, cwd: UEBERGABE_PATHS.dir } };
    expect(restoreState(raw, T).remote?.cwd).toBe('/home/kiste');
    const ok = { ...serialize(s), remote: { ...s.remote!, cwd: UEBERGABE_PATHS.dir } };
    expect(restoreState(ok, T).remote?.cwd).toBe(UEBERGABE_PATHS.dir);
  });

  it('der gespeicherte Verlauf enthält den Schlüssel nicht (auch nicht getippt)', () => {
    const s = term4(M4_STEPS.key(atSchluessel()), `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY.toLowerCase()}`);
    expect(s.crypto?.decrypted).toEqual(['backup']);
    expect(JSON.stringify(serialize(s)).toLowerCase()).not.toContain(BACKUP_KEY.toLowerCase());
  });

  it.each([
    ['zwei Teile', `entschluessele ${BACKUP_KEY}`],
    ['vertauschte Argumente', `entschluessele ${BACKUP_KEY} Uebergabe/webseite-backup.kiste`],
    ['in cat', `cat ${BACKUP_KEY}`],
    ['klein, mit Pipe', `ls | grep ${BACKUP_KEY.toLowerCase()}`],
    ['vor der Wahl', `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`],
    ['unbekannter Befehl', `${BACKUP_KEY}`],
  ])('Schlüssel %s: weder in Verlauf, Zeilen noch localStorage (Review S2)', (_n, cmd) => {
    const s = term4(atSchluessel(), cmd);
    const json = JSON.stringify(s.terminal).toLowerCase();
    expect(json).not.toContain(BACKUP_KEY.toLowerCase());
    expect(s.terminal.history.at(-1)).toContain('•••');
    const storage = new Map<string, string>();
    saveLocal(s, { setItem: (k: string, v: string) => storage.set(k, v), getItem: (k: string) => storage.get(k) ?? null, removeItem: () => undefined, clear: () => undefined, key: () => null, length: 0 } as Storage);
    expect(storage.size).toBe(1);
    expect([...storage.values()].join('').toLowerCase()).not.toContain(BACKUP_KEY.toLowerCase());
  });
});

describe('2.7/2.8 Übergang und Abschluss', () => {
  it('nach overlay.closed:mission-3-end rückt der v8-Stand in m4-post; net und Gerätestand bleiben, keine Sitzung', () => {
    const loaded = restoreState(SAVE_V8_SCAN, T);
    const s = reducer(loaded, { type: 'closeOverlay', now: T });
    expect(beat4(s)).toBe('m4-post');
    expect(s.mails).toContain('kiste-uebergabe');
    expect(s.net).toEqual(loaded.net);
    expect(s.remote).toBeNull();
    expect(s.devices).toEqual(loaded.devices);
    expect(s.tip).toBe('tip.m4.mail');
  });

  it('rank 4 mit final öffnet mission-4-end', () => {
    let s = M4_STEPS.decrypt(M4_STEPS.key(atSchluessel()));
    s = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(s)));
    expect(s.rank).toBe(4);
    expect(s.overlay).toBe('mission-4-end');
    expect(beat4(s)).toBe('m4-neon');
    s = M4_STEPS.close(s);
    expect(s.overlay).toBeNull();
    expect(beat4(s)).toBe(afterEnd('m4'));
  });
});
