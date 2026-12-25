/** Spielfeld der „Dachkatze“: Tasten, Halten, Knöpfe, Ansagen, Runde, Vorspielen und Nachspielen. */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { GameProvider } from '../../engine/GameContext';
import { MAX_MOVES } from '../../logic/arcade/core';
import { BOOST_DEMO, DACH, DACH_DEMO, MAUER, STANDARD } from '../../logic/arcade/levels';
import type { GameRun, Rules } from '../../logic/arcade/types';
import { atTerminal } from '../../test/states';
import { ArcadeGame } from './ArcadeGame';
import { ArcadeReplay } from './ArcadeReplay';
import type { ArcadeGameProps } from './props';

const wrap = (effects: boolean) => {
  const s = atTerminal();
  const initial = { ...s, settings: { ...s.settings, effects } };
  return ({ children }: { children: React.ReactNode }) => (
    <StrictMode>
      <GameProvider initial={initial}>{children}</GameProvider>
    </StrictMode>
  );
};

let runs: GameRun[] = [];
let done = vi.fn<(run: GameRun) => void>();
const moves = () => runs.at(-1)?.moves.join(' ') ?? '';
const setup = (props: Partial<ArcadeGameProps> = {}, effects = true) =>
  render(<ArcadeGame level={DACH} rules={STANDARD} onStep={(r) => runs.push(r)} onDone={done} {...props} />, { wrapper: wrap(effects) });

const field = () => screen.getByRole('application');
const down = (key: string, more = {}) => fireEvent.keyDown(field(), { key, code: key, ...more });
const up = (key: string) => fireEvent.keyUp(field(), { key, code: key });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const press = (key: string) => {
  down(key);
  up(key);
  wait(400);
};
const button = (name: string) => screen.getByRole('button', { name });
const said = () => screen.getByRole('status').textContent;

beforeEach(() => {
  vi.useFakeTimers();
  runs = [];
  done = vi.fn<(run: GameRun) => void>();
});
afterEach(() => vi.useRealTimers());

