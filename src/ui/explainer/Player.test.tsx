/**
 * Player der Erklärvideos (explainer-videos, design.md D12, Task 2.5): nie von selbst, Pause jederzeit und automatisch,
 * Sprünge, Wiederholen, Untertitel unter der Bühne, Ansage nur beim Blättern, Abschrift, Bildfolge ohne Bewegung.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameProvider } from '../../engine/GameContext';
import type { GameState, Style } from '../../engine/types';
import type { VideoDef } from '../../content/de/videos';
import { atTerminal } from '../../test/states';
import { Player } from './Player';

const VIDEO: VideoDef = {
  id: 'terminal',
  title: 'Testvideo',
  handbook: 'terminal',
  concept: 'Ein Testkonzept für den Player.',
  metaphors: [],
  scenes: [
    { id: 'a', role: 'konzept', durationMs: 4000, caption: { user: 'Erste Szene kurz.', admin: 'Erste Szene.' }, picture: { kind: 'board', lines: ['Tafel eins'] } },
    { id: 'b', role: 'hinkt', durationMs: 3000, caption: 'Zweite Szene.', picture: { kind: 'terminal', lines: [{ input: 'whoami', output: ['gast'] }] } },
    { id: 'c', role: 'spiel', durationMs: 5000, caption: 'Dritte Szene.', picture: { kind: 'board', lines: ['Tafel drei'] } },
  ],
};

const state = (effects: boolean, style: Style = 'admin'): GameState => {
  const s = atTerminal();
  return { ...s, settings: { ...s.settings, effects, style } };
};
function setup(effects = true, style: Style = 'admin', props: Partial<Parameters<typeof Player>[0]> = {}) {
  return render(
    <GameProvider initial={state(effects, style)}>
      <Player video={VIDEO} {...props} />
    </GameProvider>,
  );
}
const btn = (name: string | RegExp) => screen.getByRole('button', { name });
const status = () => document.querySelector('.video-status')?.textContent ?? '';
const caption = () => document.querySelector('.video-caption')?.textContent ?? '';
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Öffnen und Abspielen', () => {
  it('zeigt Standbild, ersten Untertitel und „Abspielen“, und nichts bewegt sich', () => {
    setup();
    expect(btn('Abspielen')).toBeInTheDocument();
    expect(caption()).toBe('Erste Szene.');
    expect(status()).toBe('Szene 1 von 3 · 0:00 / 0:12');
    tick(5000);
    expect(status()).toBe('Szene 1 von 3 · 0:00 / 0:12');
    expect(caption()).toBe('Erste Szene.');
  });

  it('Knöpfe sind echte Schaltflächen in fester Reihenfolge, „Wiederholen“ immer dabei', () => {
    setup();
    const group = screen.getByRole('group', { name: 'Erklärvideo „Testvideo“' });
    const names = within(group)
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(names).toEqual(['Zurück', 'Abspielen', 'Weiter', 'Wiederholen']);
    for (const b of within(group).getAllByRole('button')) expect(b.tagName).toBe('BUTTON');
  });

  it('läuft nach „Abspielen“, Untertitel und Szene passen zur Zeit', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    expect(btn('Pause')).toBeInTheDocument();
    tick(5000);
    expect(status()).toMatch(/^Szene 2 von 3 · 0:0[45] \/ 0:12$/);
    expect(caption()).toBe('Zweite Szene.');
  });

  it('Pause hält Bild, Untertitel und Zeit an; weiter nur per Knopf', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    tick(8000);
    fireEvent.click(btn('Pause'));
    const before = status();
    tick(10_000);
    expect(status()).toBe(before);
    expect(caption()).toBe('Dritte Szene.');
    expect(btn('Abspielen')).toBeInTheDocument();
  });

  it('hält am Ende auf dem letzten Bild an, ohne Vorschlag und ohne Countdown', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    tick(20_000);
    expect(status()).toBe('Szene 3 von 3 · 0:12 / 0:12');
    expect(caption()).toBe('Dritte Szene.');
    expect(btn('Abspielen')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/nächste|Nochmal\?|gleich geht/i);
  });

  it('Wiederholen am Ende: zurück an den Anfang und läuft los', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    tick(20_000);
    fireEvent.click(btn('Wiederholen'));
    expect(caption()).toBe('Erste Szene.');
    expect(btn('Pause')).toBeInTheDocument();
    tick(1100);
    expect(status()).toBe('Szene 1 von 3 · 0:01 / 0:12');
  });

  it('Weiter springt an den Anfang der nächsten Szene und behält den Abspielzustand; Ansage nur beim Blättern', () => {
    setup();
    const live = document.querySelector('.video-announce') as HTMLElement;
    expect(live).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(btn('Abspielen'));
    tick(5000);
    // Beim Abspielen wird nichts angesagt.
    expect(live.textContent).toBe('');
    fireEvent.click(btn('Weiter'));
    expect(status()).toBe('Szene 3 von 3 · 0:07 / 0:12');
    expect(caption()).toBe('Dritte Szene.');
    expect(btn('Pause')).toBeInTheDocument();
    expect(live.textContent).toContain('Dritte Szene.');
    fireEvent.click(btn('Zurück'));
    expect(status()).toBe('Szene 2 von 3 · 0:04 / 0:12');
    expect(live.textContent).toContain('Zweite Szene.');
    // Der Untertitel selbst ist nicht live (keine Dauer-Ansagen).
    expect(document.querySelector('.video-caption')).not.toHaveAttribute('aria-live');
  });

  it('Weiter in der letzten und Zurück in der ersten Szene sind gesperrt, bleiben aber fokussierbar', () => {
    setup();
    expect(btn('Zurück')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(btn('Zurück'));
    expect(status()).toMatch(/^Szene 1/);
    fireEvent.click(btn('Weiter'));
    fireEvent.click(btn('Weiter'));
    expect(btn('Weiter')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(btn('Weiter'));
    expect(status()).toMatch(/^Szene 3/);
  });

  it('mehrere Klicks auf „Weiter“ vor dem nächsten Rendern zählen jeder einzeln', () => {
    setup();
    const next = btn('Weiter');
    act(() => {
      next.click();
      next.click();
    });
    expect(status()).toBe('Szene 3 von 3 · 0:07 / 0:12');
  });

  it('nur beim Abspielen trägt der Player is-playing (Cursor blinkt sonst nicht, WCAG 2.2.2)', () => {
    setup();
    const player = document.querySelector('.video-player') as HTMLElement;
    expect(player).not.toHaveClass('is-playing');
    fireEvent.click(btn('Abspielen'));
    expect(player).toHaveClass('is-playing');
    fireEvent.click(btn('Pause'));
    expect(player).not.toHaveClass('is-playing');
    fireEvent.click(btn('Abspielen'));
    tick(20_000);
    expect(player).not.toHaveClass('is-playing');
  });

  it('Abspielen scrollt Bühne, Untertitel und Steuerung zusammen in Sicht (ohne die Abschrift)', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    setup();
    fireEvent.click(btn('Abspielen'));
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    expect(scroll.mock.contexts.at(-1)).toBe(document.querySelector('.video-main'));
  });

  it('dieselbe Ansage zweimal wird erneut angesagt (Inhalt ändert sich)', () => {
    setup(false);
    const live = document.querySelector('.video-announce') as HTMLElement;
    fireEvent.click(btn('Wiederholen'));
    const first = live.textContent;
    fireEvent.click(btn('Wiederholen'));
    expect(live.textContent?.trim()).toBe('Erste Szene.');
    expect(live.textContent).not.toBe(first);
  });

  it('keine globalen Tastenkürzel: Leertaste im Dokument startet nichts', () => {
    setup();
    fireEvent.keyDown(document.body, { key: ' ' });
    fireEvent.keyDown(document.body, { key: 'k' });
    tick(2000);
    expect(status()).toBe('Szene 1 von 3 · 0:00 / 0:12');
  });
});

describe('Automatische Pause', () => {
  it('verborgener Tab pausiert, zurück im Tab bleibt pausiert', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    tick(1000);
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    hidden.mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const at = status();
    tick(5000);
    expect(status()).toBe(at);
    expect(btn('Abspielen')).toBeInTheDocument();
    hidden.mockRestore();
  });

  it('Fensterwechsel (Browserfenster verliert den Fokus) pausiert', () => {
    setup();
    fireEvent.click(btn('Abspielen'));
    tick(1000);
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    const at = status();
    tick(5000);
    expect(status()).toBe(at);
  });

  it('Schließen (Unmount) hält die Uhr an', () => {
    const r = setup();
    fireEvent.click(btn('Abspielen'));
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');
    r.unmount();
    expect(cancel).toHaveBeenCalled();
    tick(5000);
  });

  it('inaktiv (Handbuch minimiert oder hinten) pausiert', () => {
    const r = render(
      <GameProvider initial={state(true)}>
        <Player video={VIDEO} active />
      </GameProvider>,
    );
    fireEvent.click(btn('Abspielen'));
    tick(1000);
    r.rerender(
      <GameProvider initial={state(true)}>
        <Player video={VIDEO} active={false} />
      </GameProvider>,
    );
    expect(btn('Abspielen')).toBeInTheDocument();
  });
});

describe('Untertitel, Abschrift, Barrierefreiheit', () => {
  it('Bühne ist ausgeblendet, Untertitel stehen darunter als Text', () => {
    setup();
    const stage = document.querySelector('.video-stage') as Element;
    expect(stage).toHaveAttribute('aria-hidden', 'true');
    const cap = document.querySelector('.video-caption') as Element;
    expect(stage.compareDocumentPosition(cap) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(stage.contains(cap)).toBe(false);
  });

  it('Untertitel nach Stil (user kurz)', () => {
    setup(true, 'user');
    expect(caption()).toBe('Erste Szene kurz.');
  });

  it('„Alles als Text“ zeigt alle Untertitel als Liste, ohne dass das Video läuft', () => {
    setup();
    const details = screen.getByText('Alles als Text').closest('details') as HTMLElement;
    const items = within(details)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(items).toEqual(['Erste Szene.', 'Zweite Szene.', 'Dritte Szene.']);
  });

  it('kein <style> und keine style-Attribute im Player', () => {
    const { container } = setup();
    fireEvent.click(btn('Abspielen'));
    tick(5000);
    expect(container.querySelector('style, [style]')).toBeNull();
  });

  it('focusPlay setzt den Fokus auf „Abspielen“, scrollt den Player in Sicht, startet aber nichts', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    setup(true, 'admin', { focusPlay: true });
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    expect(btn('Abspielen')).toHaveFocus();
    tick(3000);
    expect(status()).toBe('Szene 1 von 3 · 0:00 / 0:12');
  });
});

describe('Bildfolge ohne Bewegung', () => {
  it('Effekte aus: Szene 1 als Endbild mit Untertitel, „Weiter“, Hinweis, kein „Abspielen“', () => {
    setup(false);
    expect(screen.queryByRole('button', { name: 'Abspielen' })).toBeNull();
    expect(screen.getByText(/Bildfolge, weil die Effekte aus sind/)).toBeInTheDocument();
    expect(caption()).toBe('Erste Szene.');
    expect(status()).toBe('Szene 1 von 3');
    tick(10_000);
    expect(status()).toBe('Szene 1 von 3');
    fireEvent.click(btn('Weiter'));
    expect(caption()).toBe('Zweite Szene.');
    // Endbild: die ganze Terminal-Zeile samt Ausgabe.
    expect(document.querySelector('.video-stage')?.textContent).toContain('gast');
    expect(document.querySelector('.video-announce')?.textContent).toContain('Zweite Szene.');
    fireEvent.click(btn('Wiederholen'));
    expect(caption()).toBe('Erste Szene.');
    act(() => {
      btn('Weiter').click();
      btn('Weiter').click();
    });
    expect(caption()).toBe('Dritte Szene.');
  });

  it('focusPlay setzt den Fokus in der Bildfolge auf „Weiter“', () => {
    setup(false, 'admin', { focusPlay: true });
    expect(btn('Weiter')).toHaveFocus();
  });

  it('„Bewegung reduzieren“ im System: Bildfolge mit eigenem Hinweis', () => {
    vi.stubGlobal(
      'matchMedia',
      (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
    );
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    setup(true, 'admin', { focusPlay: true });
    expect(screen.queryByRole('button', { name: 'Abspielen' })).toBeNull();
    expect(screen.getByText(/Bildfolge, weil auf deinem Gerät „Bewegung reduzieren“ an ist/)).toBeInTheDocument();
    // Bei reduzierter Bewegung wird nicht gescrollt.
    expect(scroll).not.toHaveBeenCalled();
  });
});
