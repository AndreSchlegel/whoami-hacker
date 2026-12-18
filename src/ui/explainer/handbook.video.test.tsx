/**
 * Video im Handbuch-Eintrag (handbook „Erklärvideo im Eintrag“, Task 2.6) und Brücke aus der Einführungskarte
 * (design.md D9, Task 2.7).
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GameProvider } from '../../engine/GameContext';
import type { GameState, Style } from '../../engine/types';
import { HANDBOOK } from '../../content/de/handbook';
import { VIDEOS, videoDuration } from '../../content/de/videos';
import { atTerminal } from '../../test/states';
import { HandbookApp } from '../apps/Handbook';
import { ConvView } from '../apps/Chat';
import { onOpenAppRequest, showHandbookVideo } from '../bridge';
import { formatTime } from './clock';

const DAUER = formatTime(videoDuration(VIDEOS.terminal));
const withStyle = (s: GameState, style: Style = 'admin', effects = true): GameState => ({ ...s, settings: { ...s.settings, style, effects } });
const wrap = (state: GameState, ui: React.ReactNode) => render(<GameProvider initial={state}>{ui}</GameProvider>);
const openEntry = (title: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${title}`) }));

let stop: (() => void) | null = null;
afterEach(() => {
  stop?.();
  stop = null;
});

describe('Handbuch-Eintrag mit Video', () => {
  it('der Eintrag „Terminal“ hat das Video „Terminal“, die übrigen (noch) keins', () => {
    expect(HANDBOOK.find((h) => h.id === 'terminal')?.video).toBe('terminal');
    expect(HANDBOOK.find((h) => h.id === 'passwoerter')?.video).toBeUndefined();
  });

  it('„Video ansehen (Dauer)“ unter der Kurzerklärung klappt den Player im Eintrag auf, ohne ihn zu starten', () => {
    wrap(withStyle(atTerminal()), <HandbookApp />);
    openEntry('Terminal');
    const watch = screen.getByRole('button', { name: `Video ansehen (${DAUER})` });
    expect(watch).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.video-player')).toBeNull();
    // Unter der Kurzerklärung, also nach dem Absatz mit help.
    const short = screen.getByText(/Du tippst einen Befehl und drückst Enter/);
    expect(short.compareDocumentPosition(watch) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.click(watch);
    expect(watch).toHaveAttribute('aria-expanded', 'true');
    const player = document.querySelector('.video-player') as HTMLElement;
    expect(player.closest('.handbook-entry')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Abspielen' })).toBeInTheDocument();
    expect(player.querySelector('.video-status')?.textContent).toBe(`Szene 1 von ${VIDEOS.terminal.scenes.length} · 0:00 / ${DAUER}`);
  });

  it('ein Eintrag ohne Video hat keinen Knopf; die Zählung bleibt bei Einträgen', () => {
    wrap(withStyle(atTerminal()), <HandbookApp />);
    openEntry('Passwörter');
    expect(screen.queryByRole('button', { name: /Video ansehen/ })).toBeNull();
    expect(screen.getByText(new RegExp(`von ${HANDBOOK.length} entdeckt`))).toBeInTheDocument();
  });

  it('ein anderer Eintrag schließt den Player (und hält ihn damit an)', () => {
    wrap(withStyle(atTerminal()), <HandbookApp />);
    openEntry('Terminal');
    fireEvent.click(screen.getByRole('button', { name: /Video ansehen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Abspielen' }));
    openEntry('Passwörter');
    expect(document.querySelector('.video-player')).toBeNull();
    openEntry('Terminal');
    expect(document.querySelector('.video-player')).toBeNull();
  });

  it('Brücke: showHandbookVideo öffnet den Eintrag mit Player, Fokus auf „Abspielen“, startet nichts', () => {
    wrap(withStyle(atTerminal()), <HandbookApp />);
    openEntry('Passwörter');
    act(() => {
      showHandbookVideo('terminal');
    });
    expect(screen.getByRole('heading', { name: 'Terminal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abspielen' })).toHaveFocus();
  });

  it('Brücke zum zweiten Mal: klappt wieder auf und setzt den Fokus erneut', () => {
    wrap(withStyle(atTerminal()), <HandbookApp />);
    act(() => {
      showHandbookVideo('terminal');
    });
    const watch = screen.getByRole('button', { name: /Video ansehen/ });
    fireEvent.click(watch); // zuklappen
    expect(watch).toHaveAttribute('aria-expanded', 'false');
    watch.focus();
    act(() => {
      showHandbookVideo('terminal');
    });
    expect(screen.getByRole('button', { name: /Video ansehen/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Abspielen' })).toHaveFocus();
  });

  it('Brücke zu einem gesperrten Eintrag wird abgelehnt', () => {
    const s = atTerminal();
    wrap(withStyle({ ...s, handbook: s.handbook.filter((h) => h !== 'terminal') }), <HandbookApp />);
    let accepted = true;
    act(() => {
      accepted = showHandbookVideo('terminal');
    });
    expect(accepted).toBe(false);
    expect(document.querySelector('.video-player')).toBeNull();
  });
});

describe('Brücke aus der Karte „Kurz erklärt: Terminal“ (D9)', () => {
  const toLastStep = () => {
    fireEvent.click(screen.getByRole('button', { name: /Kurz erklärt: Terminal/ }));
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: 'Weiter' })[0]);
    expect(screen.getByText('Schritt 4 von 4')).toBeInTheDocument();
  };

  it('im letzten Schritt: „Video im Handbuch (Dauer)“ öffnet das Handbuch beim Eintrag, Fokus auf „Abspielen“, nichts läuft', () => {
    const opened: string[] = [];
    stop = onOpenAppRequest((app) => {
      opened.push(app);
      return true;
    });
    wrap(
      withStyle(atTerminal()),
      <>
        <ConvView conv="nyx" />
        <HandbookApp />
      </>,
    );
    toLastStep();
    fireEvent.click(screen.getByRole('button', { name: `Video im Handbuch (${DAUER})` }));
    expect(opened).toEqual(['handbook']);
    expect(screen.getByRole('button', { name: 'Abspielen' })).toHaveFocus();
    expect(screen.getByRole('button', { name: `Video ansehen (${DAUER})` })).toHaveAttribute('aria-expanded', 'true');
  });

  it('nicht vor dem letzten Schritt, und nicht, wenn der Eintrag gesperrt ist', () => {
    const s = atTerminal();
    wrap(withStyle({ ...s, handbook: s.handbook.filter((h) => h !== 'terminal') }), <ConvView conv="nyx" />);
    fireEvent.click(screen.getByRole('button', { name: /Kurz erklärt: Terminal/ }));
    expect(screen.queryByRole('button', { name: /Video im Handbuch/ })).toBeNull();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getAllByRole('button', { name: 'Weiter' })[0]);
    expect(screen.queryByRole('button', { name: /Video im Handbuch/ })).toBeNull();
  });

  it('vor dem letzten Schritt kein Knopf', () => {
    wrap(withStyle(atTerminal()), <ConvView conv="nyx" />);
    fireEvent.click(screen.getByRole('button', { name: /Kurz erklärt: Terminal/ }));
    expect(screen.queryByRole('button', { name: /Video im Handbuch/ })).toBeNull();
  });
});
