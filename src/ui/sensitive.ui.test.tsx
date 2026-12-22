/** Schutzrahmen, Auftragsmappe und „Hilfe für dich“ mit der Test-Mission m99 (prepare-social-missionen, Gruppen 4 und 5). */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BEATS } from '../content/de/story';
import { HELP_CHECKED_ON } from '../content/de/help';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, importCode, loadLocal, loadLocalResult, restoreState, saveLocal, serialize, STORAGE_KEY, TAB_KEY } from '../engine/persistence';
import type { GameState, Settings } from '../engine/types';
import { SAVE_V11_M4_OFFEN } from '../engine/fixtures/saveV11';
import { closeSensitive, openSensitive, waitingGate } from '../logic/sensitive';
import { storyFinished, taskText } from '../logic/orientation';
import { decodeCode } from '../logic/saveCodec';
import { atM99, installM99, M99, M99_INHALT, M99_TEXTE } from '../test/m99';
import { missionStart } from '../test/states';
import { App } from './App';

const NOW = 1_700_000_000_000;
let game: ReturnType<typeof useGame>;
const Probe = () => {
  game = useGame();
  return null;
};
let cleanup: () => void = () => undefined;
const install = (opts?: Parameters<typeof installM99>[0]) => {
  cleanup();
  cleanup = installM99(opts);
};

beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(NOW);
  install({ follow: true });
});
afterEach(() => {
  cleanup();
  cleanup = () => undefined;
  vi.restoreAllMocks();
});

const local = () => localStorage.getItem(STORAGE_KEY);
const beat = (s: GameState = game.state) => BEATS[s.beat]?.id;
const decoded = async (s: GameState) => JSON.stringify(await decodeCode(await exportCode(s)));
const open = (state?: GameState) => {
  if (state) saveLocal(state);
  const user = userEvent.setup();
  const view = render(
    <GameProvider>
      <Probe />
      <App />
    </GameProvider>,
  );
  return { user, ...view };
};
type User = ReturnType<typeof userEvent.setup>;
const click = (user: User, name: string | RegExp) => user.click(screen.getByRole('button', { name }));
const emit = (...events: string[]) => events.forEach((e) => act(() => game.emit(e)));

/** Vom Startbildschirm bis zur Vorwarnung, über Aufgabe und Auftragsmappe. */
async function toGate(user: User) {
  await click(user, 'Weiterspielen');
  await click(user, /^Aufgabe:/);
  await click(user, 'Auftragsmappe öffnen');
  await click(user, 'Auftrag ansehen');
  return screen.getByRole('dialog', { name: 'Bevor du anfängst' });
}
const play = async (user: User) => {
  await toGate(user);
  await click(user, 'Spielen');
};
const altQ = (target: Element | Window = document.activeElement ?? window) => fireEvent.keyDown(target, { altKey: true, code: 'KeyQ', key: 'œ' });

describe('Auftrag am Tor', () => {
  it('öffnet sich nicht von selbst; Aufgabe, Taskleiste, Pinnwand und Chat nennen weder Nummer noch Titel noch Thema', async () => {
    const { user } = open({ ...atM99(), apps: ['mail', 'handbook', 'chat', 'pinnwand', 'terminal'] });
    await click(user, 'Weiterspielen');
    expect(screen.queryByRole('dialog')).toBeNull();
    const task = screen.getByRole('button', { name: /^Aufgabe:/ });
    expect(task).toHaveAccessibleName('Aufgabe: Auftrag · In deiner Auftragsmappe liegt ein Auftrag. Öffne ihn, wenn du magst.');
    await user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: /^Pinnwand/ }));
    await user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: /^Chat|NEON/ }));
    expect(document.body.textContent).not.toMatch(/99|Prüfstand|Fahrrad|Zimtschnecke/);
    expect(taskText({ ...game.state, settings: { ...game.state.settings, style: 'root' } })).toBe('Ein Auftrag liegt in deiner Auftragsmappe.');
  });

  it('Vorwarnung: Thema, Fiktion, Zusatz, Ausstieg, Hilfe; drei gleiche Knöpfe, Fokus auf der Überschrift; Schließen führt ans Tor', async () => {
    const { user } = open(atM99());
    const before = await toGate(user).then((d) => {
      expect(d).toHaveTextContent('In diesem Auftrag geht es um Streit um ein Fahrrad. Alle Figuren und Nachrichten sind erfunden. Wenn du magst, spiel zusammen mit jemandem. Du kannst jederzeit aufhören oder überspringen.');
      expect(d).not.toHaveTextContent(M99_INHALT);
      expect(within(d).getByRole('heading', { name: 'Bevor du anfängst' })).toHaveFocus();
      const ways = ['Spielen', 'Nur das Wichtigste lesen', 'Überspringen'].map((name) => within(d).getByRole('button', { name }));
      expect(new Set(ways.map((b) => b.className)).size).toBe(1);
      expect(within(d).getByRole('button', { name: 'Hilfe für dich' })).toBeInTheDocument();
      return local();
    });
    await click(user, 'Überspringen');
    expect(screen.getByRole('dialog')).toHaveTextContent(M99_TEXTE['m99.karte']);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(beat()).toBe('m99-tor');
    expect(local()).toBe(before);
  });
});

