import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState } from '../engine/types';
import { App } from './App';
import { StartScreen } from './StartScreen';
import { Feedback } from './Feedback';
import { Desktop } from './Desktop';
import { MailApp } from './apps/Mail';
import { PinnwandApp } from './apps/Pinnwand';
import { WerkstattApp } from './apps/Werkstatt';
import { desktopStart, missionStart, phoneStart } from '../test/states';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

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

  it('Browser K-B1: Programmfokus nach dem Szenenwechsel ohne Rahmen, nach dem Skip-Link mit Rahmen', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={desktopStart()}>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
    const game = document.querySelector<HTMLElement>('main.game')!;
    expect(document.activeElement).toBe(game);
    expect(game).not.toHaveClass('skip-target');
    game.blur();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(game);
    expect(game).toHaveClass('skip-target');
    game.blur();
    expect(game).not.toHaveClass('skip-target');
    const css: string = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toMatch(/\.game\.skip-target:focus-visible[^{]*\{[^}]*outline: 3px solid var\(--c-warn\)/);
    expect(css).not.toMatch(/(^|[\s,])\.game:focus-visible/m);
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

  describe('Handy: Benachrichtigung und Fokus', () => {
    let act: ReturnType<typeof useGame>['act'];
    let current: GameState;
    const Probe = () => {
      const g = useGame();
      act = g.act;
      current = g.state;
      return null;
    };
    const setup = async (initial: GameState) => {
      const user = userEvent.setup();
      render(
        <GameProvider initial={initial}>
          <Probe />
          <App />
        </GameProvider>,
      );
      await user.click(screen.getByRole('button', { name: /Weiterspielen/ }));
      return user;
    };
    const unreadNyx = (s: GameState) => ({ ...s, readUpTo: {} });

    it('eine neue Nachricht aus einem anderen Chat zieht den Fokus nicht aus dem gelesenen Chat', async () => {
      const user = await setup(phoneStart());
      await user.keyboard('{Enter}'); // Ayla-Chat öffnen
      const screenEl = document.querySelector('.phone-screen') as HTMLElement;
      expect(document.activeElement).toBe(screenEl);
      act({
        type: 'load',
        state: { ...current, messages: [...current.messages, { id: 'n1', conv: 'nyx', textId: 'nyx.hello' }] },
      });
      await screen.findByRole('button', { name: /Nachricht von Nyx öffnen/ });
      expect(document.activeElement).toBe(screenEl);
    });

    it('Öffnen einer Benachrichtigung bei zwei ungelesenen Chats lässt den Fokus im Chat', async () => {
      const base = phoneStart();
      const user = await setup({
        ...unreadNyx(base),
        messages: [...base.messages, { id: 'n1', conv: 'nyx', textId: 'nyx.hello' }],
      });
      const first = screen.getByRole('button', { name: /Nachricht von (Ayla|Nyx) öffnen/ });
      expect(document.activeElement).toBe(first);
      await user.keyboard('{Enter}');
      const screenEl = document.querySelector('.phone-screen') as HTMLElement;
      expect(document.activeElement).toBe(screenEl);
    });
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
        <StartScreen onNew={() => {}} onContinue={() => {}} onSelect={() => {}} />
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

  it('Tipp und neue App am Mail-Symbol: genau ein Rahmen; nach dem Tipp bleibt der Rahmen für „neu“', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={desktopStart()}>
        <Desktop />
        <Feedback />
      </GameProvider>,
    );
    const icon = document.querySelector('[data-app-icon="mail"]')!;
    await vi.waitFor(() => expect(icon.classList.contains('tip-target')).toBe(true));
    expect(icon).toHaveClass('attn');
    // Ein Rahmen: nur das Symbol selbst trägt die Hervorhebung, kein Kind und kein zweites Element.
    expect(icon.querySelectorAll('.attn, .tip-target')).toHaveLength(0);
    expect(document.querySelectorAll('.tip-target')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'OK' }));
    await vi.waitFor(() => expect(icon.classList.contains('tip-target')).toBe(false));
    expect(icon).toHaveClass('attn');
  });

  it('Rangübersicht nur mit Tastatur: Enter öffnet, Escape schließt, Fokus zurück auf der Rang-Anzeige', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={{ ...desktopStart(), rank: 1 }}>
        <Desktop />
      </GameProvider>,
    );
    const rank = screen.getByRole('button', { name: /^Rang: Spark/ });
    // Per Tab erreichbar: nach den App-Symbolen.
    for (let i = 0; i < 10 && document.activeElement !== rank; i++) await user.tab();
    expect(rank).toHaveFocus();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: 'Alle Ränge' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(rank).toHaveFocus();
  });

  it('Lexikon nur mit Tastatur: suchen, Artikel öffnen, Vertiefung aufklappen, Link-Hinweis abbrechen/bestätigen, zurück', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    const lexikon = screen.getByRole('button', { name: 'Lexikon' });
    lexikon.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1, name: 'Lexikon' })).toHaveFocus();
    await user.tab(); // „Zurück zum Start“
    await user.tab(); // Suchfeld
    expect(screen.getByLabelText('Im Lexikon suchen')).toHaveFocus();
    await user.keyboard('verschluesselung');
    await user.tab(); // „Suche leeren“
    await user.tab(); // Artikel
    expect(screen.getByRole('button', { name: 'Verschlüsselung' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 2, name: 'Verschlüsselung' })).toHaveFocus();
    await user.tab();
    const summary = document.querySelector('.enc-article summary') as HTMLElement;
    expect(summary).toHaveFocus();
    // Im Browser klappt Enter/Leertaste auf <summary> nativ auf; jsdom löst dabei kein click aus.
    summary.click();
    expect(document.querySelector('.enc-article details')).toHaveAttribute('open');
    await user.tab();
    const link = screen.getByRole('button', { name: /Geheimschrift/ });
    expect(link).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    await user.keyboard(' ');
    await user.tab();
    const open = screen.getByRole('link', { name: 'Seite öffnen' });
    expect(open).toHaveFocus();
    open.addEventListener('click', (e) => e.preventDefault()); // jsdom navigiert nicht
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: /Zur Übersicht/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Verschlüsselung' })).toHaveFocus();
  });
});

describe('Mission 2: Hinweise in Dateiausgaben per Tastatur (clue-board)', () => {
  it('Terminal: mit Tab auf den Tarnnamen in der cat-Ausgabe wechseln, Enter sammelt ihn', async () => {
    const { atAbschluss } = await import('../test/states');
    const { M2_STEPS, m2Reducer } = await import('../test/m2');
    const { TerminalApp } = await import('./apps/Terminal');
    let s = M2_STEPS.findFile(M2_STEPS.accept(m2Reducer(atAbschluss(), { type: 'closeOverlay', now: 1 })));
    s = m2Reducer(s, { type: 'terminalRun', raw: 'cat ~/.skingen/config.txt', now: 1 });
    let clues: string[] = [];
    function Spy() {
      clues = useGame().state.clues;
      return null;
    }
    const user = userEvent.setup();
    render(
      <GameProvider initial={s}>
        <TerminalApp />
        <Spy />
      </GameProvider>,
    );
    const clue = screen.getByRole('button', { name: /^systemhelper – / });
    for (let i = 0; i < 20 && document.activeElement !== clue; i++) await user.tab();
    expect(clue).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(clues).toContain('systemhelper');
  });
});
