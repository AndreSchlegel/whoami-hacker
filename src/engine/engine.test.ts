import { LIMITS } from './limits';
import { loginWith } from '../test/login';
import { unreadConvs, unreadCount } from './selectors';
import { createReducer, initialState, DEFAULT_SETTINGS, type Action } from './reducer';
import type { Beat, ChoiceId, GameState, MissionDef, MissionId } from './types';
import { beatsOf } from '../test/story';
import { BEATS } from '../content/de/story';

const T = 1_000;

/** Kleine Test-Story, unabhängig vom echten Inhalt. */
const TEST_BEATS = [
  {
    id: 'a',
    enter: [
      { type: 'unlockApp', app: 'mail' },
      { type: 'message', conv: 'nyx', textId: 'x', choices: ['ok', 'nein'] },
      { type: 'puzzle', id: 'p' },
    ],
    on: { 'choice:nein': [{ type: 'fail' }, { type: 'message', conv: 'nyx', textId: 'retry' }] },
    until: ['choice:ok', 'clue.collected'],
  },
  {
    id: 'b',
    enter: [
      { type: 'unlockCommand', cmd: 'whoami' },
      { type: 'unlockHandbook', id: 'kodex' },
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'addMail', id: 'm' },
      { type: 'tip', textId: 't' },
      { type: 'rank', rank: 0 },
    ],
    until: ['overlay.closed:rank-0'],
  },
  { id: 'c', enter: [{ type: 'scene', scene: 'desktop' }], until: [] },
] as unknown as Beat[];

const reduce = createReducer(TEST_BEATS);
const run = (s: GameState, ...actions: Action[]) => actions.reduce(reduce, s);
const start = () => reduce(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T });