describe('Eingefrorener Spielstand', () => {
  it('nach jeder Aktion sind localStorage und Export-Code gleich dem Tor, der laufende Stand liegt im sessionStorage', async () => {
    const { user } = open(atM99());
    await toGate(user);
    const T = local();
    const code = await decoded(game.saved);
    await click(user, 'Spielen');
    const steps: Array<() => void> = [
      () => undefined,
      () => game.act({ type: 'openedApp', app: 'chat' }),
      () => game.act({ type: 'terminalRun', raw: 'whoami' }),
      () => game.emit('m99.eins'),
      () => game.act({ type: 'openedApp', app: 'terminal' }),
    ];
    for (const s of steps) {
      act(s);
      expect(game.session?.id).toBe(M99);
      expect(local()).toBe(T);
      expect(await decoded(game.saved)).toBe(code);
      expect(JSON.parse(sessionStorage.getItem(TAB_KEY)!).run).toEqual(JSON.parse(JSON.stringify(serialize(game.state))));
    }
    expect(beat()).toBe('m99-wahl');
    // Auch der Export-Code in den Einstellungen.
    await click(user, 'Einstellungen');
    const box = screen.getByLabelText(/Export-Code/) as HTMLTextAreaElement;
    await waitFor(() => expect(box.value).not.toBe(''));
    expect(beat(await importCode(box.value))).toBe('m99-tor');
  });

  it('Einstellungen gelten sofort dauerhaft, der Auftrag liegt im neuen Tab wieder bereit', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    act(() => game.act({ type: 'setSettings', settings: { fontSize: 'sehrgross' } }));
    unmount();
    sessionStorage.clear();
    open();
    expect(game.state.settings.fontSize).toBe('sehrgross');
    expect([beat(), game.session]).toEqual(['m99-tor', null]);
    expect(JSON.stringify(serialize(game.state))).not.toMatch(/gate\.play|m99\.geheim/);
  });
});

