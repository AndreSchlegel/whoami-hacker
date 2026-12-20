/** Einführungskarte „Kurz erklärt“ im NEON-Chat (topic-intros, Task 1.4): Stil, Tastatur, Fokus, nichts gespeichert. */
import { act as rtlAct, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider, useGame } from '../engine/GameContext';
import { ConvView } from './apps/Chat';
import { TerminalApp } from './apps/Terminal';
import type { GameState, Style } from '../engine/types';
import { serialize } from '../engine/persistence';
import { afterHack, atTerminal } from '../test/states';
import { directM2, M2_STEPS } from '../test/m2';
import { BEATS } from '../content/de/story';
import { createReducer } from '../engine/reducer';
import { VIDEOS, videoDuration } from '../content/de/videos';
import { formatTime } from './explainer/clock';

let live: ReturnType<typeof useGame> | null = null;
function Probe() {
  live = useGame();
  return null;
}
function setup(ui: ReactNode, state: GameState) {
  const user = userEvent.setup();
  render(
    <GameProvider initial={state}>
      {ui}
      <Probe />
    </GameProvider>,
  );
  return { user };
}
const withStyle = (s: GameState, style: Style): GameState => ({ ...s, settings: { ...s.settings, style, effects: false } });
const card = () => document.querySelector('.intro-card') as HTMLElement;
const toggle = () => screen.getByRole('button', { name: /Kurz erklärt: Terminal/ });

