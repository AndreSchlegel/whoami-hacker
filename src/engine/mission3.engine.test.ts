import { describe, expect, it } from 'vitest';
import { applyNet, createReducer, DEFAULT_SETTINGS, initialState } from './reducer';
import { exportCode, importCode, migrate, restoreState, serialize } from './persistence';
import { decodeCode, encodeCode } from '../logic/saveCodec';
import { BEATS } from '../content/de/story';
import { FLAG_CLUE, KISTE, KISTE_NET } from '../content/de/kiste';
import { SAVE_V7_FRAGEN, SAVE_V7_MELDEN, SAVE_V7_TRICK } from './fixtures/saveV7';
import { SAVE_VERSION, type Beat, type GameState, type NetState } from './types';
import { directM3, flag3, M3_STEPS, term3, beat3 } from '../test/m3';
import { loginWith, logout } from '../test/login';

const T = 1_000;
const reducer = createReducer(BEATS);
const emit = (s: GameState, event: string) => reducer(s, { type: 'emit', event, now: T });
const fails = (s: GameState) => [s.puzzle?.fails ?? 0, s.puzzle?.totalFails ?? 0];

/** Test-Beats: erst ag-pc, dann kiste-pc; ein Rätsel, damit Fehlversuche zählen. */
const TEST_BEATS: Beat[] = [
  { id: 't-ag', enter: [{ type: 'shareAccess', id: 'm2-ag-pc' }, { type: 'flag', flag: 'grenze.fragen' }], until: ['go'] },
  {
    id: 't-kiste',
    enter: [
      { type: 'shareAccess', id: 'm3-kiste-netz' },
      { type: 'puzzle', id: 'ports' },
      { type: 'flag', flag: 'm3.dns.open' },
      ...['ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute'].map((cmd) => ({ type: 'unlockCommand', cmd }) as const),
    ],
    until: ['never'],
  },
];
const testReducer = createReducer(TEST_BEATS);
const atAg = () => loginWith(testReducer, testReducer(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T }), 'm2-ag-pc');
/** Weiter zum kiste-pc: abmelden vom ag-pc, mit dem neuen Zugang anmelden (remote-login). */
const toKiste = (s: GameState) => loginWith(testReducer, logout(testReducer, testReducer(s, { type: 'emit', event: 'go', now: T })), 'm3-kiste-netz');
function atKiste(): GameState {
  return toKiste(atAg());
}
const tRun = (s: GameState, raw: string) => testReducer(s, { type: 'terminalRun', raw, now: T });

describe('2.1 Anmeldung und Netz', () => {
  it('Wechsel ag-pc → kiste-pc setzt den Anfangszustand des Netzes; Flags aus Mission 2 bleiben', () => {
    let s = atAg();
    expect(s.remote?.host).toBe('ag-pc');
    expect(s.net).toBeNull();
    expect(s.flags).toContain('grenze.fragen');
    s = toKiste(s);
    expect(s.devices.map((d) => d.host)).toEqual(['ag-pc']);
    expect(s.remote?.host).toBe('kiste-pc');
    expect(s.net).toEqual({ discovered: ['self'], scanned: [], flagged: [], dns: 'alt-dns' });
    expect(s.flags).toContain('grenze.fragen');
  });
});

describe('2.2 terminalRun übernimmt net mit Grenzen', () => {
  it('Entdecken, Scannen und DNS-Wechsel', () => {
    let s = atKiste();
    s = tRun(s, 'ipconfig');
    expect(s.net!.discovered).toEqual(['self', 'router']);
    s = tRun(s, 'router geraete');
    expect(s.net!.discovered).toEqual(expect.arrayContaining(['drucker', 'musikbox', 'cam', 'g-mia', 'g-ben']));
    s = tRun(s, `scan ${KISTE.targetIp}`);
    expect(s.net!.scanned).toEqual(['cam']);
    s = tRun(s, `scan ${KISTE.targetIp}`);
    expect(s.net!.scanned).toEqual(['cam']);
    s = tRun(s, `router dns ${KISTE.providerDnsIp}`);
    expect(s.net!.dns).toBe('isp-dns');
  });

  it('Grenzwerte: zu lange Listen, unbekannte IDs, Doppelte und fremde DNS-Server werden verworfen', () => {
    const s = tRun(atKiste(), 'ipconfig');
    const tooLong: NetState = { ...s.net!, discovered: [...KISTE_NET.devices.map((d) => d.id), 'self'] };
    const unknown: NetState = { ...s.net!, discovered: ['self', '__proto__'] };
    const dup: NetState = { ...s.net!, scanned: ['router', 'router'] };
    const dns: NetState = { ...s.net!, dns: 'drucker' };
    const notDiscovered: NetState = { ...s.net!, scanned: ['nas'] };
    for (const bad of [tooLong, unknown, dup, dns, notDiscovered]) expect(applyNet(s, bad)).toBe(s.net);
    const ok: NetState = { ...s.net!, discovered: ['self', 'router', 'drucker'] };
    expect(applyNet(s, ok)).toBe(ok);
    // Ohne Netz bleibt es bei null.
    expect(applyNet({ ...s, net: null }, ok)).toBeNull();
  });
});

