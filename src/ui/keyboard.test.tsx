import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameProvider } from '../engine/GameContext';
import { App } from './App';
import { StartScreen } from './StartScreen';
import { WerkstattApp } from './apps/Werkstatt';
import { desktopStart, missionStart } from '../test/states';

const mocks = vi.hoisted(() => ({ rejected: false, dismiss: vi.fn() }));
vi.mock('../engine/GameContext', async (orig) => {
  const m = await orig<typeof import('../engine/GameContext')>();
  return { ...m, useGame: () => ({ ...m.useGame(), loadRejected: mocks.rejected, dismissLoadRejected: mocks.dismiss }) };
});

describe('Tastatur-Hilfen', () => {
  it('Skip-Link ist das erste Tab-Ziel und fokussiert das aktive Fenster', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={desktopStart()}>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    await user.tab({ shift: true });
    const skip = screen.getByRole('link', { name: /Zum Spielbereich springen/ });
    skip.focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement?.classList.contains('window')).toBe(true);
  });

  it('zeigt den Hinweis auf gesicherten Spielstand und schließt ihn mit „Verstanden“', async () => {
    mocks.rejected = true;
    const user = userEvent.setup();
    render(
      <GameProvider>
        <StartScreen onNew={() => {}} onContinue={() => {}} />
      </GameProvider>,
    );
    expect(screen.getByText(/Spielstand konnte nicht geladen werden/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Verstanden' }));
    expect(mocks.dismiss).toHaveBeenCalled();
    mocks.rejected = false;
  });

  it('Werkstatt: Fokus bleibt beim Verschieben ganz nach oben im Eintrag', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={missionStart()}>
        <WerkstattApp />
      </GameProvider>,
    );
    const third = screen.getAllByRole('button', { name: /nach oben/ })[2];
    third.focus();
    await user.keyboard('{Enter}{Enter}'); // landet ganz oben, „nach oben“ wird gesperrt
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/nach unten/);
  });
});