describe('Story-Engine', () => {
  it('betritt beim neuen Spiel den ersten Beat und wendet seine Effekte an', () => {
    const s = start();
    expect(s.beat).toBe(0);
    expect(s.apps).toEqual(['mail']);
    expect(s.newApps).toEqual(['mail']);
    expect(s.messages).toHaveLength(1);
    expect(unreadConvs(s)).toEqual(['nyx']);
    expect(unreadCount(s, 'nyx')).toBe(1);
    expect(s.puzzle?.id).toBe('p');
  });

  it('schaltet erst weiter, wenn alle Bedingungen erfüllt sind – egal in welcher Reihenfolge', () => {
    let s = start();
    s = run(s, { type: 'collectClue', id: 'k', now: T });
    expect(s.beat).toBe(0);
    s = run(s, { type: 'choose', messageId: s.messages[0].id, choiceId: 'ok' as ChoiceId, now: T });
    expect(s.beat).toBe(1);
    expect(s.puzzle).toBeNull();
  });

  it('reagiert mit `on`-Effekten auf Ereignisse und zählt Fehlversuche', () => {
    let s = start();
    s = run(s, { type: 'choose', messageId: s.messages[0].id, choiceId: 'nein' as ChoiceId, now: T });
    expect(s.messages.map((m) => m.textId)).toEqual(['x', 'retry']);
    expect(s.puzzle?.fails).toBe(1);
    expect(s.beat).toBe(0);
  });

  it('lässt jede Antwort nur einmal zu', () => {
    let s = start();
    const id = s.messages[0].id;
    s = run(s, { type: 'choose', messageId: id, choiceId: 'nein' as ChoiceId, now: T });
    s = run(s, { type: 'choose', messageId: id, choiceId: 'ok' as ChoiceId, now: T });
    expect(s.chosen[id]).toBe('nein');
  });

  it('wendet alle Effekttypen an', () => {
    let s = start();
    s = run(
      s,
      { type: 'collectClue', id: 'k', now: T },
      { type: 'choose', messageId: s.messages[0].id, choiceId: 'ok' as ChoiceId, now: T },
    );
    expect(s.commands).toEqual(['whoami']);
    expect(s.handbook).toEqual(['kodex']);
    expect(s.newHandbook).toEqual(['kodex']);
    expect(s.pages).toEqual(['neon-team']);
    expect(s.mails).toEqual(['m']);
    expect(s.tip).toBe('t');
    expect(s.rank).toBe(0);
    expect(s.overlay).toBe('rank-0');
    s = run(s, { type: 'closeOverlay', now: T });
    expect(s.beat).toBe(2);
    expect(s.scene).toBe('desktop');
  });

  it('erkennt doppelte Hinweise und wiederholte Passwörter', () => {
    let s = start();
    s = run(s, { type: 'collectClue', id: 'k', now: T }, { type: 'collectClue', id: 'k', now: T });
    expect(s.clues).toEqual(['k']);
    expect(s.toast).toBe('toast.clue.duplicate');
    s = run(s, { type: 'attemptPassword', candidate: 'Pizza', now: T }, { type: 'attemptPassword', candidate: 'Pizza', now: T });
    expect(s.attempts.map((a) => a.result)).toEqual(['fail', 'repeat']);
    expect(s.puzzle?.fails).toBe(1);
  });

  it('hält Platz für den Stilwechsel-Merker, auch wenn die Flags voll sind', () => {
    let s = start();
    const fill = Array.from({ length: LIMITS.items }, (_, i) => `x${i}`);
    s = run({ ...s, flags: fill }, { type: 'emit', event: 'neu', now: T });
    // Gewöhnliche Ereignisse füllen die Liste nie ganz auf …
    expect(s.flags.length).toBeLessThanOrEqual(LIMITS.items);
    s = run({ ...s, flags: fill.slice(0, LIMITS.items - 3) }, { type: 'emit', event: 'neu', now: T });
    expect(s.flags).not.toContain('neu');
    // … sodass der Merker immer hineinpasst.
    s = run(s, { type: 'styleSuggested' });
    expect(s.flags).toContain('style.suggested:admin');
    expect(s.flags.length).toBeLessThanOrEqual(LIMITS.items);
  });

  it('setzt Hinweisstufen und Angebote', () => {
    let s = start();
    s = run(s, { type: 'hintRequest', now: T }, { type: 'hintOffered' }, { type: 'styleSuggested' });
    expect(s.puzzle).toMatchObject({ level: 1, offeredAtLevel: 1, styleSuggested: true });
    // Einmalig über den ganzen Spielstand: das Angebot merkt sich der Stand, nicht nur das Rätsel.
    expect(s.flags).toContain('style.suggested:admin');
  });

  it('wechselt den Spielstil ohne Fortschrittsverlust', () => {
    let s = start();
    s = run(s, { type: 'collectClue', id: 'k', now: T });
    const before = { ...s };
    s = run(s, { type: 'setSettings', settings: { style: 'user' }, now: 1 });
    expect(s.settings.style).toBe('user');
    expect(s.clues).toEqual(before.clues);
    expect(s.beat).toBe(before.beat);
    expect(s.puzzle).toEqual(before.puzzle);
  });

  it('verwaltet App-, Handbuch-, Chat- und Blockier-Status', () => {
    let s = start();
    s = run(s, { type: 'openedApp', app: 'mail' }, { type: 'readConv', conv: 'nyx', n: 1 }, { type: 'block', conv: 'fake' });
    expect(s.newApps).toEqual([]);
    expect(unreadConvs(s)).toEqual([]);
    expect(s.blocked).toEqual(['fake']);
  });

  it('übernimmt Rahmen und Hintergrund, ohne Fortschritt zu ändern', () => {
    let s = run(start(), { type: 'collectClue', id: 'k', now: T });
    const before = s;
    s = run(s, { type: 'setSettings', settings: { frame: false }, now: 1 }, { type: 'setSettings', settings: { background: 'netz' }, now: 1 });
    expect(s.settings).toEqual({ ...before.settings, frame: false, background: 'netz' });
    expect({ ...s, settings: before.settings }).toEqual(before);
  });

  it('Standard: Rahmen an, Hintergrund „Raster“', () => {
    expect(DEFAULT_SETTINGS.frame).toBe(true);
    expect(DEFAULT_SETTINGS.background).toBe('raster');
    expect(start().settings).toMatchObject({ frame: true, background: 'raster' });
  });

  it('setzt beim Zurücksetzen alles außer den Einstellungen zurück', () => {
    let s = run(start(), { type: 'setSettings', settings: { fontSize: 'gross' }, now: 1 });
    s = run(s, { type: 'reset' });
    expect(s.beat).toBe(-1);
    expect(s.settings.fontSize).toBe('gross');
  });
});