describe('Alle Wege enden gleich', () => {
  const run = async (how: (user: User) => Promise<void>) => {
    localStorage.clear();
    sessionStorage.clear();
    const { user, unmount } = open(atM99());
    await how(user);
    expect(game.session).toBeNull();
    expect(sessionStorage.getItem(TAB_KEY)).toBeNull();
    const result = await decoded(game.saved);
    expect(JSON.parse(local()!)).toEqual(JSON.parse(JSON.stringify(serialize(game.state))));
    unmount();
    return result;
  };
  const viaReturn = (events: string[]) => async (user: User) => {
    await play(user);
    emit(...events);
    altQ();
    await click(user, 'Weiterspielen');
    await click(user, 'Auftrag überspringen');
    await click(user, 'Weiter');
  };

  it.each([['als mittlere Mission', true], ['als letzte Mission', false]])('%s: dekodierte Export-Codes sind gleich', async (_n, follow) => {
    install({ follow });
    const played = await run(async (user) => {
      await play(user);
      emit('m99.eins', 'm99.zwei');
      expect(screen.getByRole('dialog', { name: 'Test-Auftrag geschafft' })).toBeInTheDocument();
      // Schon gespeichert, bevor das Fenster geschlossen wird.
      expect(loadLocal()!.flags).toContain('mission.closed:m99');
      await click(user, 'Zum Laptop zurück');
    });
    const ways = [
      async (user: User) => {
        await toGate(user);
        await click(user, 'Nur das Wichtigste lesen');
        expect(screen.getByRole('dialog')).toHaveTextContent(M99_TEXTE['m99.wichtig']);
        await click(user, 'Fertig');
        expect(screen.queryByRole('dialog')).toBeNull();
      },
      async (user: User) => {
        await toGate(user);
        await click(user, 'Überspringen');
        await click(user, 'Weiter');
        expect(screen.queryByRole('dialog')).toBeNull();
      },
      viaReturn([]),
      viaReturn(['m99.eins']),
    ];
    for (const way of ways) expect(await run(way)).toBe(played);
    expect(beat()).toBe(follow ? 'm98-start' : 'm99-ende');
  });

  it('E unterscheidet sich vom Tor nur in Abschluss, Handbuch und Beat', () => {
    install();
    const T = atM99();
    const E = closeSensitive(T, M99, NOW);
    const changed = (Object.keys(T) as Array<keyof GameState>).filter((k) => JSON.stringify(T[k]) !== JSON.stringify(E[k]));
    const newHandbook = !T.handbook.includes('phishing');
    expect(changed.sort()).toEqual(['beat', 'flags', ...(newHandbook ? ['handbook', 'newHandbook'] : [])].sort());
    expect(E.flags).toEqual([...T.flags, 'mission.closed:m99']);
    expect(closeSensitive({ ...T, handbook: [], newHandbook: [] }, M99, NOW)).toMatchObject({ handbook: ['phishing'], newHandbook: ['phishing'] });
    expect(openSensitive(T, M99, NOW).flags).toContain('gate.play:m99');
  });

  it('letzte Mission: Die Geschichte ist zu Ende, nichts startet neu; kommt eine Mission dazu, geht es dort weiter', () => {
    install({ follow: false });
    const E = closeSensitive(atM99(), M99, NOW);
    saveLocal(E);
    const back = loadLocal()!;
    expect(storyFinished(back)).toBe(true);
    expect([beat(back), back.overlay]).toEqual(['m99-ende', null]);
    install({ follow: true });
    expect(beat(loadLocal()!)).toBe('m98-start');
  });

  it('Neuladen im Abschlussfenster: Mission ist abgeschlossen, der Text steht in der Mappe', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins', 'm99.zwei');
    unmount();
    const again = open();
    await click(again.user, 'Weiterspielen');
    expect(screen.queryByRole('dialog')).toBeNull();
    await click(again.user, /^Rang: Neon/);
    const folder = screen.getByRole('region', { name: 'Auftragsmappe' });
    expect(folder).toHaveTextContent(M99_TEXTE['m99.blatt']);
    expect(folder).not.toHaveTextContent(/Lesetext|Schutzkarte|\d ?%|von \d|fehlt|übersprungen|geschafft/);
    await click(again.user, /^Noch einmal lesen/);
    const text = screen.getByRole('dialog', { name: 'Mission 99: Prüfstand' }).textContent!;
    const order = ['m99.wichtig', 'm99.karte', 'm99.ende.text'].map((k) => text.indexOf(M99_TEXTE[k as keyof typeof M99_TEXTE]));
    expect(order[0]).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    altQ();
    expect(document.body.textContent).not.toMatch(/Prüfstand|Schutzkarte/);
  });
});

