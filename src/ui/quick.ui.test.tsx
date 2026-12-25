/** Schnellstart, die drei Einstiege und das Weitergehen nach Mission 9. Das Spielfeld ist ein Ersatz mit dem echten Kern. */
import { useState } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bauDial } from '../content/de/arcade';
import { MISSIONS } from '../content/de/missions';
import { PATHS } from '../content/de/paths';
import { KODEX } from '../content/de/kodex';
import { BEATS } from '../content/de/story';
import { PFADE_UI } from '../content/de/ui/pfade';
import { GameProvider, useGame } from '../engine/GameContext';
import { loadLocal, saveLocal, STORAGE_KEY } from '../engine/persistence';
import type { GameState } from '../engine/types';
import { start, step, withRules } from '../logic/arcade/core';
import type { Move } from '../logic/arcade/types';
import { act9, directM9, M9_STEPS, playM9 } from '../test/m9';
import { desktopStart, missionStart } from '../test/states';
import type { ArcadeGameProps } from './arcade/props';
import { App } from './App';

vi.mock('./arcade/lazy', () => ({
  ArcadeReplay: () => null,
  ArcadeGame: function Field({ level, rules, onStep, onDone }: ArcadeGameProps) {
    const [run, setRun] = useState(() => start(level, rules));
    const go = (m: Move) => {
      const next = step(level, withRules(run, rules), m);
      setRun(next);
      onStep?.(next);
      if (next.done && !run.done) onDone?.(next);
    };
    return (
      <div role="application" aria-label="Spielfeld" tabIndex={0}>
        <button onClick={() => go('rechts')}>rechts</button>
        <button onClick={() => go('springen')}>springen</button>
      </div>
    );
  },
}));

let game: ReturnType<typeof useGame>;
const Probe = () => ((game = useGame()), null);
const open = (state?: GameState) => {
  if (state) saveLocal(state);
  render(<GameProvider><App /><Probe /></GameProvider>);
  return userEvent.setup();
};
type User = ReturnType<typeof open>;
const click = (user: User, name: string | RegExp) => user.click(screen.getByRole('button', { name }));
const times = async (user: User, name: string, n: number) => {
  for (let i = 0; i < n; i++) await click(user, name);
};
const local = () => localStorage.getItem(STORAGE_KEY);
const beat = (s: GameState = game.state) => BEATS[s.beat]?.id;
const line = () => document.querySelector('.quick-line')!.textContent;
const PATH_NAMES = [/^Zocken/, /^Geschichte/, /^Basteln/];

/** Bis zum ersten Ausgang: an die Mauer, Zahl auf 4, drüber. */
async function solve(user: User) {
  await times(user, 'rechts', 4);
  await click(user, 'sprungkraft größer');
  await click(user, 'springen');
  await times(user, 'rechts', 14);
}

const m9End = () => playM9(directM9()).at(-1)!;
const m9Done = () => act9(M9_STEPS.close(m9End()), { type: 'setDial', dial: bauDial('schwerkraft'), value: 0 });

beforeEach(() => Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1280 }));