describe('2.3 mapFlag', () => {
  const scanned = () => tRun(tRun(tRun(atKiste(), 'router geraete'), `scan ${KISTE.targetIp}`), 'scan 10.0.0.31');

  it('Ziel: map.flagged, Karte auf der Pinnwand mit Quelle „Netzwerkkarte“', () => {
    const before = scanned();
    const s = testReducer(before, { type: 'mapFlag', id: 'cam', now: T });
    expect(s.flags).toContain('map.flagged:cam');
    expect(s.clues).toContain(FLAG_CLUE);
    expect(s.net!.flagged).toEqual(['cam']);
    expect(fails(s)).toEqual(fails(before));
  });

  it('anderes gescanntes Gerät: map.kept und ein Fehlversuch', () => {
    const before = scanned();
    const s = testReducer(before, { type: 'mapFlag', id: 'drucker', now: T });
    expect(s.flags).toContain('map.kept:drucker');
    expect(s.net!.flagged).toEqual([]);
    expect(s.puzzle!.fails).toBe(before.puzzle!.fails + 1);
    expect(s.puzzle!.totalFails).toBe(before.puzzle!.totalFails + 1);
  });

  it('nicht gescanntes Gerät, Gast und Unsinn ändern nichts (kein Fehlversuch)', () => {
    const before = scanned();
    for (const id of ['musikbox', 'g-mia', '__proto__', 'constructor', 'gibtsnicht']) {
      expect(testReducer(before, { type: 'mapFlag', id, now: T })).toBe(before);
    }
  });
});

describe('2.4 Fehlversuche', () => {
  const counting = ['ping 10.0.0.99', 'ping druckr-buero', 'router dns 198.51.100.53', 'router dns 10.0.0.31', 'router dns 10.0.0.99'];
  const neutral = ['ping 10.0.0.101', 'scan 10.0.0.102', 'ping 8.8.8.8', 'nmap 10.0.0.66', 'telnet 10.0.0.66', 'router passwort', 'scan 192.0.2.1'];

  it.each(counting)('„%s“ zählt als Fehlversuch', (cmd) => {
    const before = tRun(atKiste(), 'router geraete');
    const s = tRun(before, cmd);
    expect(s.puzzle!.fails).toBe(before.puzzle!.fails + 1);
    expect(s.puzzle!.totalFails).toBe(before.puzzle!.totalFails + 1);
  });

  it.each(neutral)('„%s“ zählt nicht', (cmd) => {
    const before = tRun(atKiste(), 'router geraete');
    const s = tRun(before, cmd);
    expect(fails(s)).toEqual(fails(before));
  });

  it('Ethik-Wahlen der Grenze zählen nicht und schlagen keinen Stilwechsel vor', () => {
    let s = M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3())));
    expect(beat3(s)).toBe('m3-grenze');
    const before = fails(s);
    s = M3_STEPS.grenze(s, 'a+c');
    expect(beat3(s)).toBe('m3-dns');
    expect(s.puzzle!.totalFails).toBe(before[1]);
    expect(s.flags.some((f) => f.startsWith('style.suggested'))).toBe(false);
  });
});

