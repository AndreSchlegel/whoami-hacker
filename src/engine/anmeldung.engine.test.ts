import { beforeEach, describe, expect, it } from 'vitest';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from './reducer';
import { exportCode, importCode, loadLocal, migrate, restoreState, saveLocal, serialize } from './persistence';
import { decodeCode, encodeCode } from '../logic/saveCodec';
import { BEATS } from '../content/de/story';
import { ACCESS, accessById } from '../content/de/zugaenge';
import { HOSTS } from '../content/de/agpc';
import { renderTermLine } from '../logic/terminal';
import {
  SAVE_V10_M1_BERICHT,
  SAVE_V10_M1_ENDE,
  SAVE_V10_M1_WERKSTATT,
  SAVE_V10_M2_ENDE,
  SAVE_V10_M2_MITTE,
  SAVE_V10_M2_POST,
  SAVE_V10_M3_ENDE,
  SAVE_V10_M3_MITTE,
  SAVE_V10_M3_POST,
  SAVE_V10_M4_DIREKT,
  SAVE_V10_M4_ENDE,
  SAVE_V10_M4_MITTE,
  SAVE_V10_M4_POST,
} from './fixtures/saveV10';
import { SAVE_V1 } from './fixtures/saveV1';
import { SAVE_VERSION, type Beat, type GameState } from './types';
import { directM2, M2_STEPS, playM2, term as term2 } from '../test/m2';
import { directM3, M3_STEPS, playM3 } from '../test/m3';
import { directM4, M4_STEPS, playM4 } from '../test/m4';
import { loginWith, logout } from '../test/login';

const T = 1_000;
const reducer = createReducer(BEATS);
const run = (s: GameState, raw: string) => reducer(s, { type: 'terminalRun', raw, now: T });
const act = (s: GameState, a: Action) => reducer(s, a);
const beatId = (s: GameState) => BEATS[s.beat]?.id;

describe('2.1 Zugänge im Inhalt', () => {
  it('jeder Zugang nennt ein bekanntes Gerät, dessen Konto, wer teilt, wofür und wer beendet', () => {
    for (const [id, a] of Object.entries(ACCESS)) {
      expect(Object.hasOwn(HOSTS, a.host), id).toBe(true);
      expect(a.account).toBe(HOSTS[a.host].account);
      for (const v of [a.sharedBy, a.purpose, a.endedBy]) expect(v.trim(), id).not.toBe('');
      // Ein Zugang trägt nie ein Passwort.
      expect(Object.keys(a).sort()).toEqual(['account', 'endedBy', 'host', 'purpose', 'sharedBy']);
    }
    expect(accessById('__proto__')).toBeUndefined();
    expect(accessById('constructor')).toBeUndefined();
  });
});