describe('Schnellstart', () => {
  it('Startseite: Knopf mit Erklärung, „Neues Spiel“ und „Weiterspielen“ bleiben die Hauptknöpfe', () => {
    open(desktopStart());
    const quick = screen.getByRole('button', { name: 'Hack in 60 Sekunden' });
    expect(quick).toHaveAccessibleDescription('Ohne Uhr. Du änderst unser eigenes Übungsspiel.');
    expect(quick).not.toHaveClass('primary');
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toHaveClass('primary');
  });

  it('führt von der Mauer über die Zahl zu den drei Einstiegen und speichert nichts', async () => {
    const user = open();
    await click(user, 'Hack in 60 Sekunden');
    expect(line()).toContain('Lauf nach rechts.');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Zocken/ })).toBeNull();
    await times(user, 'rechts', 4);
    expect(line()).toBe('Du kommst nicht drüber. Ändere die Zahl.');
    const more = screen.getByRole('button', { name: 'sprungkraft größer' });
    await user.click(more);
    expect(line()).toBe('Jetzt spring.');
    // Nach dem Mausklick steuern die Pfeiltasten gleich wieder die Katze.
    expect(screen.getByRole('application')).toHaveFocus();
    await click(user, 'springen');
    await times(user, 'rechts', 14);
    expect(line()).toBe('Und bei 9?');
    expect(document.body).toHaveTextContent('Du hast gerade ein Programm verändert. Das darfst du, weil es unser Übungsspiel ist und wir Ja sagen.');
    expect(screen.getByRole('heading', { name: 'Wie willst du weitermachen?' })).toBeInTheDocument();
    for (const p of PATH_NAMES) expect(screen.getByRole('button', { name: p })).toBeInTheDocument();
    expect([local(), sessionStorage.length, game.state.beat]).toEqual([null, 0, -1]);
  });

  it('bei 9 erreicht man das Schild', async () => {
    const user = open();
    await click(user, 'Hack in 60 Sekunden');
    await solve(user);
    await times(user, 'sprungkraft größer', 8);
    expect(screen.getByRole('button', { name: 'sprungkraft größer' })).toHaveAttribute('aria-disabled', 'true');
    expect(document.querySelector('.quick-dial output')).toHaveTextContent('sprungkraft = 9');
    expect(line()).toBe('Schau mal ganz nach oben.');
    // Die neue Zahl hat gleich eine neue Runde begonnen, ohne „Nochmal“.
    await times(user, 'rechts', 3);
    await click(user, 'springen');
    // Gegen die Mauer kostet nur Züge: Die Katze steigt dabei weiter. Vor dem Dach hoch, dann nach rechts.
    await times(user, 'rechts', 6);
    await times(user, 'springen', 2);
    await times(user, 'rechts', 2);
    expect(line()).toBe('Hier sollte niemand hinkommen.');
  });

  it('per Tastatur bleibt der Fokus am Knopf, eine Pfeiltaste führt zurück ins Spiel; Zurück geht immer', async () => {
    const user = open();
    await click(user, 'Hack in 60 Sekunden');
    const more = screen.getByRole('button', { name: 'sprungkraft größer' });
    more.focus();
    await user.keyboard('{Enter}');
    expect(more).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('application')).toHaveFocus();
    await click(user, 'Zurück');
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
  });

  it('lässt einen vorhandenen Spielstand Byte für Byte gleich, auch über „Basteln“', async () => {
    const user = open(missionStart({ fontSize: 'sehrgross' }));
    const before = local();
    await click(user, 'Hack in 60 Sekunden');
    expect(document.documentElement.dataset.fontSize).toBe('sehrgross');
    await solve(user);
    await click(user, /^Basteln/);
    expect(screen.getByRole('heading', { level: 1, name: 'Spielwerkstatt' })).toBeInTheDocument();
    await click(user, 'Zurück');
    // Die Einstiege stehen nach der Rückkehr gleich wieder da.
    expect(screen.getByRole('button', { name: /^Zocken/ })).toBeInTheDocument();
    await click(user, /^Geschichte/);
    expect(within(screen.getByRole('dialog', { name: 'Mission starten?' })).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    await click(user, 'Abbrechen');
    expect(local()).toBe(before);
  });
});