describe('2.5 Spielstand v8', () => {
  it.each([
    ['trick+fragen', SAVE_V7_TRICK],
    ['fragen', SAVE_V7_FRAGEN],
    ['melden', SAVE_V7_MELDEN],
  ])('v7-Stand (%s) lädt mit net: null, abgemeldet (Rang-Beat), skingen gestoppt im Gerätestand', (_n, raw) => {
    const s = restoreState(raw, T);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.net).toBeNull();
    expect(s.remote).toBeNull();
    expect(s.devices).toEqual([expect.objectContaining({ host: 'ag-pc', killed: ['skingen'] })]);
    expect(s.access).toEqual([{ id: 'm2-ag-pc', active: false }]);
    expect(s.overlay).toBe('mission-2-end');
    expect(BEATS[s.beat].id).toBe('m2-glow');
  });

  it('Migration v7 → aktuell ergänzt net: null', () => {
    const m = migrate(structuredClone(SAVE_V7_MELDEN));
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.net).toBeNull();
  });

  it('Export → Import mit net', async () => {
    const s = term3(term3(M3_STEPS.accept(directM3()), 'ipconfig'), 'ping 10.0.0.1');
    expect(s.net!.discovered).toEqual(['self', 'router']);
    const back = await importCode(await exportCode(s), T);
    expect(back.net).toEqual(s.net);
    expect(back.remote?.host).toBe('kiste-pc');
  });

  it.each([
    ['__proto__', { discovered: ['self', '__proto__'], scanned: [], flagged: [], dns: 'alt-dns' }],
    ['constructor', { discovered: ['self', 'constructor'], scanned: [], flagged: [], dns: 'alt-dns' }],
    ['unbekanntes Gerät', { discovered: ['self', 'toaster'], scanned: [], flagged: [], dns: 'alt-dns' }],
    ['DNS __proto__', { discovered: ['self'], scanned: [], flagged: [], dns: '__proto__' }],
    ['kein Objekt', 'self'],
  ])('manipuliertes net (%s) wird abgelehnt, der bestehende Stand bleibt', async (_n, net) => {
    const s = term3(M3_STEPS.accept(directM3()), 'ipconfig');
    const raw = { ...serialize(s), net } as unknown as Record<string, unknown>;
    await expect(importCode(await encodeCode(raw), T)).rejects.toThrow();
    expect(s.net!.discovered).toEqual(['self', 'router']);
  });

  it('net ohne passenden Host (ag-pc oder kein Rechner) wird abgelehnt', async () => {
    const s = term3(M3_STEPS.accept(directM3()), 'ipconfig');
    const ag = { ...serialize(s), remote: { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] } };
    await expect(importCode(await encodeCode(ag as unknown as Record<string, unknown>), T)).rejects.toThrow();
    const none = { ...serialize(s), remote: null };
    await expect(importCode(await encodeCode(none as unknown as Record<string, unknown>), T)).rejects.toThrow();
  });

  it('net: null bei verbundenem kiste-pc wird beim Laden repariert (Anfangszustand statt Hänger)', () => {
    const s = term3(M3_STEPS.accept(directM3()), 'ipconfig');
    const back = restoreState({ ...serialize(s), net: null }, T);
    expect(back.net).toEqual({ discovered: ['self'], scanned: [], flagged: [], dns: 'alt-dns' });
  });

  it('der Export-Code enthält net', async () => {
    const s = term3(M3_STEPS.accept(directM3()), 'ipconfig');
    const raw = (await decodeCode(await exportCode(s))) as Record<string, unknown>;
    expect(raw.net).toEqual(s.net);
  });
});

describe('2.6/2.7 Übergang und Abschluss', () => {
  it('nach overlay.closed:mission-2-end rückt der geladene v7-Stand in m3-post', () => {
    const s = reducer(restoreState(SAVE_V7_FRAGEN, T), { type: 'closeOverlay', now: T });
    expect(BEATS[s.beat].id).toBe('m3-post');
    expect(s.mails).toContain('kiste-anfrage');
    expect(s.overlay).toBeNull();
  });

  it('rank 3 mit final öffnet mission-3-end', () => {
    let s = M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3()))), 'c'));
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(s)));
    expect(s.rank).toBe(3);
    expect(s.overlay).toBe('mission-3-end');
    expect(beat3(s)).toBe('m3-flare');
    s = emit(s, 'overlay.closed:mission-3-end');
    expect(flag3(s, 'cam')).toBe(s);
  });
});