describe('Sonderfälle', () => {
  it('Neuladen: normaler Startbildschirm, dann Rückkehrfenster ohne Thema, dann derselbe Stand', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins');
    unmount();
    const again = open();
    expect(document.body.textContent).not.toMatch(/Zimtschnecke|Prüfstand|Fahrrad|Überspringen/);
    await click(again.user, 'Weiterspielen');
    const dialog = screen.getByRole('dialog', { name: 'Dein Auftrag ist noch offen.' });
    expect(dialog).not.toHaveTextContent(/Fahrrad|99/);
    await user.click(within(dialog).getByRole('button', { name: 'Weiterspielen' }));
    expect([beat(), game.session?.id]).toEqual(['m99-wahl', M99]);
    expect(game.state.messages.some((m) => (m.textId as string) === 'm99.nachricht')).toBe(true);
  });

  it('zweiter Tab spielt weiter: Sein Stand bleibt, die Sitzung wird beim Beenden verworfen', async () => {
    const { user } = open(atM99());
    await play(user);
    const other = closeSensitive(atM99(), M99, NOW);
    saveLocal({ ...other, flags: [...other.flags, 'm98.weiter'] });
    const before = local();
    emit('m99.eins', 'm99.zwei');
    expect(local()).toBe(before);
    expect(game.session).toBeNull();
    expect(game.ended).toBeNull();
    expect(game.state.flags).toContain('m98.weiter');
    expect(sessionStorage.getItem(TAB_KEY)).toBeNull();
  });

  it.each(['Fortsetzen', 'Einstellungen', 'Neuladen'])('zweiter Tab ist weiter, Prüfung beim %s', async (when) => {
    const { user, unmount } = open(atM99());
    await play(user);
    saveLocal(closeSensitive(atM99(), M99, NOW));
    const before = local();
    if (when === 'Fortsetzen') {
      altQ();
      await click(user, 'Weiterspielen');
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Weiterspielen' }));
    } else if (when === 'Einstellungen') act(() => game.act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    else {
      unmount();
      open();
    }
    expect(game.session).toBeNull();
    expect(beat()).toBe('m98-start');
    expect(local()).toBe(before);
  });

  it('Stand in einem anderen Tab gelöscht: Sitzung verworfen, Startbildschirm ohne „Weiterspielen“', async () => {
    const { user } = open(atM99());
    await play(user);
    localStorage.clear();
    emit('m99.eins', 'm99.zwei');
    expect(await screen.findByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Weiterspielen' })).toBeNull();
    expect(local()).toBeNull();
  });

  it('sessionStorage gesperrt: spielbar, der Pausentext sagt es, nach dem Neuladen wieder am Tor', async () => {
    const set = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (this === sessionStorage) throw new Error('voll');
      set.call(this, k, v);
    });
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins');
    altQ();
    expect(screen.getByText('Pause. Lass diesen Tab offen und lade nicht neu. Sonst beginnt der Auftrag von vorn.')).toBeInTheDocument();
    await click(user, 'Weiterspielen');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Weiterspielen' }));
    expect(beat()).toBe('m99-wahl');
    unmount();
    open();
    expect([beat(), game.session]).toEqual(['m99-tor', null]);
  });

  it('localStorage gesperrt: Spielen geht bis zum Ende', async () => {
    const { user } = open(atM99());
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('gesperrt');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('gesperrt');
    });
    await play(user);
    emit('m99.eins', 'm99.zwei');
    expect(game.ended).toBe(M99);
    expect(beat()).toBe('m98-start');
  });

  it.each([
    ['kaputt', '{kaputt'],
    ['unbekannte Mission', JSON.stringify({ id: 'm3', gate: {}, run: {} })],
    ['alte Fassung', JSON.stringify({ id: 'm99', gate: { version: 1 }, run: {} })],
    ['leer', 'null'],
  ])('sessionStorage beschädigt (%s): still verworfen, es gilt das Tor', (_n, raw) => {
    sessionStorage.setItem(TAB_KEY, raw);
    open(atM99());
    expect([beat(), game.session, game.loadRejected]).toEqual(['m99-tor', null, false]);
    expect(sessionStorage.getItem(TAB_KEY)).toBeNull();
  });

  it('Code laden in der Pause führt über die Oberfläche direkt in den geladenen Stand', async () => {
    const { user } = open(atM99());
    const code = await exportCode(missionStart());
    await play(user);
    altQ();
    await click(user, 'Code laden');
    fireEvent.change(screen.getByLabelText('Füge deinen Export-Code ein:'), { target: { value: code } });
    await click(user, 'Laden');
    await waitFor(() => expect(document.getElementById('spiel')).not.toBeNull());
    expect(screen.queryByRole('dialog', { name: /Spielstand laden|noch offen/ })).toBeNull();
    expect([game.session, sessionStorage.getItem(TAB_KEY), beat()]).toEqual([null, null, beat(missionStart())]);
  });

  it('Neues Spiel löscht die Sitzung erst, wenn der Stand wirklich ersetzt ist', async () => {
    const { user } = open(atM99());
    await play(user);
    altQ();
    await click(user, 'Neues Spiel');
    await click(user, 'Ja, neu anfangen');
    expect(sessionStorage.getItem(TAB_KEY)).not.toBeNull();
    act(() => game.act({ type: 'newGame', settings: game.state.settings as Settings }));
    expect([game.session, sessionStorage.getItem(TAB_KEY)]).toEqual([null, null]);
    expect(beat()).toBe('p2-phone');
  });

  it('Code laden und Löschen beenden die Sitzung', async () => {
    const { user } = open(atM99());
    await play(user);
    act(() => game.act({ type: 'load', state: missionStart() }));
    expect([game.session, sessionStorage.getItem(TAB_KEY), loadLocal()!.beat]).toEqual([null, null, missionStart().beat]);
  });
});

const MOVED = 'In einem anderen Tab wurde weitergespielt. Hier gilt jetzt dieser Stand.';

