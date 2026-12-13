import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameProvider } from '../engine/GameContext';
import { readAllBut } from '../test/states';
import { playAll } from '../test/story';
import { DESKTOP_APPS, Desktop } from './Desktop';
import { ICONS } from './icons';
import { fitTaskbar } from './taskbarFit';

describe('Review S4/B1: Platzregel der Fensterknöpfe (fitTaskbar)', () => {
  const base = { iconWidth: 40, moreWidth: 48, gap: 6, activeIndex: -1 };
  it('passt alles mit Namen → unverändert', () => {
    expect(fitTaskbar({ ...base, available: 500, fullWidths: [100, 100, 100] })).toEqual({ compact: false, visible: [0, 1, 2], overflow: [] });
  });
  it('zu eng für Namen → nur Symbole, alle sichtbar', () => {
    expect(fitTaskbar({ ...base, available: 200, fullWidths: [100, 100, 100, 100] })).toEqual({ compact: true, visible: [0, 1, 2, 3], overflow: [] });
  });
  it('zu eng für alle Symbole → „+N“; das aktive Fenster bleibt sichtbar; nichts geht verloren', () => {
    const r = fitTaskbar({ ...base, available: 200, fullWidths: Array(10).fill(120), activeIndex: 8 });
    expect(r.compact).toBe(true);
    expect(r.visible).toContain(8);
    expect([...r.visible, ...r.overflow].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(r.visible.length * (40 + 6) + 48).toBeLessThanOrEqual(200);
  });
  it('unbekannte Breite (ohne Layout) → alles zeigen; mindestens ein Knopf bleibt', () => {
    expect(fitTaskbar({ ...base, available: 0, fullWidths: [100, 100] }).visible).toEqual([0, 1]);
    expect(fitTaskbar({ ...base, available: 10, fullWidths: [100, 100] }).visible).toHaveLength(1);
  });
});

describe('Review S4/B1: jedes offene Fenster ist über die Taskleiste erreichbar (enge Leiste, „Sehr groß“)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('Symbole, „+N“ mit Liste, Tastatur, Escape und Fokus-Rückkehr', async () => {
    // Enge Taskleiste wie bei 1024 × 768 und „Sehr groß“: 700 px, Knöpfe mit Namen 140 px, nur Symbol 40 px.
    const width = (el: HTMLElement) =>
      el.matches('.taskbar-measure > .taskbar-icon-only') ? 40
      : el.matches('.taskbar-measure > .taskbar-more') ? 48
      : el.matches('.taskbar-measure > *') ? 140
      : el.matches('.taskbar-identity') ? 200
      : el.matches('.taskbar-system') ? 60
      : 0;
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return width(this);
    });
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
      return this.matches('.taskbar') ? 700 : 0;
    });
    const states = playAll({ fontSize: 'sehrgross' });
    const user = userEvent.setup();
    render(
      <GameProvider initial={readAllBut(states[states.length - 1])}>
        <Desktop />
      </GameProvider>,
    );
    const icons = within(screen.getByRole('list', { name: 'Apps' })).getAllByRole('button');
    for (const icon of icons) await user.click(icon);
    const opened = screen.getAllByRole('region').filter((r) => r.classList.contains('window'));
    expect(opened.length).toBeGreaterThanOrEqual(10);
    const bar = screen.getByRole('navigation', { name: 'Offene Fenster' });
    expect(bar).toHaveClass('compact');
    const more = within(bar).getByRole('button', { name: /weitere Fenster$/ });
    const shown = within(bar).getAllByRole('button').filter((b) => b !== more).map((b) => b.getAttribute('aria-label'));
    // add-neon-optik (Review S3): Im Symbol-Modus trägt jeder Knopf das Linien-Symbol seiner App in Gruppenfarbe,
    // verborgen für Hilfstechnik; der Name bleibt der App-Name.
    const appOf = (label: string) => DESKTOP_APPS.find((a) => a.label === label)!.id;
    const symbolButtons = [...bar.querySelectorAll<HTMLElement>(':scope > .taskbar-win:not(.taskbar-more)')];
    expect(symbolButtons.length).toBeGreaterThan(0);
    for (const b of symbolButtons) {
      const label = b.getAttribute('aria-label')!;
      const svg = b.querySelector<SVGElement>('svg.app-icon')!;
      expect(svg.dataset.icon, label).toBe(appOf(label));
      expect(svg.classList.contains(`app-icon--${ICONS[appOf(label)].group}`), label).toBe(true);
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(b).toHaveAccessibleName(label);
    }
    // „+N“ öffnen (Tastatur), Fokus auf dem ersten Eintrag; Escape → Fokus zurück auf „+N“.
    more.focus();
    await user.keyboard('{Enter}');
    const menu = screen.getByRole('list', { name: 'Weitere Fenster' });
    const listed = within(menu).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? '');
    expect(within(menu).getAllByRole('button')[0]).toHaveFocus();
    // Liste „+N“: Symbol und Name je Eintrag (Review S3).
    for (const item of within(menu).getAllByRole('button')) {
      const label = item.getAttribute('aria-label')!;
      expect(item.querySelector<SVGElement>('svg.app-icon')!.dataset.icon, label).toBe(appOf(label));
      expect(item.textContent?.trim()).toBe(label);
    }
    const titles = opened.map((r) => within(r).getByRole('heading', { level: 2 }).textContent ?? '');
    for (const t of titles) expect([...shown, ...listed].some((n) => n === t || (n ?? '').length > 0 && t.startsWith(n ?? '')), t).toBe(true);
    expect(more).toHaveTextContent(`+${listed.length}`);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('list', { name: 'Weitere Fenster' })).toBeNull();
    expect(more).toHaveFocus();
    // Eintrag wählen → Fenster vorn, sein Knopf ist jetzt direkt sichtbar und aktiv.
    await user.keyboard('{Enter}');
    const pick = within(screen.getByRole('list', { name: 'Weitere Fenster' })).getAllByRole('button')[0];
    const name = pick.getAttribute('aria-label') ?? '';
    await user.keyboard('{Enter}');
    expect(within(bar).getByRole('button', { name })).toHaveAttribute('aria-current', 'true');
  });
});