describe('Echte Story', () => {
  const real = createReducer(BEATS);
  const go = (s: GameState, ...a: Action[]) => a.reduce(real, s);
  const choose = (s: GameState, choiceId: string) => {
    const msg = [...s.messages].reverse().find((m) => m.choices?.includes(choiceId as ChoiceId) && !s.chosen[m.id]);
    if (!msg) throw new Error(`Keine offene Antwort ${choiceId}`);
    return real(s, { type: 'choose', messageId: msg.id, choiceId: choiceId as ChoiceId, now: T });
  };
  const emit = (event: string): Action => ({ type: 'emit', event, now: T });

  it('lässt sich von Anfang bis Ende durchspielen', () => {
    let s = real(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T });
    s = go(s, emit('browser.visit:neon-home'), emit('puzzle.solved:hidden-word'));
    expect(s.overlay).toBe('name');
    s = go(s, { type: 'setName', name: 'Nova-Fuchs', now: T });
    expect(s.overlay).toBeNull();
    // Fake zuerst antworten wollen, dann blockieren; Nyx erst falsch, dann richtig verifizieren
    s = choose(s, 'fake-reply');
    s = choose(s, 'fake-block');
    expect(s.blocked).toContain('fake');
    s = choose(s, 'verify-mismatch');
    s = choose(s, 'verify-match');
    expect(s.overlay).toBe('reallife');
    s = go(s, { type: 'closeOverlay', now: T });
    s = choose(s, 'kodex-accept');
    expect(s.rank).toBe(0);
    s = go(s, { type: 'closeOverlay', now: T });
    expect(s.scene).toBe('desktop');
    expect(s.apps).toEqual(expect.arrayContaining(['mail', 'handbook']));
    s = go(s, emit('mail.action:auftrag'), { type: 'collectClue', id: 'kruemel', now: T });
    expect(s.apps).toContain('pinnwand');
    s = go(s, { type: 'attemptPassword', candidate: 'Krümel2024', now: T }, { type: 'attemptPassword', candidate: 'Krümel2014', now: T });
    expect(s.overlay).toBe('hack');
    expect(s.handbook).toEqual(expect.arrayContaining(['passwoerter', 'osint']));
    s = go(s, { type: 'closeOverlay', now: T });
    expect(s.overlay).toBe('reallife-hack');
    s = go(s, { type: 'closeOverlay', now: T }, emit('workshop.sorted'), emit('workshop.passphrase'));
    // Passwort-Manager einrichten (Entscheidung A2): eigener Schritt nach der Werkstatt.
    expect(s.beat).toBe(BEATS.findIndex((b) => b.id === 'm9-pwmanager'));
    expect(s.apps).toContain('pwmanager');
    s = go(s, emit('pwmanager.setup'));
    expect(s.beat).toBe(BEATS.findIndex((b) => b.id === 'm10-report'));
    // E5: die Wahl „Friedrich direkt anschreiben“ ist kein Fehlversuch, sondern bleibt als Flag gespeichert.
    const failsBefore = s.puzzle!.totalFails;
    s = go(s, emit('report.group'));
    expect(s.puzzle!.totalFails).toBe(failsBefore);
    expect(s.flags).toContain('report.group');
    expect(s.messages.at(-1)?.textId).toBe('nyx.bericht.group');
    s = go(s, emit('report.sent'));
    expect(s.overlay).toBe('check');
    s = go(s, { type: 'closeOverlay', now: T });
    expect(s.commands).toEqual(['help', 'whoami', 'clear']);
    s = go(s, emit('terminal:whoami'));
    expect(s.rank).toBe(1);
    expect(s.overlay).toBe('rank-1');
    s = go(s, { type: 'closeOverlay', now: T });
    // Ein einziges Abschluss-Overlay: danach nichts mehr zum Weiterklicken, nur eine ungelesene Mail (Mission 2).
    expect(s.overlay).toBeNull();
    expect(BEATS[s.beat].id).toBe('m2-post');
    expect(beatsOf('m4').at(-1)!.id).toBe('m4-neon');
  });

  it('verwendet nur Texte und Hinweise, die es gibt', async () => {
    const { TEXTS, HINTS, NO_HINT_PUZZLES } = await import('../content/de/texts');
    for (const beat of BEATS) {
      const effects = [...beat.enter, ...Object.values(beat.on ?? {}).flat()];
      for (const e of effects) {
        if (e.type === 'message' || e.type === 'tip') expect(TEXTS[e.textId], e.textId).toBeDefined();
        if (e.type === 'message') for (const c of e.choices ?? []) expect(TEXTS[`choice.${c}`], c).toBeDefined();
        if (e.type === 'puzzle') expect(HINTS[e.id] ?? NO_HINT_PUZZLES[e.id], e.id).toBeDefined();
      }
    }
  });
});