describe('Zwei Tabs', () => {
  /** Kleinigkeit im zweiten Tab, der am selben Tor steht. */
  const small = (): GameState => {
    const T = loadLocal()!;
    return { ...T, apps: T.apps.includes('pinnwand') ? T.apps : [...T.apps, 'pinnwand'], flags: [...T.flags, 'nebenbei'], settings: { ...T.settings, fontSize: 'gross' } };
  };

  it('Kleinigkeit im zweiten Tab: Die Mission läuft weiter, E entsteht aus dem neuen T', async () => {
    const { user } = open(atM99());
    await play(user);
    const T = small();
    saveLocal(T);
    emit('m99.eins');
    altQ();
    await click(user, 'Weiterspielen');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Weiterspielen' }));
    expect([beat(), game.session?.id]).toEqual(['m99-wahl', M99]);
    emit('m99.zwei');
    expect(game.ended).toBe(M99);
    expect(JSON.parse(local()!)).toEqual(JSON.parse(JSON.stringify(serialize(closeSensitive(restoreState(serialize(T), NOW), M99, NOW)))));
    expect(screen.queryByText(MOVED)).toBeNull();
  });

  it('Kleinigkeit im zweiten Tab, dann hier die Einstellungen: beides bleibt erhalten', async () => {
    const { user } = open(atM99());
    await play(user);
    saveLocal(small());
    act(() => game.act({ type: 'setSettings', settings: { frame: false } }));
    expect(game.session?.id).toBe(M99);
    expect(loadLocal()!).toMatchObject({ settings: { fontSize: 'gross', frame: false } });
    expect(loadLocal()!.flags).toContain('nebenbei');
    expect(beat(loadLocal()!)).toBe('m99-tor');
  });

  it('Kleinigkeit im zweiten Tab, dann hier neu geladen: Die Mission geht weiter', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins');
    saveLocal(small());
    unmount();
    open();
    expect([beat(), game.session?.id]).toEqual(['m99-wahl', M99]);
    expect(game.saved.flags).toContain('nebenbei');
  });

  // Lücken aus dem Mutationstest vom 22.12.2026 (docs/reviews/2026-12-22-testlauf).
  it('Einstellungen aus einem anderen Tab gelten auch nach dem Neuladen', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins');
    const t = loadLocal()!;
    saveLocal({ ...t, settings: { ...t.settings, fontSize: 'sehrgross' } });
    unmount();
    open();
    expect([beat(), game.state.settings.fontSize]).toEqual(['m99-wahl', 'sehrgross']);
  });

  it('Speicher von Anfang an voll: Der Fortschritt der Mission bleibt im Tab erhalten', async () => {
    const { user } = open(missionStart());
    const real = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (this === localStorage) throw new Error('voll');
      real.call(this, k, v);
    });
    // Der gespeicherte Stand bleibt am Anfang des Spiels stehen, dieser Tab kommt bis ans Tor.
    act(() => game.act({ type: 'load', state: atM99() }));
    await play(user);
    emit('m99.eins', 'm99.zwei');
    expect([game.ended, beat()]).toEqual([M99, 'm98-start']);
  });

  it('Alt+Q im Abschlussfenster: Beim Weiterspielen kommt es nicht wieder', async () => {
    const { user } = open(atM99());
    await play(user);
    emit('m99.eins', 'm99.zwei');
    expect(game.ended).toBe(M99);
    altQ();
    expect(game.ended).toBeNull();
    await click(user, 'Weiterspielen');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Alt+Q in der Pause bei offenem Lexikon: zurück auf den Startbildschirm', async () => {
    const { user } = open(atM99());
    await play(user);
    altQ();
    await click(user, /Lexikon/);
    expect(screen.queryByRole('button', { name: 'Weiterspielen' })).toBeNull();
    altQ();
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toBeInTheDocument();
  });

  it.each(['Beenden', 'Neuladen'])('Verwerfen beim %s: kurzer Hinweis ohne Thema, ausblendbar', async (when) => {
    const { user, unmount } = open(atM99());
    await play(user);
    saveLocal(closeSensitive(atM99(), M99, NOW));
    if (when === 'Beenden') emit('m99.eins', 'm99.zwei');
    else {
      unmount();
      open();
    }
    expect(game.session).toBeNull();
    const note = screen.getByText(MOVED).closest<HTMLElement>('[role="status"]')!;
    expect(note).not.toHaveTextContent(/Fahrrad|99|Prüfstand|Auftrag/);
    await user.click(within(note).getByRole('button', { name: 'Verstanden' }));
    expect(screen.queryByText(MOVED)).toBeNull();
  });

  it('gelöschter Stand: eigener Hinweis', async () => {
    const { user } = open(atM99());
    await play(user);
    localStorage.clear();
    emit('m99.eins', 'm99.zwei');
    expect(screen.getByText('Hier ist kein Spielstand mehr gespeichert.')).toBeInTheDocument();
  });

  it('eigener Stand noch am Tor, der gespeicherte hat die Mission schon hinter sich: Er bleibt', async () => {
    const { user } = open(atM99());
    await click(user, 'Weiterspielen');
    const E = closeSensitive(atM99(), M99, NOW);
    saveLocal(E);
    const before = local();
    act(() => game.act({ type: 'openedApp', app: 'handbook' }));
    expect(local()).toBe(before);
    expect(beat()).toBe('m98-start');
    expect(screen.getByText(MOVED)).toBeInTheDocument();
  });

  it('eigener Stand am Tor, Schrift geändert: Sie kommt zum weiteren Stand dazu', () => {
    open(atM99());
    saveLocal(closeSensitive(atM99(), M99, NOW));
    act(() => game.act({ type: 'setSettings', settings: { fontSize: 'sehrgross' } }));
    expect(loadLocal()!.flags).toContain('mission.closed:m99');
    expect(loadLocal()!.settings.fontSize).toBe('sehrgross');
    expect(game.state.settings.fontSize).toBe('sehrgross');
  });

  it('Speichern scheitert in der Sitzung einmal: Der Vergleich gilt trotzdem', async () => {
    const { user } = open(atM99());
    await play(user);
    const set = Storage.prototype.setItem;
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (this === localStorage) throw new Error('voll');
      set.call(this, k, v);
    });
    act(() => game.act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    full.mockRestore();
    saveLocal(closeSensitive(atM99(), M99, NOW));
    const before = local();
    emit('m99.eins', 'm99.zwei');
    expect(local()).toBe(before);
    expect(game.ended).toBeNull();
  });

  it('E lässt sich nicht speichern: Hinweis im Abschlussfenster, die Sitzung bleibt, bis E gesichert ist', async () => {
    const { user, unmount } = open(atM99());
    await play(user);
    emit('m99.eins');
    const set = Storage.prototype.setItem;
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, k: string, v: string) {
      if (this === localStorage) throw new Error('voll');
      set.call(this, k, v);
    });
    emit('m99.zwei');
    const end = screen.getByRole('dialog', { name: 'Test-Auftrag geschafft' });
    expect(end).toHaveTextContent('Dein Browser konnte den Stand gerade nicht speichern.');
    expect(end).not.toHaveTextContent('Dein Fortschritt ist in diesem Browser gespeichert');
    expect(sessionStorage.getItem(TAB_KEY)).not.toBeNull();
    // Neu geladen geht es kurz vor dem Ende weiter statt am Tor.
    unmount();
    const again = open();
    expect([beat(), game.session?.id]).toEqual(['m99-wahl', M99]);
    emit('m99.zwei');
    full.mockRestore();
    // Das nächste gelungene Speichern räumt auf.
    act(() => game.act({ type: 'openedApp', app: 'handbook' }));
    expect(loadLocal()!.flags).toContain('mission.closed:m99');
    expect(sessionStorage.getItem(TAB_KEY)).toBeNull();
    again.unmount();
  });
});