describe('Steuerung', () => {
  it('Pfeile, A/D, W, Leertaste und S machen je einen Zug, R beginnt von vorn', () => {
    setup();
    for (const k of ['ArrowRight', 'd', 'ArrowLeft', 'A', 'ArrowDown', 's', 'ArrowUp', 'w', ' ']) press(k);
    expect(moves()).toBe('rechts rechts links links warten warten springen springen springen');
    press('r');
    press('ArrowRight');
    expect(moves()).toBe('rechts');
  });

  it('Halten wiederholt gedrosselt: höchstens 8 Züge je Sekunde, egal wie schnell das System wiederholt', () => {
    setup();
    down('ArrowRight');
    for (let i = 0; i < 100; i++) {
      down('ArrowRight', { repeat: true });
      wait(10);
    }
    expect(runs.length).toBeGreaterThanOrEqual(7);
    expect(runs.length).toBeLessThanOrEqual(8);
  });

  it('ohne Effekte ist das Halten langsamer, und nichts gleitet', () => {
    const { container } = setup({}, false);
    down('ArrowRight');
    wait(1000);
    expect(runs.length).toBeLessThanOrEqual(5);
    expect(runs.length).toBeGreaterThanOrEqual(3);
    expect(container.querySelector('.glide')).toBeNull();
  });

  it('rechts halten und springen: Der Sprung wird eingeschoben, die Bewegung läuft weiter', () => {
    setup();
    down('ArrowRight');
    wait(330);
    down('ArrowUp');
    wait(30);
    up('ArrowUp');
    wait(400);
    expect(moves()).toMatch(/^rechts( rechts)+ springen rechts rechts/);
    expect(moves().match(/springen/g)).toHaveLength(1);
  });

  it('ein Sprung in der Luft wird beim Landen nachgeholt, solange die Taste unten ist', () => {
    setup({ level: MAUER });
    down('ArrowRight');
    down('ArrowUp');
    wait(300);
    up('ArrowUp');
    down('ArrowUp');
    wait(1500);
    const all = moves().split(' ');
    expect(all.filter((m) => m === 'springen')).toHaveLength(2);
    expect(all.at(-1)).toBe('rechts');
  });

  it('schnelles Tippen behält Zahl und Reihenfolge', () => {
    setup();
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowRight']) {
      down(k);
      up(k);
    }
    wait(1000);
    expect(moves()).toBe('rechts rechts springen rechts');
  });

  it.each([
    ['Loslassen', () => up('ArrowRight')],
    ['Fokusverlust', () => fireEvent.blur(field())],
    ['Fenster verlassen', () => fireEvent.blur(window)],
    [
      'verborgener Tab',
      () => {
        const spy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
        fireEvent(document, new Event('visibilitychange'));
        spy.mockRestore();
      },
    ],
  ])('%s hält sofort an', (_name, stop) => {
    setup();
    down('ArrowRight');
    wait(330);
    const n = runs.length;
    expect(n).toBeGreaterThan(1);
    act(stop);
    wait(1000);
    expect(runs).toHaveLength(n);
  });

  it('Escape, Tab, Alt+Q und Kürzel mit Strg oder Cmd bleiben unberührt', () => {
    setup();
    // `fireEvent` liefert false, wenn die Taste abgefangen wurde.
    expect(down('Escape')).toBe(true);
    expect(down('Tab')).toBe(true);
    expect(down('q', { altKey: true })).toBe(true);
    expect(down('r', { ctrlKey: true })).toBe(true);
    expect(down('ArrowLeft', { metaKey: true })).toBe(true);
    expect(down('ArrowRight')).toBe(false);
    expect(runs).toHaveLength(1);
  });

  it('Tasten außerhalb des Felds tun nichts', () => {
    setup();
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    fireEvent.keyDown(button('Umschauen'), { key: 'ArrowRight' });
    wait(500);
    expect(runs).toHaveLength(0);
  });

  it('Knöpfe: Klick, Maus halten und Eingabetaste halten', () => {
    setup();
    fireEvent.click(button('Rechts'));
    wait(300);
    expect(moves()).toBe('rechts');
    fireEvent.pointerDown(button('Links'));
    fireEvent.pointerUp(button('Links'));
    fireEvent.click(button('Links'), { detail: 1 });
    wait(300);
    expect(moves()).toBe('rechts links');
    expect(field()).toHaveFocus();
    fireEvent.pointerDown(button('Warten'));
    wait(600);
    fireEvent.pointerUp(button('Warten'));
    const n = runs.length;
    expect(n).toBeGreaterThan(4);
    wait(600);
    expect(runs).toHaveLength(n);
    fireEvent.keyDown(button('Springen'), { key: 'Enter' });
    wait(600);
    fireEvent.keyUp(button('Springen'), { key: 'Enter' });
    expect(runs.length).toBeGreaterThan(n + 2);
  });
});

describe('Ansagen', () => {
  it('bei Halten erst nach dem Loslassen', () => {
    setup();
    down('ArrowRight');
    wait(800);
    expect(said()).toBe('');
    up('ArrowRight');
    expect(said()).toBe('Funke! Rechts ist eine Wand. Feld 5, am Boden.');
  });

  it('Umschauen beschreibt das Feld, sichtbar und für Screenreader', () => {
    const { container } = setup();
    fireEvent.click(button('Umschauen'));
    expect(said()).toMatch(/^Rechts: 4 Felder frei.*Drohne.*Funke.*Ausgang/);
    expect(container.querySelector('.dk-look')).toHaveTextContent('Ausgang: 13 Felder rechts.');
    press('ArrowRight');
    expect(container.querySelector('.dk-look')).toBeNull();
  });
});

