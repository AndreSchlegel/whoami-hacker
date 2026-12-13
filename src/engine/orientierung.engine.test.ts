/** Orientierung und Hinweise (Change `add-orientierung-und-hinweise`): Lesestand, Spielstand v10, Migration. */
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from './reducer';
import { exportCode, importCode, migrate, restoreState, serialize } from './persistence';
import { messageCount, unreadConvs, unreadCount, unreadMailCount } from './selectors';
import { SAVE_V1 } from './fixtures/saveV1';
import { SAVE_V9 } from './fixtures/saveV9';
import { SAVE_V9_M3 } from './fixtures/saveV9M3';
import { encodeSave } from '../logic/saveCodec';
import { playAll } from '../test/story';
import { SAVE_VERSION, type GameState } from './types';
import { atNyx, missionStart } from '../test/states';

const T = 1_000;
const reducer = createReducer(BEATS);
const run = (s: GameState, ...a: Action[]) => a.reduce(reducer, s);
const withMessages = (n: number, conv: 'nyx' | 'ayla' | 'fake' = 'nyx'): GameState => ({
  ...initialState(DEFAULT_SETTINGS),
  messages: Array.from({ length: n }, (_, i) => ({ id: `x${i}`, conv, textId: 'nyx.hello' as const })),
});

describe('1.2 Selektoren für den Lesestand', () => {
  it('0, 1 und mehrere ungelesene Nachrichten', () => {
    expect(unreadCount(withMessages(0), 'nyx')).toBe(0);
    expect(unreadCount(withMessages(1), 'nyx')).toBe(1);
    expect(unreadCount(withMessages(3), 'nyx')).toBe(3);
    expect(unreadCount({ ...withMessages(3), readUpTo: { nyx: 2 } }, 'nyx')).toBe(1);
    expect(unreadConvs({ ...withMessages(3), readUpTo: { nyx: 3 } })).toEqual([]);
  });

  it('blockierte Unterhaltungen zählen nicht', () => {
    const s = { ...withMessages(2, 'fake'), blocked: ['fake' as const] };
    expect(unreadCount(s, 'fake')).toBe(0);
    expect(unreadConvs(s)).toEqual([]);
  });

  it('Mails: nur das eigene Postfach, gelesen ist, was angezeigt wurde', () => {
    const s = { ...initialState(DEFAULT_SETTINGS), mails: ['auftrag', 'ag-anfrage'] };
    expect(unreadMailCount(s)).toBe(2);
    expect(unreadMailCount({ ...s, readMails: ['auftrag'] })).toBe(1);
  });
});

describe('1.3 Reducer: Lesestand', () => {
  it('message verändert den Lesestand nicht; readConv nimmt nur das Maximum, begrenzt auf die Nachrichten', () => {
    const s = atNyx();
    const n = messageCount(s, 'nyx');
    expect(n).toBe(2);
    expect(unreadCount(s, 'nyx')).toBe(2);
    const one = run(s, { type: 'readConv', conv: 'nyx', n: 1, now: T } as Action);
    expect(unreadCount(one, 'nyx')).toBe(1);
    expect(run(one, { type: 'readConv', conv: 'nyx', n: 0 }).readUpTo.nyx).toBe(1);
    expect(run(one, { type: 'readConv', conv: 'nyx', n: 99 }).readUpTo.nyx).toBe(n);
    expect(run(one, { type: 'readConv', conv: 'nyx', n: Number.NaN }).readUpTo.nyx).toBe(1);
  });

  it('readMail: die Mail zählt nicht mehr; unbekannte Mails ändern nichts', () => {
    const s = missionStart();
    expect(unreadMailCount(s)).toBe(1);
    const read = run(s, { type: 'readMail', id: 'auftrag' });
    expect(unreadMailCount(read)).toBe(0);
    expect(run(read, { type: 'readMail', id: 'auftrag' })).toBe(read);
    expect(run(s, { type: 'readMail', id: '__proto__' })).toBe(s);
    expect(run(s, { type: 'readMail', id: 'kiste-frage' })).toBe(s);
  });
});

