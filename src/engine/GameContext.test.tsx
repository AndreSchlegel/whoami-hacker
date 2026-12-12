import { act, render, screen } from '@testing-library/react';
import { BACKUP_KEY, STORAGE_KEY, loadLocal } from './persistence';
import { BEATS } from '../content/de/story';
import { App } from '../ui/App';
import { GameProvider, useGame } from './GameContext';
import { DEFAULT_SETTINGS } from './initial';
import { desktopStart } from '../test/states';

function Probe() {
  const { loadRejected, dismissLoadRejected } = useGame();
  return (
    <button onClick={dismissLoadRejected}>{loadRejected ? 'abgelehnt' : 'ok'}</button>
  );
}

describe('GameContext: Sicherungs-Hinweis', () => {
  it('meldet loadRejected bei unlesbarem Stand und sichert ihn', () => {
    localStorage.setItem(STORAGE_KEY, '{kaputt');
    render(<GameProvider><Probe /></GameProvider>);
    expect(screen.getByRole('button')).toHaveTextContent('abgelehnt');
    expect(localStorage.getItem(BACKUP_KEY)).toBe('{kaputt');
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button')).toHaveTextContent('ok');
  });

  it('meldet nichts, wenn kein Stand vorhanden ist', () => {
    render(<GameProvider><Probe /></GameProvider>);
    expect(screen.getByRole('button')).toHaveTextContent('ok');
  });
});

function StartProbe() {
  const { state, act } = useGame();
  return (
    <button onClick={() => act({ type: 'startMission', mission: 'm1', settings: DEFAULT_SETTINGS, name: 'Nova-Fuchs' })}>
      {state.beat}
    </button>
  );
}

describe('GameContext: Direkteinstieg', () => {
  it('startMission ergänzt die Zeit, speichert, und nach dem Neuladen gibt es „Weiterspielen“ in Mission 1', () => {
    const { unmount } = render(<GameProvider><StartProbe /></GameProvider>);
    act(() => screen.getByRole('button').click());
    const saved = loadLocal()!;
    expect(BEATS[saved.beat].id).toBe('m1-desktop');
    expect(saved.name).toBe('Nova-Fuchs');
    unmount();
    render(<GameProvider><App /></GameProvider>);
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toBeInTheDocument();
  });
});

describe('GameContext: Standard-Einstellungen', () => {
  it('liefert Rahmen an und Hintergrund „Raster“, auch bei „Bewegung reduzieren“', async () => {
    const { defaultSettings } = await import('./GameContext');
    expect(defaultSettings()).toMatchObject({ frame: true, background: 'raster' });
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q })) as unknown as typeof window.matchMedia;
    try {
      expect(defaultSettings()).toMatchObject({ effects: false, frame: true, background: 'raster' });
    } finally {
      window.matchMedia = original;
    }
  });

  it('setSettings über act ändert Rahmen und Hintergrund und speichert sie', () => {
    function Toggle() {
      const { state, act } = useGame();
      return (
        <button onClick={() => act({ type: 'setSettings', settings: { frame: false, background: 'horizont' } })}>
          {`${state.settings.frame}/${state.settings.background}`}
        </button>
      );
    }
    render(<GameProvider initial={desktopStart()}><Toggle /></GameProvider>);
    expect(screen.getByRole('button')).toHaveTextContent('true/raster');
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button')).toHaveTextContent('false/horizont');
    expect(loadLocal()!.settings).toMatchObject({ frame: false, background: 'horizont' });
  });
});