describe('Manipulierter Stand', () => {
  const run = (...events: string[]) => {
    const T = atM99();
    let s = openSensitive(T, M99, NOW);
    for (const e of events) s = { ...s, flags: [...s.flags, e] };
    return s;
  };

  it('Freigabe-Flag am oder vor dem Tor wird entfernt, der Auftrag wartet mit Vorwarnung', async () => {
    const T = atM99();
    const forged = { ...T, flags: [...T.flags, 'gate.play:m99'] };
    for (const back of [restoreState(serialize(forged), NOW), await importCode(await exportCode(forged), NOW)]) {
      expect(back.flags).toEqual(T.flags);
      expect(beat(back)).toBe('m99-tor');
      expect(waitingGate(back)?.id).toBe(M99);
      expect(back.messages).toEqual(T.messages);
    }
    const early = JSON.parse(JSON.stringify(SAVE_V11_M4_OFFEN)) as { flags: string[] };
    early.flags.push('gate.play:m99');
    expect(restoreState(early, NOW).flags).not.toContain('gate.play:m99');
  });

  it.each([
    ['mitten in der Mission, mit Flag', () => run()],
    ['mitten in der Mission, ohne Flag', () => ({ ...run(), flags: atM99().flags })],
    ['am Ende ohne Abschluss', () => ({ ...atM99(), beat: BEATS.findIndex((b) => b.id === 'm99-ende') })],
    ['hinter der Mission, mit Flag', () => ({ ...run(), beat: BEATS.findIndex((b) => b.id === 'm98-start') })],
  ])('%s: abgelehnt, nichts aus der Mission wird sichtbar', async (_n, make) => {
    const forged = make();
    await expect(importCode(await exportCode(forged), NOW)).rejects.toThrow();
    saveLocal(forged);
    expect(loadLocalResult()).toEqual({ state: null, rejected: true });
    open();
    expect([game.session, game.state.beat]).toEqual([null, -1]);
    expect(document.body.textContent).not.toMatch(/Zimtschnecke/);
  });
});

