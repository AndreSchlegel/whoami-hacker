import { act, render, screen } from '@testing-library/react';
import { BACKUP_KEY, STORAGE_KEY, loadLocal } from './persistence';
import { BEATS } from '../content/de/story';
import { App } from '../ui/App';
import { GameProvider, useGame } from './GameContext';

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
    <button onClick={() => act({ type: 'startMission', mission: 'm1', settings: { style: 'admin', fontSize: 'normal', effects: true }, name: 'Nova-Fuchs' })}>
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