describe('2.3 shareAccess, revokeAccess, Anmelden', () => {
  const story: Beat[] = [
    { id: 'a', enter: [{ type: 'shareAccess', id: 'm2-ag-pc' }, { type: 'shareAccess', id: 'm2-ag-pc' }, { type: 'puzzle', id: 'login-ag' }], until: ['go'] },
    { id: 'b', enter: [{ type: 'revokeAccess', id: 'm2-ag-pc' }, { type: 'shareAccess', id: 'gibtsnicht' }], until: ['nie'] },
  ];
  const r = createReducer(story);
  const start = () => ({ ...r(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T }), commands: ['help', 'verbinde', 'trennen', 'pwd'] });
  const go = (s: GameState, raw: string) => r(s, { type: 'terminalRun', raw, now: T });

  it('shareAccess ist idempotent; ein zweiter aktiver Zugang für dasselbe Gerät wird abgelehnt', () => {
    const s = start();
    expect(s.access).toEqual([{ id: 'm2-ag-pc', active: true }]);
    const second = r({ ...s, beat: 0 }, { type: 'emit', event: 'x', now: T });
    expect(second.access).toHaveLength(1);
  });

  it('verbinde wartet; Einfügen meldet an, setzt login.learned und meldet login.ok', () => {
    let s = go(start(), 'verbinde ag-pc');
    expect(s.login).toBe('ag-pc');
    expect(s.remote).toBeNull();
    expect(s.tip).toBe('tip.login.manager');
    s = r(s, { type: 'loginInsert', access: 'm2-ag-pc', now: T });
    expect(s.login).toBeNull();
    expect(s.remote).toEqual({ host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] });
    expect(s.flags).toEqual(expect.arrayContaining(['login.learned', 'login.ok:ag-pc']));
    expect(s.tip).toBeNull();
    expect(s.terminal.lines.map(renderTermLine)).toEqual(
      expect.arrayContaining(['Zugang: •••••••• (aus dem Passwort-Manager)', 'Angemeldet auf ag-pc, dem Laptop der Schülerzeitungs-AG.']),
    );
  });

  it('Einfügen ohne Warten, für ein anderes Gerät oder mit unbekanntem Zugang ändert nichts', () => {
    const s = start();
    expect(r(s, { type: 'loginInsert', access: 'm2-ag-pc', now: T })).toBe(s);
    const waiting = go(s, 'verbinde ag-pc');
    for (const id of ['m3-kiste-netz', '__proto__', 'gibtsnicht']) expect(r(waiting, { type: 'loginInsert', access: id, now: T })).toBe(waiting);
  });

  it('Tippen in der Zeile „Zugang:“ speichert nichts außer der Antwort; kein Fehlversuch', () => {
    const waiting = go(start(), 'verbinde ag-pc');
    const s = r(waiting, { type: 'loginTyped' });
    expect(s.terminal.lines.at(-1)).toEqual({ kind: 'err', key: 'login.typed' });
    expect(s.terminal.history).toEqual(waiting.terminal.history);
    expect(s.puzzle?.fails).toBe(0);
    expect(s.login).toBe('ag-pc');
  });

  it('Abbrechen beendet das Warten; ein anderer Befehl auch', () => {
    const waiting = go(start(), 'verbinde ag-pc');
    const aborted = r(waiting, { type: 'loginAbort' });
    expect(aborted.login).toBeNull();
    expect(renderTermLine(aborted.terminal.lines.at(-1)!)).toBe('Anmeldung abgebrochen.');
    expect(go(waiting, 'help').login).toBeNull();
  });

  it('trennen schreibt den Stand nach devices und meldet logout', () => {
    let s = loginWith(r, start(), 'm2-ag-pc');
    s = go(s, 'trennen');
    expect(s.remote).toBeNull();
    expect(s.devices).toEqual([{ host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] }]);
    expect(s.flags).toContain('logout:ag-pc');
    expect(renderTermLine(s.terminal.lines.at(-1)!)).toBe('Abgemeldet von ag-pc, zurück auf deinem Laptop.');
    expect(renderTermLine(go(s, 'trennen').terminal.lines.at(-1)!)).toBe('Du bist schon auf deinem Laptop.');
  });

  it('revokeAccess meldet eine laufende Sitzung ab; danach erklärt verbinde das Ende der Freigabe', () => {
    let s = loginWith(r, start(), 'm2-ag-pc');
    s = r(s, { type: 'emit', event: 'go', now: T });
    expect(s.remote).toBeNull();
    expect(s.access).toEqual([{ id: 'm2-ag-pc', active: false }]);
    s = go(s, 'verbinde ag-pc');
    expect(s.login).toBeNull();
    expect(renderTermLine(s.terminal.lines.at(-1)!)).toBe('Freigabe für ag-pc beendet von Frau Demir. Ohne neuen Auftrag meldest du dich dort nicht an.');
  });
});