describe('Ablenker als erster Hinweis', () => {
  it('startet die Pinnwand, und Nyx’ Text behauptet nicht, der Hinweis sei nützlich', async () => {
    const { missionStart } = await import('../test/states');
    const { TEXTS } = await import('../content/de/texts');
    const { BEATS: real } = await import('../content/de/story');
    const s = createReducer(real)(missionStart(), { type: 'collectClue', id: 'pizza', now: T });
    expect(real[s.beat].id).toBe('m4-board');
    expect(s.messages.at(-1)?.textId).toBe('nyx.pinnwand');
    for (const text of Object.values(TEXTS['nyx.pinnwand'])) expect(text).toMatch(/nicht jeder Hinweis|unwichtig/i);
  });
});

describe('Direkteinstieg (startMission)', () => {
  const STORY = [
    { id: 'p1', enter: [{ type: 'scene', scene: 'phone' }, { type: 'unlockApp', app: 'messages' }], until: ['x'] },
    {
      id: 'm1-a',
      enter: [
        { type: 'scene', scene: 'desktop' },
        { type: 'unlockApp', app: 'mail' },
        { type: 'addMail', id: 'auftrag' },
        { type: 'tip', textId: 'tip.desktop' },
      ],
      until: ['y'],
    },
    { id: 'm1-b', enter: [{ type: 'puzzle', id: 'q' }], until: [] },
  ] as unknown as Beat[];
  const MISSIONS_TEST: MissionDef[] = [
    { id: 'prolog', title: 'mission.prolog.title', teaser: 'mission.prolog.teaser', firstBeat: 'p1', start: null, solutionMarkers: ['a'] },
    {
      id: 'm1',
      title: 'mission.m1.title',
      teaser: 'mission.m1.teaser',
      firstBeat: 'm1-a',
      start: { rank: 0, scene: 'desktop', apps: [], commands: [], handbook: ['kodex'], pages: [], flags: ['start.direct', 'start.direct:m1'] },
      solutionMarkers: ['b'],
    },
    { id: 'm2', title: 'mission.m1.title', teaser: 'mission.m1.teaser', firstBeat: 'm2-start', start: null, solutionMarkers: ['c'] },
  ];
  const r = createReducer(STORY, MISSIONS_TEST);
  const SETTINGS = { style: 'user', fontSize: 'gross', effects: false, frame: false, background: 'netz', avatar: 'stern', color: 'pink' } as const;
  const startM = (mission: MissionId, from: GameState = initialState()) =>
    r(from, { type: 'startMission', mission, settings: SETTINGS, name: 'Nova-Fuchs', now: T });

  it('betritt den ersten Beat der Mission mit Rang, Name, Einstellungen und Profil', () => {
    const s = startM('m1');
    expect(s.beat).toBe(1);
    expect(s.rank).toBe(0);
    expect(s.name).toBe('Nova-Fuchs');
    expect(s.settings).toEqual(SETTINGS);
    expect(s.handbook).toEqual(['kodex']);
    expect(s.flags).toEqual(['start.direct', 'start.direct:m1']);
  });

  it('wendet die Effekte des ersten Beats an; nur diese gelten als neu', () => {
    const s = startM('m1');
    expect(s.scene).toBe('desktop');
    expect(s.apps).toEqual(['mail']);
    expect(s.newApps).toEqual(['mail']);
    expect(s.newHandbook).toEqual([]);
    expect(s.mails).toEqual(['auftrag']);
    expect(s.tip).toBe('tip.desktop');
  });

  it('ersetzt einen bestehenden Spielstand vollständig', () => {
    const old = { ...initialState(), beat: 2, clues: ['k'], messages: [{ id: 'm0', conv: 'nyx', textId: 'nyx.hello' }] } as GameState;
    const s = startM('m1', old);
    expect(s.clues).toEqual([]);
    expect(s.messages).toEqual([]);
  });

  it('der Prolog startet wie „Neues Spiel“', () => {
    const s = startM('prolog');
    expect(s).toEqual(r(initialState(), { type: 'newGame', settings: SETTINGS, now: T }));
  });

  it('unbekannte oder nicht auswählbare Missionen (ohne Beats) ändern nichts', () => {
    const before = initialState();
    expect(startM('m2', before)).toBe(before);
    expect(r(before, { type: 'startMission', mission: 'm9' as MissionId, settings: SETTINGS, name: 'x', now: T })).toBe(before);
  });

  it('echter Inhalt: Mission 1 startet im Beat m1-desktop mit Rang Signal', () => {
    const s = createReducer(BEATS)(initialState(), { type: 'startMission', mission: 'm1', settings: DEFAULT_SETTINGS, name: 'Nova', now: T });
    expect(BEATS[s.beat].id).toBe('m1-desktop');
    expect(s.rank).toBe(0);
    expect(s.handbook).toEqual(['kodex', 'fake-kontakte']);
  });
});

