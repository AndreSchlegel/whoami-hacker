import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameProvider } from '../engine/GameContext';
import { App } from './App';
import { StartScreen } from './StartScreen';
import { Feedback } from './Feedback';
import { Desktop } from './Desktop';
import { MailApp } from './apps/Mail';
import { PinnwandApp } from './apps/Pinnwand';
import { WerkstattApp } from './apps/Werkstatt';
import { desktopStart, missionStart, phoneStart } from '../test/states';

const mocks = vi.hoisted(() => ({ rejected: false, dismiss: vi.fn() }));
vi.mock('../engine/GameContext', async (orig) => {
  const m = await orig<typeof import('../engine/GameContext')>();
  return { ...m, useGame: () => ({ ...m.useGame(), loadRejected: mocks.rejected, dismissLoadRejected: mocks.dismiss }) };
});

describe('Tastatur-Hilfen', () => {
  it('Skip-Link ist vom Seitenanfang das erste Tab-Ziel und fokussiert das aktive Fenster', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={desktopStart()}>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    (document.activeElement as HTMLElement).blur();
    await user.tab();
    const skip = screen.getByRole('link', { name: /Zum Spielbereich springen/ });
    expect(document.activeElement).toBe(skip);
    await user.keyboard('{Enter}');
    expect(document.activeElement?.classList.contains('window')).toBe(true);
  });

  it('Handy: Die Benachrichtigung hat nach dem Start den Fokus, ein Enter öffnet sie', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={phoneStart()}>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Nachricht von Ayla öffnen/ }));
    await user.keyboard('{Enter}');
    expect(screen.getByText(/Das ist eine Gruppe/)).toBeInTheDocument();
  });

  it('Skip-Link in der Handy-Szene fokussiert den Handy-Bildschirm', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={phoneStart()}>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
    await user.click(screen.getByRole('link', { name: /Zum Spielbereich springen/ }));
    expect(document.activeElement?.classList.contains('phone-screen')).toBe(true);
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
    await user.keyboard('{Enter}{Enter}');
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/nach unten/);
  });

  it('Mail: erledigter Knopf ist aria-disabled und ohne Wirkung', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={missionStart()}>
        <MailApp />
      </GameProvider>,
    );
    const btn = screen.getByRole('button', { name: /Auftrag/ });
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(btn.className).toContain('done');
    await user.click(btn);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
  });

  it('Pinnwand: × und „Leeren“ setzen den Fokus auf den Baukasten', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <GameProvider initial={{ ...missionStart(), clues: ['kruemel'] }}>
        <PinnwandApp />
      </GameProvider>,
    );
    const builder = container.querySelector('.builder')!;
    await user.click(screen.getAllByRole('button', { name: /in den Baukasten/ })[0]);
    await user.click(screen.getByRole('button', { name: /entfernen/ }));
    expect(document.activeElement).toBe(builder);
    await user.click(screen.getAllByRole('button', { name: /in den Baukasten/ })[0]);
    await user.click(screen.getByRole('button', { name: 'Leeren' }));
    expect(document.activeElement).toBe(builder);
  });

  it('Tipp-Ring sitzt am Ziel und verschwindet beim Schließen des Tipps', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={desktopStart()}>
        <Desktop />
        <Feedback />
      </GameProvider>,
    );
    const icon = document.querySelector('[data-app-icon="mail"]')!;
    await vi.waitFor(() => expect(icon.classList.contains('tip-target')).toBe(true));
    await user.click(screen.getByRole('button', { name: 'OK' }));
    await vi.waitFor(() => expect(icon.classList.contains('tip-target')).toBe(false));
  });
});