describe('2.6/2.7 Spielstand v11: Validierung und Migration', () => {
  const m2 = () => M2_STEPS.findFile(M2_STEPS.accept(directM2()));
  const tamper = (s: GameState, patch: Record<string, unknown>) => ({ ...serialize(s), ...patch });

  it('login wird nie gespeichert und beim Laden auf null gesetzt', () => {
    const waiting = run(M2_STEPS.acceptOnly(directM2()), 'verbinde ag-pc');
    expect(waiting.login).toBe('ag-pc');
    const raw = serialize(waiting) as Record<string, unknown>;
    expect('login' in raw).toBe(false);
    expect(restoreState(raw, T).login).toBeNull();
    expect(restoreState({ ...raw, login: 'ag-pc' }, T).login).toBeNull();
  });

  it.each([
    ['unbekannter Zugang', { access: [{ id: 'gibtsnicht', active: true }] }],
    ['__proto__', { access: [{ id: '__proto__', active: true }] }],
    ['doppelt', { access: [{ id: 'm2-ag-pc', active: true }, { id: 'm2-ag-pc', active: false }] }],
    ['zwei aktive für ein Gerät', { access: [{ id: 'm3-kiste-netz', active: true }, { id: 'm4-kiste-ag', active: true }] }],
    ['Passwortfeld', { access: [{ id: 'm2-ag-pc', active: true, password: 'geheim123' }] }],
    ['Sitzung ohne aktiven Zugang', { access: [{ id: 'm2-ag-pc', active: false }] }],
    ['unbekanntes Gerät in devices', { devices: [{ host: '__proto__', cwd: '/', killed: [], granted: [] }] }],
    ['doppeltes Gerät in devices', { devices: [{ host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] }, { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] }] }],
  ])('manipuliert (%s) wird abgelehnt', async (_n, patch) => {
    const raw = tamper(m2(), patch);
    await expect(importCode(await encodeCode(raw as Record<string, unknown>), T)).rejects.toThrow();
  });

  it('Netz nur mit einem Netz-Gerät in Sitzung oder Gerätestand', async () => {
    const s = run(M3_STEPS.accept(directM3()), 'ipconfig');
    const out = logout(reducer, s);
    expect(restoreState(serialize(out), T).net).toEqual(out.net);
    const none = tamper(out, { devices: [] });
    await expect(importCode(await encodeCode(none as Record<string, unknown>), T)).rejects.toThrow();
  });

  const load = (raw: unknown) => restoreState(structuredClone(raw) as Record<string, unknown>, T, BEATS);
  const ids = (s: GameState) => s.access.map((a) => `${a.id}:${a.active ? 'aktiv' : 'beendet'}`);

  it.each([
    ['m8-workshop', SAVE_V10_M1_WERKSTATT, [], null],
    ['m10-report', SAVE_V10_M1_BERICHT, [], null],
    ['m13-spark', SAVE_V10_M1_ENDE, [], null],
    ['m2-post (vor dem Auftrag)', SAVE_V10_M2_POST, [], null],
    ['mitten in Mission 2 (Direkteinstieg)', SAVE_V10_M2_MITTE, ['m2-ag-pc:aktiv'], 'ag-pc'],
    ['m2-glow (Rang-Beat)', SAVE_V10_M2_ENDE, ['m2-ag-pc:beendet'], null],
    ['m3-post', SAVE_V10_M3_POST, ['m2-ag-pc:beendet'], null],
    ['mitten in Mission 3 (Direkteinstieg)', SAVE_V10_M3_MITTE, ['m3-kiste-netz:aktiv'], 'kiste-pc'],
    ['m3-flare (Rang-Beat)', SAVE_V10_M3_ENDE, ['m2-ag-pc:beendet', 'm3-kiste-netz:beendet'], null],
    ['m4-post', SAVE_V10_M4_POST, ['m2-ag-pc:beendet', 'm3-kiste-netz:beendet'], null],
    ['mitten in Mission 4', SAVE_V10_M4_MITTE, ['m2-ag-pc:beendet', 'm3-kiste-netz:beendet', 'm4-kiste-ag:aktiv'], 'kiste-pc'],
    ['mitten in Mission 4 (Direkteinstieg)', SAVE_V10_M4_DIREKT, ['m4-kiste-ag:aktiv'], 'kiste-pc'],
    ['m4-neon (Rang-Beat)', SAVE_V10_M4_ENDE, ['m2-ag-pc:beendet', 'm3-kiste-netz:beendet', 'm4-kiste-ag:beendet'], null],
  ] as const)('%s: Zugänge und Sitzung nach der Beat-ID', (_n, raw, access, session) => {
    const s = load(raw);
    expect(s.version).toBe(SAVE_VERSION);
    expect(beatId(s)).toBe(raw.beatId);
    expect(ids(s)).toEqual(access);
    expect(s.remote?.host ?? null).toBe(session);
    expect(s.login).toBeNull();
    // Wer schon angemeldet war (v10 kannte nur die Verbindung), hat das Anmelden gelernt.
    expect(s.flags.includes('login.learned')).toBe(access.length > 0);
    // Der Stand des zuletzt verbundenen Geräts bleibt im Gerätestand.
    if (raw.remote) expect(s.devices.map((d) => d.host)).toEqual([raw.remote.host]);
    else expect(s.devices).toEqual([]);
    // net und crypto bleiben unverändert.
    expect(s.net).toEqual(raw.net);
  });

  it('Mission 1: ab m10-report eingerichteter Passwort-Manager ohne „Neu“, davor nichts', () => {
    for (const raw of [SAVE_V10_M1_BERICHT, SAVE_V10_M1_ENDE, SAVE_V10_M2_POST, SAVE_V10_M4_ENDE]) {
      const s = load(raw);
      expect(s.apps, raw.beatId).toContain('pwmanager');
      expect(s.newApps).not.toContain('pwmanager');
      expect(s.handbook).toContain('passwort-manager');
      expect(s.newHandbook).not.toContain('passwort-manager');
      expect(s.flags).toContain('pwmanager.setup');
    }
    const ws = load(SAVE_V10_M1_WERKSTATT);
    expect(ws.apps).not.toContain('pwmanager');
    expect(ws.handbook).not.toContain('passwort-manager');
    expect(ws.flags).not.toContain('pwmanager.setup');
    // Weiter aus der Werkstatt: Der neue Schritt kommt danach, mit „Neu“.
    const next = reducer(reducer(ws, { type: 'emit', event: 'workshop.passphrase', now: T }), { type: 'emit', event: 'x', now: T });
    expect(beatId(next)).toBe('m9-pwmanager');
    expect(next.newApps).toContain('pwmanager');
  });

  it('Mitten in Mission 2 geht es nach dem Laden ohne neue Anmeldung weiter', () => {
    const s = term2(load(SAVE_V10_M2_MITTE), 'ls -a');
    expect(s.terminal.lines.some((l) => l.key === 'login.needed')).toBe(false);
  });

  it('Mission 3 am Ende: weiter in Mission 4 mit neuem Zugang, das reparierte Netz bleibt, kiste.example erreichbar', () => {
    const s = load(SAVE_V10_M3_ENDE);
    expect(s.overlay).toBe('mission-3-end');
    let m4 = reducer(s, { type: 'closeOverlay', now: T });
    expect(beatId(m4)).toBe('m4-post');
    expect(m4.remote).toBeNull();
    m4 = M4_STEPS.accept(m4);
    expect(m4.remote?.host).toBe('kiste-pc');
    expect(m4.net?.dns).toBe('isp-dns');
  });

  it('alter v10-Export-Code lädt über importCode wie restoreState', async () => {
    const code = await encodeCode(structuredClone(SAVE_V10_M3_MITTE));
    const s = await importCode(code, T);
    expect(s.version).toBe(SAVE_VERSION);
    expect(ids(s)).toEqual(['m3-kiste-netz:aktiv']);
    expect(s.remote?.host).toBe('kiste-pc');
  });

  it('Kette v1 → v11 ohne Fehler', () => {
    expect(migrate(structuredClone(SAVE_V1)).version).toBe(SAVE_VERSION);
    expect(() => restoreState(structuredClone(SAVE_V1), T)).not.toThrow();
  });
});