// ───────────── Mission 2: neue Effekte und Zustand (Tasks 2.1–2.5, 2.7, 2.9) ─────────────

/** Test-Story für Mission 2, unabhängig vom echten Inhalt. */
const M2_BEATS = [
  {
    id: 'x1',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'mit', if: { flag: 'report.group' } },
      { type: 'message', conv: 'nyx', textId: 'ohne', if: { flag: 'report.group', not: true } },
      { type: 'message', conv: 'nyx', textId: 'beide', if: [{ flag: 'report.sent' }, { flag: 'report.group', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'raptor', from: 'raptor' },
      { type: 'shareAccess', id: 'm2-ag-pc' },
      { type: 'puzzle', id: 'grenze' },
    ],
    on: {
      'choice:grenze-trick': [{ type: 'flag', flag: 'grenze.trick' }],
      'choice:grenze-fragen': [{ type: 'grant', path: '/home/lena/privat/skingen-kopie' }],
      'choice:grenze-melden': [{ type: 'flag', flag: 'grenze.done' }],
      'file.read:/x': [{ type: 'flag', flag: 'grenze.done' }],
    },
    until: ['grenze.done'],
  },
  { id: 'x2', enter: [{ type: 'report', id: 'ag' }], until: ['weiter'] },
  { id: 'x3', enter: [{ type: 'rank', rank: 2, final: true }], until: ['overlay.closed:mission-2-end'] },
] as unknown as Beat[];