describe('Karte „Kurz erklärt: Terminal“', () => {
  it('Stil admin: zugeklappt, nur Titel als Knopf; Tastatur blättert, Fokus bleibt auf „Weiter“', async () => {
    const { user } = setup(<ConvView conv="nyx" />, withStyle(atTerminal(), 'admin'));
    expect(card()).toBeInTheDocument();
    // Gruppe mit dem Titel als Namen: mehrere Paare Zurück/Weiter im Verlauf bleiben unterscheidbar.
    expect(screen.getByRole('group', { name: 'Kurz erklärt: Terminal' })).toBe(card());
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/Schritt 1 von 4/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Weiter' })).not.toBeInTheDocument();

    toggle().focus();
    await user.keyboard('{Enter}');
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(toggle()).toHaveFocus();
    expect(screen.getByText('Schritt 1 von 4')).toBeInTheDocument();
    expect(card()).toHaveTextContent(/Du tippst einen Befehl und drückst Enter/);
    // admin: keine Chips.
    expect(card().querySelector('.chips')).toBeNull();

    await user.tab(); // Zurück
    await user.tab(); // Weiter
    const next = screen.getByRole('button', { name: 'Weiter' });
    expect(next).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Schritt 2 von 4')).toBeInTheDocument();
    expect(card()).toHaveTextContent(/help whoami erklärt einen davon genauer/);
    expect(next).toHaveFocus();
    // Höflicher Live-Bereich mit Zähler und Text.
    expect(screen.getByText('Schritt 2 von 4').closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');

    // Am Ende bleibt „Weiter“ fokussierbar, tut aber nichts.
    await user.keyboard('{Enter}{Enter}{Enter}');
    expect(screen.getByText('Schritt 4 von 4')).toBeInTheDocument();
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Zurück' }));
    expect(screen.getByText('Schritt 3 von 4')).toBeInTheDocument();
  });

  it('Stil user: aufgeklappt bei Schritt 1; der Chip schreibt whoami in die Eingabezeile, ohne es auszuführen', async () => {
    const start = withStyle(atTerminal(), 'user');
    const { user } = setup(
      <>
        <ConvView conv="nyx" />
        <TerminalApp />
      </>,
      start,
    );
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Schritt 1 von 4')).toBeInTheDocument();
    await user.click(within(card()).getByRole('button', { name: 'whoami' }));
    const input = document.querySelector('.terminal input') as HTMLInputElement;
    await waitFor(() => expect(input.value).toBe('whoami'));
    expect(live!.state.terminal.history).toEqual(start.terminal.history);
    expect(live!.state.flags).not.toContain('terminal:whoami');
  });

  it('Stil root: zugeklappt, je Schritt ein Satz „Warum“ mehr, keine Chips', async () => {
    const { user } = setup(<ConvView conv="nyx" />, withStyle(atTerminal(), 'root'));
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle());
    expect(card()).toHaveTextContent(/schneller und genauer ist als viele Klicks/);
    expect(card().querySelector('.chips')).toBeNull();
  });

  it('Stilwechsel: neue Fassung, Aufklapp-Zustand bleibt', async () => {
    const { user } = setup(<ConvView conv="nyx" />, withStyle(atTerminal(), 'admin'));
    await user.click(toggle());
    expect(card()).toHaveTextContent(/Du tippst einen Befehl und drückst Enter/);
    rtlAct(() => live!.act({ type: 'setSettings', settings: { style: 'user' } }));
    await waitFor(() => expect(card()).toHaveTextContent(/Tipp einen Befehl wie whoami/));
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('Auf- und Zuklappen und Blättern ändern den Spielstand nicht', async () => {
    const { user } = setup(<ConvView conv="nyx" />, withStyle(atTerminal(), 'admin'));
    const before = JSON.stringify(serialize(live!.state));
    await user.click(toggle());
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(toggle());
    expect(JSON.stringify(serialize(live!.state))).toBe(before);
  });

  it('kein Fokuswechsel, wenn die Karte erscheint, während das Terminal vorne ist', async () => {
    // Vor `m12-whoami`: Das Schließen des Check-Fensters startet den Beat mit Nyx' Satz und der Karte.
    const real = createReducer(BEATS);
    const prev = ['workshop.sorted', 'workshop.passphrase', 'pwmanager.setup', 'report.sent'].reduce((s, event) => real(s, { type: 'emit', event, now: 1 }), afterHack());
    expect(prev.overlay).not.toBeNull();
    setup(
      <>
        <ConvView conv="nyx" />
        <TerminalApp />
      </>,
      withStyle(prev, 'admin'),
    );
    const input = document.querySelector('.terminal input') as HTMLInputElement;
    input.focus();
    expect(card()).toBeNull();
    rtlAct(() => live!.act({ type: 'closeOverlay' }));
    expect(BEATS[live!.state.beat].id).toBe('m12-whoami');
    await waitFor(() => expect(card()).toBeInTheDocument(), { timeout: 2000 });
    expect(input).toHaveFocus();
  });
});

describe('Themen-Karten in Mission 2', () => {
  it('Dateien-Karte (admin): zugeklappt, Optionen mit Minus im letzten Schritt, ohne Chips', async () => {
    const s = withStyle(M2_STEPS.acceptOnly(directM2()), 'admin');
    const { user } = setup(<ConvView conv="nyx" />, s);
    const t = screen.getByRole('button', { name: /Kurz erklärt: Dateien und Ordner/ });
    await user.click(t);
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByText('Schritt 4 von 4')).toBeInTheDocument();
    expect(card()).toHaveTextContent(/ein Leerzeichen, ein Minus und ein Buchstabe/);
  });

  it('Dateien-Karte: ruhiges Bild mit Schubladen (kein Baum, für Screenreader ausgeblendet), im letzten Schritt die Brücke zum Video', async () => {
    const s = withStyle(M2_STEPS.acceptOnly(directM2()), 'admin');
    const { user } = setup(<ConvView conv="nyx" />, s);
    await user.click(screen.getByRole('button', { name: /Kurz erklärt: Dateien und Ordner/ }));
    const pic = card().querySelector('svg.intro-picture') as SVGSVGElement;
    expect(pic).not.toBeNull();
    expect(pic).toHaveAttribute('aria-hidden', 'true');
    expect(pic.querySelectorAll('.video-drawer').length).toBeGreaterThan(0);
    expect(pic.querySelector('.video-tree-line, .video-cursor, style, [style]')).toBeNull();
    // Endbild: alles sichtbar.
    expect(pic.querySelector('[opacity="0"]')).toBeNull();
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByRole('button', { name: `Video im Handbuch (${formatTime(videoDuration(VIDEOS.dateien))})` })).toBeInTheDocument();
  });
});