describe('Direkteinstieg', () => {
  const direct = async (user: User, hasSave: boolean) => {
    await click(user, 'Mission wählen');
    await click(user, /Mission 99/);
    if (hasSave) await click(user, 'Ja, Spielstand ersetzen');
    await click(user, 'Weiter');
    await click(user, /Kodex|annehmen|Ich/);
    await user.type(screen.getByRole('textbox'), 'Nova');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'Bevor du anfängst' })).toBeInTheDocument();
  };

  it('mit Spielstand: Lesen, Überspringen und Alt+Q lassen ihn Byte für Byte gleich, erst „Spielen“ ersetzt', async () => {
    const { user } = open(missionStart());
    const before = local();
    for (const way of [['Nur das Wichtigste lesen', 'Fertig'], ['Überspringen', 'Weiter']]) {
      await direct(user, true);
      expect(local()).toBe(before);
      for (const b of way) await click(user, b);
      expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
      expect(local()).toBe(before);
    }
    await direct(user, true);
    altQ();
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.queryByText(/^Pause\./)).toBeNull();
    expect(local()).toBe(before);
    await direct(user, true);
    await click(user, 'Spielen');
    expect(beat(loadLocal()!)).toBe('m99-tor');
    expect(loadLocal()!.flags).toEqual(['start.direct', 'pwmanager.setup']);
    expect([beat(), loadLocal()!.rank]).toEqual(['m99-szene', 4]);
  });

  it('ohne Spielstand: vor „Spielen“ wird nichts gespeichert, Überspringen führt hinter die Mission', async () => {
    const { user } = open();
    await direct(user, false);
    expect(local()).toBeNull();
    await click(user, 'Überspringen');
    expect(local()).toBeNull();
    await click(user, 'Weiter');
    expect(beat(loadLocal()!)).toBe('m98-start');
  });
});