describe('Die drei Einstiege', () => {
  it('zeigen nie auf eine Mission mit Vorwarnung, und kein Text sagt „Tür“ oder „Cheat“', () => {
    for (const p of PATHS) {
      expect(['m7', 'm8']).not.toContain(p.mission);
      if (p.mission) expect(MISSIONS.find((m) => m.id === p.mission)!.sensitive).toBeUndefined();
    }
    expect(Object.values(PFADE_UI).join(' ')).not.toMatch(/\bTür|cheat/i);
  });

  it('Zocken: Stil user vorgewählt, Kodex ungekürzt, dann Mission 9', async () => {
    const user = open();
    await click(user, 'Hack in 60 Sekunden');
    await solve(user);
    await click(user, /^Zocken/);
    expect(screen.getByRole('radio', { name: /user/ })).toBeChecked();
    await click(user, 'Weiter');
    for (const k of KODEX) expect(screen.getByText(k)).toBeInTheDocument();
    expect(document.body).toHaveTextContent('NEON, Nyx und alle Figuren in diesem Spiel sind erfunden.');
    expect(local()).toBeNull();
    await click(user, 'Ich nehme den Kodex an');
    await user.type(screen.getByRole('textbox'), 'Nova-Fuchs');
    await click(user, 'Mission starten');
    expect([beat(), loadLocal()!.settings.style]).toEqual(['m9-post', 'user']);
  });

  it('Geschichte aus „Mission wählen“: Prolog, ohne Spielstand ohne Rückfrage', async () => {
    const user = open();
    await click(user, 'Mission wählen');
    expect(document.body).toHaveTextContent('Mission 9 geht auch ohne Vorwissen.');
    expect(within(screen.getByRole('region', { name: 'Womit willst du anfangen?' })).getAllByRole('button')).toHaveLength(3);
    await click(user, /^Geschichte/);
    expect(screen.getByRole('radio', { name: /admin/ })).toBeChecked();
    await click(user, /Los geht/);
    expect([game.state.beat, game.state.scene]).toEqual([0, 'phone']);
  });

  it('mit Spielstand bleibt in Mission 9 der eingestellte Stil', async () => {
    const user = open(missionStart({ style: 'root' }));
    await click(user, 'Mission wählen');
    await click(user, /^Zocken/);
    await click(user, 'Ja, Spielstand ersetzen');
    expect(screen.getByRole('radio', { name: /root/ })).toBeChecked();
  });
});