describe('Mission 2: Effekte', () => {
  const r2 = createReducer(M2_BEATS);
  const begin = (flags: string[] = []) => loginWith(r2, r2({ ...initialState(), flags }, { type: 'newGame', settings: DEFAULT_SETTINGS, now: T }), 'm2-ag-pc');
  const enterWith = (flags: string[]) => {
    const s0 = { ...initialState(), flags };
    // `newGame` setzt den Anfangszustand neu; deshalb hier direkt den ersten Beat mit vorhandenen Flags betreten.
    const story = [{ id: 'pre', enter: [], until: ['go'] }, ...M2_BEATS] as Beat[];
    const red = createReducer(story);
    return red({ ...s0, beat: 0 }, { type: 'emit', event: 'go', now: T });
  };

  it('2.1 if: Nachricht nur mit bzw. ohne Flag, mehrere Bedingungen müssen alle gelten', () => {
    expect(enterWith(['report.group']).messages.map((m) => m.textId)).toEqual(['mit', 'raptor']);
    expect(enterWith([]).messages.map((m) => m.textId)).toEqual(['ohne', 'raptor']);
    expect(enterWith(['report.sent']).messages.map((m) => m.textId)).toEqual(['ohne', 'beide', 'raptor']);
    expect(enterWith(['report.sent', 'report.group']).messages.map((m) => m.textId)).toEqual(['mit', 'raptor']);
    expect(begin().beat).toBe(0);
  });

  it('2.2 shareAccess legt den Zugang ab; erst die Anmeldung setzt den Rechner mit Home-Pfad und Gruß', () => {
    const shared = r2(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T });
    expect(shared.access).toEqual([{ id: 'm2-ag-pc', active: true }]);
    expect(shared.remote).toBeNull();
    const s = begin();
    expect(s.remote).toEqual({ host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] });
    expect(s.terminal.lines.at(-1)).toEqual({ kind: 'out', key: 'login.greet', params: { host: 'ag-pc', n: '1' } });
  });

  it('2.2 grant ergänzt die Zustimmung (einmalig)', () => {
    let s = r2(begin(), { type: 'emit', event: 'choice:grenze-fragen', now: T });
    s = r2(s, { type: 'emit', event: 'choice:grenze-fragen', now: T });
    expect(s.remote?.granted).toEqual(['/home/lena/privat/skingen-kopie']);
  });

  it('2.2 flag: einer von zwei Wegen erfüllt das gemeinsame until', () => {
    const viaMelden = r2(begin(), { type: 'emit', event: 'choice:grenze-melden', now: T });
    expect(M2_BEATS[viaMelden.beat].id).toBe('x2');
    let viaLesen = r2(begin(), { type: 'emit', event: 'choice:grenze-fragen', now: T });
    expect(M2_BEATS[viaLesen.beat].id).toBe('x1');
    viaLesen = r2(viaLesen, { type: 'emit', event: 'file.read:/x', now: T });
    expect(M2_BEATS[viaLesen.beat].id).toBe('x2');
    expect(viaLesen.flags).toContain('grenze.done');
  });

  it('2.2 report aktiviert eine Bericht-Definition als Flag', () => {
    const s = r2(begin(), { type: 'emit', event: 'choice:grenze-melden', now: T });
    expect(s.flags).toContain('report.def:ag');
  });

  it('2.4 message.from bleibt im Zustand (Speichern/Laden prüft persistence.test)', () => {
    const s = begin();
    expect(s.messages.find((m) => (m.textId as string) === 'raptor')?.from).toBe('raptor');
    expect(s.messages.find((m) => (m.textId as string) === 'ohne')?.from).toBeUndefined();
  });

  it('2.5 Ethik-Wahl (choice:grenze-trick) zählt weder als Fehlversuch noch für den Stilwechsel', () => {
    const s0 = begin();
    const s = r2(s0, { type: 'emit', event: 'choice:grenze-trick', now: T });
    expect(s.puzzle?.fails).toBe(0);
    expect(s.puzzle?.totalFails).toBe(0);
    expect(s.flags).toContain('grenze.trick');
  });

  it('2.9 rank mit final öffnet das kombinierte Abschluss-Overlay', () => {
    let s = r2(begin(), { type: 'emit', event: 'choice:grenze-melden', now: T });
    s = r2(s, { type: 'emit', event: 'weiter', now: T });
    expect(s.rank).toBe(2);
    expect(s.overlay).toBe('mission-2-end');
    s = r2(s, { type: 'closeOverlay', now: T });
    expect(s.overlay).toBeNull();
    expect(s.flags).toContain('overlay.closed:mission-2-end');
  });

  it('2.7 eine nachträglich verlängerte Story rückt ab dem alten Ende beim Laden weiter', async () => {
    const { restoreState, serialize } = await import('./persistence');
    const short = [{ id: 'a', enter: [], until: ['go'] }, { id: 'b', enter: [{ type: 'rank', rank: 1 }], until: ['overlay.closed:rank-1'] }] as unknown as Beat[];
    const long = [...short, { id: 'c', enter: [{ type: 'addMail', id: 'auftrag' }], until: ['nie'] }] as Beat[];
    const rs = createReducer(short);
    let s = rs(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T });
    s = rs(s, { type: 'emit', event: 'go', now: T });
    s = rs(s, { type: 'closeOverlay', now: T });
    expect(short[s.beat].id).toBe('b');
    const loaded = restoreState(serialize(s, short), T, long);
    expect(long[loaded.beat].id).toBe('c');
    expect(loaded.mails).toContain('auftrag');
  });
});