describe('1.4 Migration v9 → v10 (design.md D6)', () => {
  it('saveV9: Chat zeigt 1, Mail-Zählung nach D6, sonst unverändert', () => {
    const s = restoreState(structuredClone(SAVE_V9), T);
    expect(s.version).toBe(SAVE_VERSION);
    expect(unreadCount(s, 'nyx')).toBe(1);
    expect(unreadCount(s, 'ayla')).toBe(0);
    expect(unreadConvs(s)).toEqual(['nyx']);
    // auftrag: Aktion ausgeführt; ag-anfrage: zuletzt angekommen, ohne Aktion.
    expect(s.readMails).toEqual(['auftrag']);
    expect(unreadMailCount(s)).toBe(1);
    expect(BEATS[s.beat].id).toBe('m2-post');
    // Einzige Änderung an den Flags: Das Formular von Mission 1 gilt als gesehen (App „Bericht“ war schon geöffnet, D17).
    // v11 ergänzt danach den eingerichteten Passwort-Manager (Ende von Mission 1, remote-login).
    expect(s.flags).toEqual([...SAVE_V9.flags, 'report.opened:mika', 'pwmanager.setup']);
    expect(s.apps).not.toContain('bericht' as never);
    expect(s.messages).toEqual(SAVE_V9.messages);
    expect(s.name).toBe(SAVE_V9.name);
    expect('unread' in s).toBe(false);
  });

  it('saveV9M3: Mails mit Aktion gelten als gelesen, die letzte ohne Aktion nicht', () => {
    const s = restoreState(structuredClone(SAVE_V9_M3), T);
    expect(s.readMails).toEqual(expect.arrayContaining(['auftrag', 'ag-anfrage']));
    expect(s.readMails).not.toContain('kiste-anfrage');
    expect(unreadConvs(s)).toEqual([]);
  });

  it('Kette v1 → aktuell', () => {
    const m = migrate(structuredClone(SAVE_V1));
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.readUpTo).toBeDefined();
    expect(Array.isArray(m.readMails)).toBe(true);
    expect(() => restoreState(structuredClone(SAVE_V1), T)).not.toThrow();
  });

  it('normalize verwirft unbekannte Unterhaltungen und Mail-IDs und begrenzt Zahlen', () => {
    const s = atNyx();
    const raw = { ...serialize(s), readUpTo: { nyx: 99, mallory: 3, __proto__: 1 }, readMails: ['auftrag', 'gibtsnicht'] };
    const back = restoreState(raw, T);
    expect(back.readUpTo).toEqual({ nyx: 2 });
    expect(back.readMails).toEqual([]);
    expect(() => restoreState({ ...serialize(s), readUpTo: { nyx: 'viel' } }, T)).toThrow();
    expect(() => restoreState({ ...serialize(s), readUpTo: [] }, T)).toThrow();
  });

  it('Export/Import enthält den Lesestand (Spec save-system)', async () => {
    let s = missionStart();
    s = run(s, { type: 'readConv', conv: 'nyx', n: 3 });
    const back = await importCode(await exportCode(s), T);
    expect(back.readUpTo).toEqual(s.readUpTo);
    expect(back.readMails).toEqual(s.readMails);
    expect(unreadMailCount(back)).toBe(1);
  });
});

