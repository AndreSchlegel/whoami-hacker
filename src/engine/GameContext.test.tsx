import { act, render, screen } from '@testing-library/react';
import { BACKUP_KEY, STORAGE_KEY } from './persistence';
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