describe('2.8 Kein Passwort wird gespeichert', () => {
  beforeEach(() => localStorage.clear());

  const SECRET = 'geheim123';
  const expectNowhere = async (s: GameState) => {
    expect(JSON.stringify(s)).not.toContain(SECRET);
    saveLocal(s);
    expect(Object.values({ ...localStorage }).join('\n')).not.toContain(SECRET);
    const decoded = JSON.stringify(await decodeCode(await exportCode(s)));
    expect(decoded).not.toContain(SECRET);
    expect(decoded).not.toMatch(/passwor(t|d)"\s*:/i);
    expect(s.terminal.lines.map(renderTermLine).join('\n')).not.toContain(SECRET);
  };

  it.each([
    `verbinde ag-pc ${SECRET}`,
    `VERBINDE ag-pc  ${SECRET} | grep x`,
    `ssh ag@ag-pc ${SECRET}`,
    `telnet ag-pc ${SECRET}`,
    `login ag ${SECRET}`,
    `su ${SECRET}`,
    `trennen ${SECRET}`,
    `exit ${SECRET}`,
  ])('„%s“: Zugang nie in Verlauf, Zeilen, Spielstand, localStorage oder Export; kein Fehlversuch', async (cmd) => {
    const s = run(M2_STEPS.acceptOnly(directM2()), cmd);
    expect(s.terminal.history.at(-1)).toMatch(/•••$/);
    expect(s.puzzle?.totalFails ?? 0).toBe(0);
    await expectNowhere(s);
  });

  it('verbinde mit Zugang dahinter: freundliche Erklärung statt „unbekannt“, keine Anmeldung', () => {
    const s = run(M2_STEPS.acceptOnly(directM2()), `verbinde ag-pc ${SECRET}`);
    expect(s.login).toBeNull();
    expect(renderTermLine(s.terminal.lines.at(-1)!)).toBe(
      'Zugänge tippst du nicht ein. Gib nur das Gerät an (verbinde ag-pc) und füge den Zugang aus dem Passwort-Manager ein.',
    );
    const ssh = run(M2_STEPS.acceptOnly(directM2()), `ssh ag@ag-pc ${SECRET}`);
    expect(renderTermLine(ssh.terminal.lines.at(-1)!)).toBe('Zugänge tippst du nicht ein. Füge ihn aus dem Passwort-Manager ein.');
  });

  it('nach dem Wartezustand angemeldet: nur Kennung und active gespeichert', async () => {
    let s = run(M2_STEPS.acceptOnly(directM2()), 'verbinde ag-pc');
    s = act(s, { type: 'loginTyped' });
    s = act(s, { type: 'loginInsert', access: 'm2-ag-pc', now: T });
    await expectNowhere(s);
    expect(loadLocal(localStorage, T)!.access).toEqual([{ id: 'm2-ag-pc', active: true }]);
  });
});

describe('Bonus: Nach der Mission endet die Verbindung', () => {
  it.each([
    ['Mission 2', () => playM2(directM2())],
    ['Mission 3', () => playM3(directM3())],
    ['Mission 4', () => playM4(directM4())],
  ])('%s: am Ende keine Sitzung, alle Zugänge beendet, nächster Start auf dem eigenen Notebook', (_n, play) => {
    const states = play();
    const end = states.at(-1)!;
    expect(end.remote).toBeNull();
    expect(end.access.every((a) => !a.active)).toBe(true);
    const next = reducer(end, { type: 'closeOverlay', now: T });
    expect(next.remote).toBeNull();
    expect(next.login).toBeNull();
  });

  it('Sicherheitsnetz: Wer nicht abmeldet, wird beim Freigabe-Ende abgemeldet', () => {
    // Abmelde-Beat über das Flag überspringen, ohne `trennen` (z. B. manipulierte Reihenfolge).
    let s = M2_STEPS.check(M2_STEPS.report(M2_STEPS.challenge(M2_STEPS.process(M2_STEPS.grenze(M2_STEPS.hidden(M2_STEPS.findFile(M2_STEPS.accept(directM2()))), 'c')))));
    expect(beatId(s)).toBe('m2-abmelden');
    expect(s.remote?.host).toBe('ag-pc');
    s = reducer(s, { type: 'emit', event: 'logout:ag-pc', now: T });
    expect(beatId(s)).toBe('m2-glow');
    expect(s.remote).toBeNull();
    expect(s.access).toEqual([{ id: 'm2-ag-pc', active: false }]);
  });
});
