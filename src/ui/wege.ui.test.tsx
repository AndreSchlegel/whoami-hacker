/** Paket A (Spieletest 2026-12-22): Wege, die ins Leere führten – Teamseite im Prolog, Missionsauswahl am Ende, Handbuch, Terminal. */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider } from '../engine/GameContext';
import { loadLocal, saveLocal, STORAGE_KEY } from '../engine/persistence';
import { createReducer } from '../engine/reducer';
import type { GameState } from '../engine/types';
import { storyFinished } from '../logic/orientation';
import { atNyx, missionStart } from '../test/states';
import { beatOf, playAll } from '../test/story';
import { BEATS } from '../content/de/story';
import { App } from './App';
import { Phone } from './Phone';
import { TerminalApp } from './apps/Terminal';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const css: string = readFileSync('src/ui/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rule = (sel: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((x) => x.trim() === sel)).map((m) => m[2]).join(' ');

/** Ende der Geschichte: letztes Overlay geschlossen. */
const finished = (): GameState => {
  const s = createReducer(BEATS)(playAll().find((x) => beatOf(x) === 'm4-neon')!, { type: 'closeOverlay', now: 1 });
  expect(storyFinished(s)).toBe(true);
  return s;
};

describe('F1 Prolog: „Auf der Teamseite prüfen“', () => {
  it.each(['Nyx', 'Nyx_offiziell'])('öffnet aus dem Chat mit %s den Handy-Browser mit der Teamseite', async (name) => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={{ ...atNyx({ effects: false }), newApps: [] }}>
        <Phone />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    await user.click(screen.getByRole('button', { name: new RegExp(`^${name}(,|$)`) }));
    await user.click(screen.getByRole('button', { name: /Profil/ }));
    await user.click(screen.getAllByRole('button', { name: /Teamseite/ })[0]);
    expect(screen.getByRole('table')).toHaveTextContent('NX-7-LUX');
    expect(loadLocal()!.flags).toContain('browser.visit:neon-team');
    // Zurück in den Chat: Der Prüfschritt ist weiter offen und beantwortbar.
    await user.click(screen.getByRole('button', { name: /Home|Start/ }));
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    expect(beatOf(loadLocal()!)).toBe('p5-nyx');
  });
});

describe('F5 Missionsauswahl aus dem laufenden Spiel', () => {
  it('am Ende: Aufgabe aufklappen → „Mission wählen“ → zurück ins Spiel, Spielstand unverändert', async () => {
    saveLocal(finished());
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    await user.click(screen.getByRole('button', { name: /^Aufgabe:/ }));
    const before = localStorage.getItem(STORAGE_KEY);
    await user.click(within(screen.getByRole('region', { name: 'Aufgabe' })).getByRole('button', { name: 'Mission wählen' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mission wählen' })).toBeInTheDocument();
    // Ersetzt wird erst nach der Bestätigung.
    await user.click(screen.getByRole('button', { name: /Mission 1: Der Test/ }));
    await user.click(within(screen.getByRole('dialog', { name: 'Mission starten?' })).getByRole('button', { name: 'Abbrechen' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
    await user.click(screen.getByRole('button', { name: 'Zurück zum Spiel' }));
    expect(screen.getByRole('list', { name: 'Apps' })).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
  });

  it('mitten im Spiel über die Einstellungen; in der Aufgabe steht der Knopf erst am Ende', async () => {
    saveLocal(missionStart());
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    await user.click(screen.getByRole('button', { name: /^Aufgabe:/ }));
    expect(screen.queryByRole('button', { name: 'Mission wählen' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Einstellungen' })).getByRole('button', { name: 'Mission wählen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('list', { name: 'Missionen' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Zurück zum Spiel' }));
    expect(screen.getByRole('list', { name: 'Apps' })).toBeInTheDocument();
  });
});

describe('F4/F6 Scrollen in Handbuch und Terminal (CSS, im Browser nachgemessen)', () => {
  it('Handbuch: Liste und Text scrollen getrennt, das Fenster selbst nicht', () => {
    for (const sel of ['.handbook-list', '.handbook-entry']) expect(rule(sel), sel).toMatch(/overflow:\s*auto/);
    expect(rule('.handbook')).toMatch(/grid-template-rows:\s*minmax\(0, 1fr\)/);
    expect(rule('.handbook-app')).toMatch(/flex:\s*1/);
  });

  it('Terminal: Abstand der Eingabezeile ist größer als ihr Fokusrahmen (2 px + 3 px)', () => {
    const margin = Number(/margin-top:\s*([\d.]+)rem/.exec(rule('.terminal > .terminal-in'))?.[1] ?? 0) * 16;
    const ring = rule('.terminal-in:focus-within');
    const width = Number(/outline:\s*(\d+)px/.exec(ring)![1]) + Number(/outline-offset:\s*(\d+)px/.exec(ring)![1]);
    expect(margin).toBeGreaterThan(width);
  });

  it('Terminal: nach neuer Ausgabe steht die Ausgabe ganz unten', async () => {
    const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(900);
    const user = userEvent.setup();
    render(
      <GameProvider initial={playAll().find((x) => beatOf(x) === 'm2-finden')!}>
        <TerminalApp />
      </GameProvider>,
    );
    screen.getByRole('log').scrollTop = 0;
    await user.type(screen.getByRole('textbox'), 'ls{Enter}');
    expect(screen.getByRole('log').scrollTop).toBe(900);
    height.mockRestore();
  });
});
