/** Lesbarer Chat und eigener Avatar (chat-presentation, game-settings; design.md D19). */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider, useGame } from '../engine/GameContext';
import { ConvView } from './apps/Chat';
import { NameForm } from './NameForm';
import { SettingsButton } from './Settings';
import type { GameState } from '../engine/types';
import { playAll, beatOf } from '../test/story';
import { exportCode, importCode, restoreState, serialize } from '../engine/persistence';
import { createReducer, DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import { BEATS } from '../content/de/story';

const all = playAll({ effects: false });
const at = (id: string) => all.find((s) => beatOf(s) === id)!;
let live: GameState | null = null;
function Probe() {
  live = useGame().state;
  return null;
}
function setup(ui: ReactNode, state: GameState) {
  const user = userEvent.setup();
  const utils = render(
    <GameProvider initial={state}>
      {ui}
      <Probe />
    </GameProvider>,
  );
  return { user, ...utils };
}
const heads = () => [...document.querySelectorAll('.msg-head .msg-from')].map((e) => e.textContent);
const section = (name: RegExp) => screen.getByRole('heading', { name }).closest('.mission-group') as HTMLElement;
const isOpen = (g: Element) => g.querySelector('.mission-group-toggle')!.getAttribute('aria-expanded') === 'true';

describe('12.4 Chat-Verlauf', () => {
  it('zwei Nyx-Nachrichten hintereinander → ein Kopf, zwei sr-Namen', () => {
    // Prolog: Nyx schreibt mehrere Nachrichten am Stück, bevor eine Wahl kommt.
    const s = all.find((x) => x.messages.filter((m) => m.conv === 'nyx').length >= 2 && beatOf(x)?.startsWith('p'))!;
    setup(<ConvView conv="nyx" />, s);
    const nyx = s.messages.filter((m) => m.conv === 'nyx');
    const bubbles = [...document.querySelectorAll('.bubble.them:not(.typing)')];
    expect(bubbles).toHaveLength(nyx.length);
    for (const b of bubbles) expect(b.querySelector('.sr-only')).toHaveTextContent(/Nyx:/);
    expect(heads().filter((h) => h === 'Nyx').length).toBeLessThan(bubbles.length);
    expect(document.querySelector('.msg-head')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('.msg-head svg.avatar')).toHaveAttribute('aria-hidden', 'true');
  });

  it('Trennzeile „Tag n · hh:mm“ bei jedem Zeitwechsel, nur aus dem Inhalt', () => {
    setup(<ConvView conv="nyx" />, at('m2-finden'));
    const seps = [...document.querySelectorAll('.time-sep')].map((e) => e.textContent!);
    expect(seps).toContain('Tag 3 · 16:20');
    expect(seps.every((t) => /^Tag \d+ · \d\d:\d\d$/.test(t))).toBe(true);
    expect(new Set(seps).size).toBe(seps.length);
  });

  it('Mission 3: Prolog bis Mission 2 zu (mit Zahl), Mission 3 offen, Überschriften h3', () => {
    setup(<ConvView conv="nyx" />, at('m3-geraete'));
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles.map((t) => t!.replace(/ \(\d+\)$/, ''))).toEqual(['Prolog', 'Mission 1 · Der Test', 'Mission 2 · Unter der Oberfläche', 'Mission 3 · Wege durchs Netz']);
    expect(titles.every((t) => /\(\d+\)$/.test(t!))).toBe(true);
    // Echte Überschriften mit Knopf darin, kein <summary> (Review S5).
    expect(document.querySelector('details, summary')).toBeNull();
    expect(within(section(/^Prolog/)).getByRole('heading', { level: 3 }).querySelector('button[aria-expanded][aria-controls]')).not.toBeNull();
    expect(isOpen(section(/^Prolog/))).toBe(false);
    expect(isOpen(section(/^Mission 2/))).toBe(false);
    expect(isOpen(section(/^Mission 3/))).toBe(true);
  });

  it('offene Wahl liegt nie in einem zugeklappten Abschnitt', () => {
    for (const s of all.filter((_x, i) => i % 3 === 0)) {
      const open = s.messages.some((m) => m.conv === 'nyx' && m.choices && !s.chosen[m.id]);
      if (!open) continue;
      const { unmount } = setup(<ConvView conv="nyx" />, s);
      for (const b of document.querySelectorAll('.choices')) expect(isOpen(b.closest('.mission-group')!), beatOf(s)).toBe(true);
      unmount();
    }
  });

  it('Fake-Konto trägt Nyx-Avatar und Nyx-Farbe; nur Name und Prüfcode unterscheiden sich', async () => {
    const s = all.find((x) => x.messages.some((m) => m.conv === 'fake'))!;
    const { user } = setup(<ConvView conv="fake" />, s);
    const head = document.querySelector('.msg-head')!;
    expect(head.querySelector('path')!.getAttribute('d')).toBe(document.querySelector('.people-row path')!.getAttribute('d'));
    expect((head.querySelector('svg') as SVGElement).style.color).toBe('var(--c-p-nyx)');
    expect(head).toHaveTextContent('Nyx_offiziell');
    await user.click(screen.getByRole('button', { name: /Profil/ }));
    expect(screen.getByText(/Prüfcode/)).toBeInTheDocument();
  });
});