describe('Runde', () => {
  const finish = () => {
    fireEvent.click(button('Vorspielen lassen'));
    wait(DACH_DEMO.length * 170 + 500);
  };

  it('Vorspielen erreicht den Ausgang und meldet onDone genau einmal je Runde, auch im StrictMode', () => {
    setup({ demo: DACH_DEMO });
    finish();
    expect(done).toHaveBeenCalledTimes(1);
    expect(done.mock.calls[0][0]).toMatchObject({ done: true, moves: DACH_DEMO });
    expect(runs).toHaveLength(DACH_DEMO.length);
    expect(said()).toBe('Die Katze ist am Ausgang! 6 Funken.');
    press('ArrowLeft');
    expect(done).toHaveBeenCalledTimes(1);
    fireEvent.click(button('Nochmal'));
    expect(screen.queryByRole('button', { name: 'Nochmal' })).toBeNull();
    expect(field()).toHaveFocus();
    finish();
    expect(done).toHaveBeenCalledTimes(2);
  });

  it('Vorspielen lässt sich anhalten; danach spielt man von dort weiter', () => {
    setup({ demo: DACH_DEMO });
    fireEvent.click(button('Vorspielen lassen'));
    wait(170 * 3 + 10);
    fireEvent.click(button('Vorspielen stoppen'));
    wait(2000);
    expect(moves()).toBe('rechts rechts rechts');
    press('ArrowLeft');
    expect(moves()).toBe('rechts rechts rechts links');
  });

  it('ohne `demo` fehlt der Knopf', () => {
    setup();
    expect(screen.queryByRole('button', { name: /Vorspielen/ })).toBeNull();
  });

  it('Regler wirken mitten in der Runde; gleiche Werte in neuem Objekt ändern nichts; neues Feld beginnt neu', () => {
    let set!: (p: Partial<ArcadeGameProps>) => void;
    const Host = () => {
      const [p, setP] = useState<Partial<ArcadeGameProps>>({});
      set = setP;
      return <ArcadeGame level={DACH} rules={STANDARD} card={{ when: 'funke', then: 'sprung' }} onStep={(r) => runs.push(r)} {...p} />;
    };
    const { container } = render(<Host />, { wrapper: wrap(true) });
    for (let i = 0; i < 4; i++) press('ArrowRight');
    // Die Karte hat die Sprungkraft erhöht.
    expect(runs.at(-1)!.rules.sprungkraft).toBe(4);
    act(() => set({ rules: { ...STANDARD } as Rules }));
    press('ArrowLeft');
    expect(runs.at(-1)).toMatchObject({ x: 3, rules: { sprungkraft: 4 } });
    act(() => set({ rules: { ...STANDARD, sprungkraft: 7, drohnen: 3 } }));
    expect(container.querySelectorAll('[data-drone]')).toHaveLength(3);
    press('ArrowLeft');
    expect(runs.at(-1)).toMatchObject({ x: 2, rules: { sprungkraft: 7 } });
    act(() => set({ level: MAUER }));
    press('ArrowRight');
    expect(moves()).toBe('rechts');
    act(() => set({ demo: DACH_DEMO }));
    act(() => set({ demo: [...DACH_DEMO] }));
    press('ArrowRight');
    press('ArrowRight');
    // Neue Vorführung: neue Runde. Dieselbe Vorführung in einem neuen Feld: keine.
    act(() => set({ demo: [...DACH_DEMO] }));
    press('ArrowRight');
    expect(moves()).toBe('rechts rechts rechts');
  });

  it('nach sehr vielen Zügen hilft „Von vorn“', () => {
    setup();
    down('ArrowDown');
    wait(MAX_MOVES * 130 + 1000);
    expect(runs).toHaveLength(MAX_MOVES);
    expect(said()).toContain('Drück auf „Von vorn“.');
    fireEvent.click(button('Von vorn'));
    press('ArrowRight');
    expect(moves()).toBe('rechts');
  });

  it('autoFocus setzt den Fokus ins Feld', () => {
    setup({ autoFocus: true });
    expect(field()).toHaveFocus();
  });
});

describe('ArcadeReplay', () => {
  const show = (effects: boolean, onEnd: () => void) => render(<ArcadeReplay level={DACH} rules={STANDARD} moves={BOOST_DEMO} label="Übungsserver" ghost onEnd={onEnd} />, { wrapper: wrap(effects) });

  it('läuft einmal ab, nennt das Ergebnis und meldet das Ende einmal', () => {
    const end = vi.fn();
    const { container } = show(true, end);
    expect(container.querySelector('.dk-ghost')).not.toBeNull();
    expect(screen.queryByRole('application')).toBeNull();
    wait(1000);
    expect(end).not.toHaveBeenCalled();
    wait(BOOST_DEMO.length * 150);
    expect(end).toHaveBeenCalledTimes(1);
    expect(end.mock.calls[0][0]).toMatchObject({ done: false, taken: ['2,3', '4,1'] });
    expect(screen.getByText('Kommt nicht am Ausgang an. 2 Funken.')).toBeInTheDocument();
  });

  it('ohne Effekte steht sofort das Ende da', () => {
    const end = vi.fn();
    show(false, end);
    expect(screen.getByText('Kommt nicht am Ausgang an. 2 Funken.')).toBeInTheDocument();
    wait(1);
    expect(end).toHaveBeenCalledTimes(1);
    wait(5000);
    expect(end).toHaveBeenCalledTimes(1);
  });
});