describe('Notausstieg', () => {
  it.each(['Terminal', 'Vorwarnung', 'Hilfe-Panel', 'Abschluss', 'Einstellungen'])('Alt+Q wirkt: %s', async (where) => {
    const title = document.title;
    const { user } = open(atM99());
    if (where === 'Vorwarnung') await toGate(user);
    else await play(user);
    if (where === 'Terminal') {
      await user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: /^Terminal/ }));
      const input = document.getElementById('term-input') as HTMLInputElement;
      input.focus();
      const notPrevented = altQ(input);
      expect(notPrevented).toBe(false);
      expect(input.value).toBe('');
    } else {
      if (where === 'Hilfe-Panel') await click(user, 'Hilfe für dich');
      if (where === 'Einstellungen') await click(user, 'Einstellungen');
      if (where === 'Abschluss') emit('m99.eins', 'm99.zwei');
      altQ();
    }
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.textContent).not.toMatch(/Zimtschnecke|Prüfstand|Fahrrad|99|[Üü]berspringen/);
    expect(document.title).toBe(title);
    const paused = !['Vorwarnung', 'Abschluss'].includes(where);
    expect(!!screen.queryByText('Pause. Solange dieser Tab offen ist, geht es hier weiter. Danach beginnt der Auftrag von vorn.')).toBe(paused);
  });

  it('Knopf in der System-Zone, Reihenfolge Pause, Hilfe für dich, Hilfe, Einstellungen; auch in jedem Fenster', async () => {
    const { user } = open(atM99());
    await play(user);
    const zone = document.querySelector<HTMLElement>('.taskbar-system')!;
    const names = within(zone).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent);
    expect(names).toEqual(['Pause / Raus hier', 'Hilfe für dich', 'Hilfe', 'Einstellungen']);
    await click(user, 'Einstellungen');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Pause / Raus hier' }));
    expect(screen.getByText(/^Pause\. Solange/)).toBeInTheDocument();
  });

  it('AltGr+Q ist auf deutschen Tastaturen das „@“: kein Ausstieg, das Zeichen bleibt', async () => {
    const { user } = open(atM99());
    await play(user);
    const q = { code: 'KeyQ', key: '@', altKey: true };
    for (const mod of [{ ctrlKey: true }, { metaKey: true }, { modifierAltGraph: true }]) {
      expect(fireEvent.keyDown(document.activeElement!, { ...q, ...mod })).toBe(true);
      expect(document.getElementById('spiel')).not.toBeNull();
    }
    // Firefox meldet auf dem Mac auch die Wahltaste als AltGraph: Dort bleibt Alt+Q der Ausstieg.
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:140.0) Gecko/20100101 Firefox/140.0');
    expect(fireEvent.keyDown(document.activeElement!, { code: 'KeyQ', key: '«', altKey: true, modifierAltGraph: true })).toBe(false);
    expect(document.getElementById('spiel')).toBeNull();
  });

  it('auch in der Missionsauswahl während der Sitzung: „Pause / Raus hier“ und „Hilfe für dich“', async () => {
    const { user } = open(atM99());
    await play(user);
    altQ();
    await click(user, 'Mission wählen');
    await click(user, 'Hilfe für dich');
    await user.keyboard('{Escape}');
    await click(user, 'Pause / Raus hier');
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.getByText(/^Pause\. Solange/)).toBeInTheDocument();
  });

  it('„Mission wählen“ behält Stil und Schriftgröße', async () => {
    const t = atM99();
    const { user } = open({ ...t, settings: { ...t.settings, style: 'user', fontSize: 'sehrgross' } });
    await click(user, 'Mission wählen');
    await click(user, /^Mission 2/);
    await click(user, 'Ja, Spielstand ersetzen');
    expect(screen.getByRole('radio', { name: /^user/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sehr groß' })).toBeChecked();
  });

  it('ohne Sitzung hat die Missionsauswahl keine Schutzknöpfe', async () => {
    const { user } = open(atM99());
    await click(user, 'Mission wählen');
    expect(screen.queryByRole('button', { name: /Pause|Hilfe für dich/ })).toBeNull();
  });

  it('außerhalb heikler Missionen tut Alt+Q nichts', async () => {
    const { user } = open(missionStart());
    await click(user, 'Weiterspielen');
    expect(altQ()).toBe(true);
    expect(screen.queryByRole('button', { name: 'Neues Spiel' })).toBeNull();
  });
});

describe('Keine Leistungsmessung', () => {
  it('kein Fehlversuch, kein Hilfe-Angebot, kein Stilwechsel; Tipps auf Nachfrage', async () => {
    const { user } = open(atM99());
    await play(user);
    for (let i = 0; i < 6; i++) act(() => game.act({ type: 'fail' }));
    act(() => game.act({ type: 'terminalRun', raw: 'quatsch' }));
    expect(game.state.puzzle).toMatchObject({ fails: 0, totalFails: 0 });
    vi.mocked(Date.now).mockReturnValue(NOW + 3_600_000);
    await new Promise((r) => setTimeout(r, 1_200));
    expect(document.querySelector('.hint-offer')).toBeNull();
    await click(user, 'Hilfe');
    await user.click(within(screen.getByRole('dialog', { name: 'Tipps' })).getAllByRole('button').at(-1)!);
    expect(screen.getByText('Tipp eins')).toBeInTheDocument();
  });
});

describe('„Hilfe für dich“', () => {
  it('auf dem Startbildschirm immer, in der Taskleiste erst nach Mission 4', async () => {
    const first = open();
    expect(screen.getByRole('button', { name: 'Hilfe für dich' })).toBeInTheDocument();
    first.unmount();
    const { user } = open(missionStart());
    await click(user, 'Weiterspielen');
    expect(screen.queryByRole('button', { name: 'Hilfe für dich' })).toBeNull();
  });

  it('Tastatur: Enter öffnet, Escape schließt, Fokus kehrt zurück; keine Spur, keine Links, in jedem Stil gleich', async () => {
    const { user } = open(atM99());
    await click(user, 'Weiterspielen');
    const texts = new Set<string>();
    for (const style of ['user', 'admin', 'root'] as const) {
      act(() => game.act({ type: 'setSettings', settings: { style } }));
      const before = [local(), await decoded(game.saved), sessionStorage.length];
      const btn = screen.getByRole('button', { name: 'Hilfe für dich' });
      btn.focus();
      await user.keyboard('{Enter}');
      const panel = screen.getByRole('dialog', { name: 'Hilfe für dich' });
      expect(panel).toContainElement(document.activeElement as HTMLElement);
      expect(within(panel).queryAllByRole('link')).toHaveLength(0);
      texts.add(panel.textContent!);
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(btn).toHaveFocus();
      expect([local(), await decoded(game.saved), sessionStorage.length]).toEqual(before);
    }
    expect(texts.size).toBe(1);
    const text = [...texts][0];
    const order = ['110 (Polizei)', 'dem du vertraust', 'Ein Anfang', '116 111', '0800 22 55 530', HELP_CHECKED_ON.split('-').reverse().join('.')].map((x) => text.indexOf(x));
    expect(order[0]).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('über einem offenen Fenster erreichbar; Escape schließt nur die Hilfe', async () => {
    const { user } = open(atM99());
    await click(user, 'Weiterspielen');
    await click(user, 'Einstellungen');
    await user.click(within(screen.getByRole('dialog', { name: 'Einstellungen' })).getByRole('button', { name: 'Hilfe für dich' }));
    expect(screen.getByRole('dialog', { name: 'Hilfe für dich' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Einstellungen' })).toBeInTheDocument();
  });
});