describe('2.3 Terminal-Ergebnis auf dem fremden Rechner', () => {
  const story = [
    { id: 't1', enter: [{ type: 'shareAccess', id: 'm2-ag-pc' }, { type: 'puzzle', id: 'process' }], until: ['process.killed:skingen'] },
    { id: 't2', enter: [], until: ['nie'] },
  ] as unknown as Beat[];
  const red = createReducer(story);
  const cmds = ['help', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill'];
  const begin = () => loginWith(red, { ...red(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T }), commands: cmds }, 'm2-ag-pc');
  const term = (s: GameState, raw: string) => red(s, { type: 'terminalRun', raw, now: T });

  it('cd wechselt den Ordner, Ereignisse landen als Flags', () => {
    let s = term(begin(), 'cd Dokumente');
    expect(s.remote?.cwd).toBe('/home/ag/Dokumente');
    s = term(s, 'cat AG-Orga/Probleme.txt');
    expect(s.flags).toEqual(expect.arrayContaining(['terminal:cd', 'terminal:cat', 'file.read:/home/ag/Dokumente/AG-Orga/Probleme.txt']));
    s = term(s, 'cd ..');
    expect(s.remote?.cwd).toBe('/home/ag');
  });

  it('kill auf das Ziel ergänzt killed und schaltet über process.killed weiter', () => {
    const s = term(begin(), 'kill 3170');
    expect(s.remote?.killed).toEqual(['skingen']);
    expect(story[s.beat].id).toBe('t2');
  });

  it('Fehlversuche nur bei process.kept und path.unknown, nicht bei Sperren oder rm', () => {
    let s = term(begin(), 'kill 117');
    expect(s.puzzle?.fails).toBe(1);
    s = term(s, 'cd gibtsnicht');
    expect(s.puzzle?.fails).toBe(2);
    s = term(s, 'cd /home/lena/privat');
    s = term(s, 'rm -r .skingen');
    expect(s.puzzle?.fails).toBe(2);
    expect(s.flags).toEqual(expect.arrayContaining(['fs.denied:/home/lena/privat', 'cmd.blocked:rm']));
    expect(s.remote?.cwd).toBe('/home/ag');
  });

  it('Grenzen: ein Ergebnis über den Grenzen aus limits.ts wird nicht übernommen', async () => {
    const { applyRemote } = await import('./reducer');
    const prev = { host: 'ag-pc' as const, cwd: '/home/ag', killed: [], granted: [] };
    expect(applyRemote(prev, { ...prev, cwd: `/${'x'.repeat(LIMITS.string + 1)}` })?.cwd).toBe('/home/ag');
    expect(applyRemote(prev, { ...prev, killed: Array.from({ length: LIMITS.items + 1 }, (_, i) => `p${i}`) })?.killed).toEqual([]);
    // Zustimmungen kommen nie aus dem Terminal.
    expect(applyRemote(prev, { ...prev, granted: ['/home/jonas'] })?.granted).toEqual([]);
    expect(applyRemote(null, prev)).toBeNull();
  });
});
