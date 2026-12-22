/** Missionsende ohne Rang, Ausblick nach Mission 4, Suchwörter aus dem Lexikon (prepare-social-missionen, Gruppe 3). */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider } from '../engine/GameContext';
import { SAVE_V11_M4_OFFEN } from '../engine/fixtures/saveV11';
import { exportCode, importCode, loadLocal, restoreState, saveLocal, STORAGE_KEY } from '../engine/persistence';
import { gameReducer } from '../engine/GameContext';
import type { GameState } from '../engine/types';
import { desktopStart } from '../test/states';
import { atM99, installM99 } from '../test/m99';
import { taskText } from '../logic/orientation';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';

const app = () => {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider><App /></GameProvider>) };
};
const emitAll = (s: GameState, events: string[]) => events.reduce((acc, event) => gameReducer(acc, { type: 'emit', event, now: 1 }), s);

describe('Abschluss ab Mission 5', () => {
  let cleanup: () => void;
  beforeEach(() => {
    cleanup = installM99({ sensitive: false });
  });
  afterEach(() => cleanup());

  const atEnd = () => emitAll(atM99(), ['m99.los', 'm99.eins', 'm99.zwei']);

  it('zeigt Titel, Rückblick, Export-Code und Pause, aber keinen Rang; übersteht das Neuladen; Escape schließt', async () => {
    saveLocal(atEnd());
    const { user } = app();
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    const dialog = screen.getByRole('dialog', { name: 'Test-Auftrag geschafft' });
    expect(within(dialog).getByRole('heading', { name: 'Test-Auftrag geschafft' })).toHaveFocus();
    expect(dialog).toHaveTextContent('Rückblick auf den Test-Auftrag.');
    expect(dialog).toHaveTextContent(/Mach in Ruhe Pause/);
    expect(dialog).not.toHaveTextContent(/Rang|Neu für dich|Neon|Mission \d/);
    const code = within(dialog).getByRole('textbox') as HTMLTextAreaElement;
    await waitFor(() => expect(code.value).not.toBe(''));
    expect((await importCode(code.value)).overlay).toBe('mission-m99-end');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    const s = loadLocal()!;
    expect(s.flags).toContain('mission.closed:m99');
    expect(s.rank).toBe(4);
    expect(taskText(s)).toMatch(/Geschichte bis hierhin geschafft/);
  });
});

describe('Ausblick von Mission 4', () => {
  const outlook = async () => {
    saveLocal(restoreState(SAVE_V11_M4_OFFEN, 1));
    const { user } = app();
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    return screen.getByRole('dialog').textContent!;
  };

  it('ohne weitere Mission wie bisher', async () => {
    const { hasMissionsAfterNeon } = await import('../logic/orientation');
    if (hasMissionsAfterNeon()) return; // Sobald Mission 5 da ist, gilt nur noch der nächste Test.
    expect(await outlook()).toMatch(/Über „Mission wählen“ spielst du jede Mission noch einmal\./);
  });

  it('mit weiterer Mission: letzter Rang, weitere Aufträge ohne Eile, kein Titel, kein „bald“', async () => {
    const cleanup = installM99({ sensitive: false });
    try {
      const text = await outlook();
      expect(text).toMatch(/Neon ist der letzte Rang\. Weitere Aufträge haben keine Eile\./);
      expect(text).not.toMatch(/bald|demnächst|Prüfstand|Geschichte (endet|zu Ende)/);
    } finally {
      cleanup();
    }
  });
});

describe('Suchwörter aus dem Lexikon', () => {
  const withSearch = (): GameState =>
    ['help', 'lexikon mobbing', 'MAN Ping', 'help | man mobbing'].reduce((s, raw) => gameReducer(s, { type: 'terminalRun', raw, now: 1 }), {
      ...desktopStart(),
      commands: ['help', 'whoami', 'clear'],
    });

  it('stehen nach dem Speichern weder im Speicher noch im Export-Code noch in der Befehlsliste', async () => {
    const s = withSearch();
    expect(JSON.stringify(s.terminal)).toMatch(/mobbing/);
    saveLocal(s);
    expect(localStorage.getItem(STORAGE_KEY)).not.toMatch(/mobbing|ping/i);
    const back = loadLocal()!;
    expect(back.terminal.history).toEqual(['help']);
    expect(back.terminal.lines.filter((l) => l.kind === 'in').map((l) => l.params!.text)).toEqual(['help', 'lexikon', 'lexikon', 'lexikon']);
    expect(JSON.stringify(await importCode(await exportCode(s)))).not.toMatch(/mobbing/);
  });

  it.each(['help lexikon mobbing', 'help man mobbing', 'help mobbing', 'hilfe', '"lexikon" mobbing', "'man' mobbing", '"lexikon mobbing"', 'lexikon;mobbing', 'man; lexikon mobbing', 'whoami && man mobbing', 'lexikon ping | grep mobbing', 'mobbing | lexikon', 'HELP Mobbing'])(
    '%s hinterlässt kein Suchwort',
    async (raw) => {
      const s = gameReducer({ ...desktopStart(), commands: ['help', 'whoami', 'clear', 'grep'] }, { type: 'terminalRun', raw, now: 1 });
      saveLocal(s);
      expect(localStorage.getItem(STORAGE_KEY)).not.toMatch(/mobbing/i);
      const back = loadLocal()!;
      expect(back.terminal.history.join()).not.toMatch(/mobbing/i);
      // Zweimal speichern ändert nichts mehr.
      const once = localStorage.getItem(STORAGE_KEY);
      saveLocal(back);
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).terminal).toEqual(JSON.parse(once!).terminal);
    },
  );

  it('gewöhnliche Eingaben bleiben, auch help mit bekanntem Befehl', () => {
    const cmds = ['help whoami', 'whoami', 'cat manual.txt', 'help lexikon'];
    const s = cmds.reduce((x, raw) => gameReducer(x, { type: 'terminalRun', raw, now: 1 }), { ...desktopStart(), commands: ['help', 'whoami', 'cat'] });
    saveLocal(s);
    const back = loadLocal()!.terminal;
    expect(back.history).toEqual(cmds);
    expect(back.lines).toEqual(s.terminal.lines);
  });

  it('ein alter Stand mit Suchwort wird beim Laden bereinigt', () => {
    const raw = { ...JSON.parse(JSON.stringify(SAVE_V11_M4_OFFEN)), terminal: withSearch().terminal };
    expect(JSON.stringify(raw)).toMatch(/mobbing/);
    expect(JSON.stringify(restoreState(raw, 1))).not.toMatch(/mobbing/);
  });
});

it('„Spielstand löschen“ nach einem Darstellungsfehler entfernt alle Schlüssel des Spiels', async () => {
  const user = userEvent.setup();
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  saveLocal(desktopStart());
  localStorage.setItem('whoami-hacker.save:backup', 'x');
  sessionStorage.setItem('whoami-hacker.tab', 'x');
  const Broken = () => {
    throw new Error('kaputt');
  };
  render(
    <ErrorBoundary onReload={() => undefined}>
      <Broken />
    </ErrorBoundary>,
  );
  await user.click(screen.getByRole('button', { name: 'Spielstand löschen' }));
  await user.click(screen.getByRole('button', { name: 'Ja, löschen' }));
  expect([localStorage.length, sessionStorage.length]).toEqual([0, 0]);
  error.mockRestore();
});