describe('10 Bericht in der Mail-App: Spielstand (design.md D17)', () => {
  const reducer = createReducer(BEATS);

  it('10.1 reportSent speichert genau die bekannten IDs, jeden Bericht einmal', () => {
    let s: GameState = initialState();
    // Kann 11: ohne freigegebenes Formular kein Eintrag.
    expect(reducer(s, { type: 'reportSent', id: 'ag', options: ['prozess'] })).toBe(s);
    s = { ...s, flags: ['report.def:ag'] };
    s = reducer(s, { type: 'reportSent', id: 'ag', options: ['prozess', 'ordner', 'prozess', 'gibtsnicht'] });
    expect(s.sentReports).toEqual([{ id: 'ag', options: ['prozess', 'ordner'] }]);
    expect(reducer(s, { type: 'reportSent', id: 'ag', options: ['logins'] })).toBe(s);
    expect(reducer(s, { type: 'reportSent', id: 'evil', options: [] })).toBe(s);
  });

  it('10.1 unbekannte Berichte und Optionen werden beim Laden verworfen; Export/Import enthält sie', async () => {
    const base = restoreState(structuredClone(SAVE_V9_M3), T);
    const raw = { ...serialize(base), sentReports: [{ id: 'ag', options: ['prozess', 'x'] }, { id: '__proto__', options: [] }, { id: 'ag', options: [] }] };
    const s = restoreState(raw, T);
    expect(s.sentReports).toEqual([{ id: 'ag', options: ['prozess'] }]);
    const back = await importCode(await exportCode(s));
    expect(back.sentReports).toEqual([{ id: 'ag', options: ['prozess'] }]);
  });

  it('10.2 saveV9M3 → Gesendet mit M1 und M2 (Vorbelegung), Antwort Demir im Posteingang und gelesen', () => {
    const s = restoreState(structuredClone(SAVE_V9_M3), T);
    expect(s.sentReports.map((r) => r.id)).toEqual(['mika', 'ag']);
    expect(s.sentReports[1].options).toEqual(expect.arrayContaining(['prozess', 'ordner', 'logins', 'passwoerter', 'entfernen', 'gratis']));
    expect(s.sentReports[1].options).not.toContain('musik');
    expect(s.mails).toContain('reply-ag');
    expect(s.readMails).toContain('reply-ag');
    expect(unreadMailCount(s)).toBe(1); // nur die neue Mission-3-Mail
  });

  it('10.2 Direkteinstieg-Stand → Gesendet leer, keine Antwort früherer Missionen', () => {
    const raw = structuredClone(SAVE_V9_M3) as Record<string, unknown>;
    raw.flags = [...(raw.flags as string[]), 'start.direct', 'start.direct:m3'];
    const s = restoreState(raw, T);
    expect(s.sentReports).toEqual([]);
    expect(s.mails).not.toContain('reply-ag');
  });

  it('10.7 saveV9 mit „bericht“ in newApps → Mail neu, Formular noch nicht gesehen; ohne → kein Neu', () => {
    const raw = structuredClone(SAVE_V9) as Record<string, unknown>;
    raw.newApps = ['bericht'];
    const s = restoreState(raw, T);
    expect(s.newApps).toEqual(['mail']);
    expect(s.flags).not.toContain('report.opened:mika');
    expect(s.apps).not.toContain('bericht' as never);
    const plain = restoreState(structuredClone(SAVE_V9), T);
    expect(plain.newApps).toEqual([]);
  });

  it('10.7 Export-Code mit „bericht“ lädt ohne Fehler', async () => {
    const raw = { ...serialize(restoreState(structuredClone(SAVE_V9_M3), T)), apps: ['mail', 'bericht'], newApps: ['bericht'] };
    const s = restoreState(raw, T);
    expect(s.apps).toEqual(['mail']);
    expect(s.newApps).toEqual([]);
  });

  it('10.6 Direkteinstieg jeder Mission: Gesendet leer, keine Antwort-Mail früherer Missionen', () => {
    for (const m of MISSIONS) {
      const s = reducer(initialState(), { type: 'startMission', mission: m.id, settings: DEFAULT_SETTINGS, name: 'Nova', now: T });
      expect(s.sentReports, m.id).toEqual([]);
      expect(s.mails.filter((id) => id.startsWith('reply-')), m.id).toEqual([]);
    }
  });
});