describe('Weiter nach Mission 9', () => {
  const kept = (s: GameState) => {
    expect(s.flags).toContain('mission.closed:m9');
    expect(s.apps).toContain('dachkatze');
    expect(s.newApps).not.toContain('dachkatze');
  };

  it('„Wer ist NEON?“ schließt die Mission ab und beginnt den Prolog ohne Rückfrage, mit Einstellungen, Werkstatt und Name', async () => {
    const s = act9(m9End(), { type: 'setSettings', settings: { fontSize: 'gross', avatar: 'initial' } });
    const user = open(s);
    await click(user, 'Weiterspielen');
    const dialog = screen.getByRole('dialog', { name: 'Mission 9 geschafft' });
    expect(dialog).toHaveTextContent('Deine Spielwerkstatt bleibt.');
    const names = within(dialog).getAllByRole('button').map((b) => b.textContent);
    expect(names.indexOf('Wer ist NEON?')).toBe(names.indexOf('Zum Laptop zurück') - 1);
    await click(user, 'Wer ist NEON?');
    expect(screen.queryByRole('dialog')).toBeNull();
    const now = loadLocal()!;
    kept(now);
    expect([now.beat, now.scene, now.settings.fontSize, now.overlay]).toEqual([0, 'phone', 'gross', null]);
    expect(now.flags).not.toContain('start.direct:m9');
    // Am Handy gibt es die App nicht.
    expect(screen.queryByRole('button', { name: /Dachkatze/ })).toBeNull();
    // Der Name ist nur ein Vorschlag im Namensfenster.
    expect(now.flags).not.toContain('name.chosen');
    act(() => game.emit('browser.visit:neon-home'));
    act(() => game.emit('puzzle.solved:hidden-word'));
    expect(within(await screen.findByRole('dialog')).getByLabelText(/Hackername/)).toHaveValue('Nova-Fuchs');
  });

  it('der normale Knopf bleibt am Laptop; ohne Direkteinstieg gibt es nur ihn', async () => {
    const user = open(m9End());
    await click(user, 'Weiterspielen');
    await click(user, 'Zum Laptop zurück');
    expect(beat()).toBe('m9-ende');
    expect(game.state.flags).toContain('mission.closed:m9');
    act(() => game.act({ type: 'load', state: { ...m9End(), flags: m9End().flags.filter((f) => !f.startsWith('start.direct')) } }));
    expect(screen.getByRole('button', { name: 'Zum Laptop zurück' })).toHaveClass('primary');
    expect(screen.queryByRole('button', { name: 'Wer ist NEON?' })).toBeNull();
  });

  it('hat ein anderer Tab ein neues Spiel begonnen, ersetzt „Wer ist NEON?“ es nicht', async () => {
    const user = open(m9End());
    await click(user, 'Weiterspielen');
    let other!: ReturnType<typeof useGame>;
    const Other = () => ((other = useGame()), null);
    render(<GameProvider><Other /></GameProvider>);
    act(() => other.act({ type: 'load', state: missionStart() }));
    const before = local();
    await click(user, 'Wer ist NEON?');
    expect(local()).toBe(before);
    expect([game.tabNotice, game.state.beat]).toEqual(['moved', missionStart().beat]);
  });

  it.each([['Mission wählen', true], ['Neues Spiel', false]] as const)('%s → Prolog: Ergebnis bleibt %s', async (way, stays) => {
    const user = open(m9Done());
    await click(user, way);
    if (stays) {
      await click(user, /^Prolog/);
      expect(screen.getByRole('dialog')).toHaveTextContent('Dein Ergebnis aus Mission 9 und deine Spielwerkstatt bleiben.');
      await click(user, 'Ja, Spielstand ersetzen');
    } else await click(user, 'Ja, neu anfangen');
    await click(user, /Los geht/);
    const s = loadLocal()!;
    expect(s.beat).toBe(0);
    expect([s.flags.includes('mission.closed:m9'), s.dials[bauDial('schwerkraft')]]).toEqual(stays ? [true, 0] : [false, undefined]);
  });

  it.each([['m7', 'Spielen'], ['m7', 'Überspringen'], ['m8', 'Spielen']] as const)('Direkteinstieg in %s nimmt das Ergebnis mit (%s)', async (id, how) => {
    const user = open(m9Done());
    const before = local();
    await click(user, 'Mission wählen');
    await click(user, new RegExp(`^Mission ${id.slice(1)}`));
    await click(user, 'Ja, Spielstand ersetzen');
    await click(user, 'Weiter');
    await click(user, 'Ich nehme den Kodex an');
    await user.type(screen.getByRole('textbox'), 'Echo');
    await user.keyboard('{Enter}');
    expect(local()).toBe(before);
    await click(user, how);
    if (how === 'Überspringen') {
      // Der Schutzrahmen bleibt, wie er war: Überspringen lässt den alten Stand stehen.
      await click(user, 'Weiter');
      expect(local()).toBe(before);
      return;
    }
    const s = loadLocal()!;
    kept(s);
    expect([beat(s), s.name, s.dials[bauDial('schwerkraft')]]).toEqual([`${id}-tor`, 'Echo', 0]);
    expect(s.flags).not.toContain('start.direct:m9');
  });

  it('Dachkatze: ab dem Desktop da, ohne „Neu“; das Mappenblatt steht schon bei Rang Signal', async () => {
    // Prolog bis zum Notebook, mit dem mitgenommenen Ergebnis.
    const s = desktopStart();
    const user = open({ ...s, apps: [...s.apps, 'dachkatze'], flags: [...s.flags, 'mission.closed:m9'] });
    await click(user, 'Weiterspielen');
    expect(await screen.findByRole('button', { name: 'Dachkatze' })).toBeInTheDocument();
    await click(user, /^Rang: Signal/);
    const folder = screen.getByRole('region', { name: 'Auftragsmappe' });
    expect(folder).toHaveTextContent('Hier liegen deine Aufträge, für die es keinen Rang gibt.');
    expect(folder).toHaveTextContent('Mission 9: Der Cheat');
    expect(folder).toHaveTextContent('Du hast einem Server beigebracht, Punkte selbst nachzurechnen.');
  });
});