describe('12.5 Kopfzeile: wer ist im Chat', () => {
  it('Avatare und Namen dauerhaft; Kiwi prüfen öffnet neon-team', async () => {
    const s = at('m4-notiz');
    const opened: string[] = [];
    const { user } = setup(<ConvView conv="nyx" onLink={(p) => opened.push(p)} />, s);
    const row = screen.getByRole('button', { name: /Profil/ });
    expect(row).toHaveTextContent('Nyx');
    expect(row).toHaveTextContent('Kiwi');
    await user.click(row);
    await user.click(screen.getByRole('button', { name: 'Kiwi auf der Teamseite prüfen' }));
    expect(opened).toEqual(['neon-team']);
  });
});

describe('12.6 eigener Avatar und eigene Farbe', () => {
  it('Namenswahl: vorausgewählt Initiale und Minze; Pfeiltasten wählen den Avatar; Wahl wird übergeben', async () => {
    const user = userEvent.setup();
    const got: unknown[] = [];
    render(<NameForm submitLabel="Los" onSubmit={(n, look) => got.push([n, look])} />);
    const initial = screen.getByRole('radio', { name: /Initiale/ });
    expect(initial).toBeChecked();
    expect(screen.getByRole('radio', { name: /Minze/ })).toBeChecked();
    initial.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Blitz/ })).toBeChecked();
    await user.type(screen.getByRole('textbox'), 'Nova-Fuchs');
    await user.click(screen.getByRole('button', { name: 'Los' }));
    expect(got).toEqual([['Nova-Fuchs', { avatar: 'blitz', color: 'minze' }]]);
  });

  it('Einstellungen ändern die Farbe der eigenen Nachrichten sofort', async () => {
    const s = all.find((x) => x.messages.some((m) => m.conv === 'nyx' && x.chosen[m.id]) && beatOf(x) === 'm1-desktop') ?? all.find((x) => Object.keys(x.chosen).length > 0)!;
    const { user } = setup(
      <>
        <ConvView conv="nyx" />
        <SettingsButton />
      </>,
      s,
    );
    expect((document.querySelector('.msg-head.me svg') as SVGElement).style.color).toBe('var(--c-me-minze)');
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(within(screen.getByRole('radiogroup', { name: 'Wähl eine Farbe' })).getByRole('radio', { name: /Pink/ }));
    expect(live!.settings.color).toBe('pink');
    expect((document.querySelector('.msg-head.me svg') as SVGElement).style.color).toBe('var(--c-me-pink)');
  });

  it('Export/Import behält die Wahl; unbekannte ID → Standard', async () => {
    const s: GameState = { ...at('m2-finden'), settings: { ...at('m2-finden').settings, avatar: 'mond', color: 'oliv' } };
    const back = await importCode(await exportCode(s));
    expect(back.settings.avatar).toBe('mond');
    expect(back.settings.color).toBe('oliv');
    const raw = serialize(s) as unknown as { settings: Record<string, unknown> };
    const odd = restoreState({ ...raw, settings: { ...raw.settings, avatar: 'gesicht', color: '#ff0000' } }, 1);
    expect(odd.settings.avatar).toBe('initial');
    expect(odd.settings.color).toBe('minze');
  });

  it('Direkteinstieg ohne Wahl → Standard', () => {
    const s = createReducer(BEATS)(initialState(), { type: 'startMission', mission: 'm3', settings: DEFAULT_SETTINGS, name: 'Nova', now: 1 });
    expect(s.settings.avatar).toBe('initial');
    expect(s.settings.color).toBe('minze');
  });
});