describe('11.2 cluesSeen (design.md D18)', () => {
  const reducer = createReducer(BEATS);
  const withClues = (ids: string[], seen = 0): GameState => ({ ...initialState(), clues: ids, cluesSeen: seen });

  it('seeClues setzt nur das Maximum und höchstens alle Karten', () => {
    let s = withClues(['kruemel', 'einzug', 'pizza']);
    s = reducer(s, { type: 'seeClues', n: 2 });
    expect(s.cluesSeen).toBe(2);
    expect(reducer(s, { type: 'seeClues', n: 1 })).toBe(s);
    expect(reducer(s, { type: 'seeClues', n: 99 }).cluesSeen).toBe(3);
  });

  it('Migration: v9 mit fünf Karten → nichts neu', () => {
    const raw = structuredClone(SAVE_V9) as Record<string, unknown>;
    raw.clues = ['kruemel', 'einzug', 'verein', 'schule', 'pizza'];
    const s = restoreState(raw, T);
    expect(s.cluesSeen).toBe(5);
  });

  it('Neuladen: neue Karte bleibt neu; manipulierte Zahl wird gekappt', () => {
    const s = restoreState(structuredClone(SAVE_V9), T);
    const next = reducer(s, { type: 'collectClue', id: 'einzug', now: T });
    expect(next.clues).toEqual(['kruemel', 'einzug']);
    const back = restoreState(serialize(next), T);
    expect(back.cluesSeen).toBe(1);
    expect(restoreState({ ...serialize(next), cluesSeen: 50 }, T).cluesSeen).toBe(2);
  });
});

describe('Review S6: Migration mitten im Bericht-Beat und echter v9-Export-Code', () => {
  /** Macht aus einem v10-Stand den v9-Stand, den das alte Spiel an dieser Stelle gespeichert hätte. */
  function toV9(s: GameState, extra: { newApps?: string[] } = {}): Record<string, unknown> {
    const { readUpTo: _r, readMails: _m, sentReports: _s, cluesSeen: _c, ...rest } = serialize(s) as unknown as Record<string, unknown> & GameState;
    void _r, void _m, void _s, void _c;
    const { avatar: _a, color: _co, ...settings } = s.settings;
    void _a, void _co;
    return {
      ...rest,
      version: 9,
      settings,
      unread: [],
      apps: [...s.apps, 'bericht'],
      newApps: extra.newApps ?? [],
      mails: s.mails.filter((m) => !m.startsWith('reply-')),
    };
  }
  const all = playAll();
  const atBeat = (id: string) => all.find((x) => BEATS[x.beat]?.id === id)!;

  it('m2-bericht, Formular noch nie geöffnet → Mail „Neu“, Formular aktiv und ungesehen, nichts gesendet', () => {
    const v10 = atBeat('m2-bericht');
    expect(v10.flags).toContain('report.def:ag');
    expect(v10.flags).not.toContain('report.opened:ag');
    const s = restoreState(toV9(v10), T);
    expect(BEATS[s.beat].id).toBe('m2-bericht');
    expect(s.apps).not.toContain('bericht' as never);
    expect(s.newApps).toContain('mail');
    expect(s.flags).not.toContain('report.opened:ag');
    expect(s.sentReports.map((r) => r.id)).toEqual(['mika']);
  });

  it('Bericht ag gesendet, Check offen → Gesendet und gelesene Antwort; check.closed:ag beendet den Beat', () => {
    const i = all.findIndex((x) => x.flags.includes('report.sent:ag'));
    const v10 = all[i];
    expect(v10.flags).not.toContain('check.closed:ag');
    const s = restoreState(toV9({ ...v10, flags: [...v10.flags, 'report.opened:ag'] }), T);
    expect(s.sentReports.map((r) => r.id)).toContain('ag');
    expect(s.mails).toContain('reply-ag');
    expect(s.readMails).toContain('reply-ag');
    expect(s.newApps).not.toContain('mail');
    const after = createReducer(BEATS)(s, { type: 'emit', event: 'check.closed:ag', now: T });
    expect(after.beat > s.beat || after.overlay !== s.overlay).toBe(true);
    expect(after.flags).toContain('check.closed:ag');
  });

  it('echter v9-Export-Code (Format 1) → importCode liefert v10 mit Lesestand, Gesendet und Standard-Avatar', async () => {
    const code = encodeSave(structuredClone(SAVE_V9_M3));
    const s = await importCode(code);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.sentReports.map((r) => r.id)).toEqual(['mika', 'ag']);
    expect(s.readMails).toContain('reply-ag');
    expect(s.settings.avatar).toBe('initial');
    expect(s.apps).not.toContain('bericht' as never);
  });
});
