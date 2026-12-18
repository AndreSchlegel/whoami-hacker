/** Szenen der Erklärvideos (Task 2.4): reine Bilder aus `progress`, getestet bei 0, 0,5 und 1. */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BoardPicture, TerminalPicture } from '../../content/de/videos';
import { TerminalScene } from './TerminalScene';
import { BoardScene } from './BoardScene';

const term: TerminalPicture = {
  kind: 'terminal',
  lines: [
    { input: 'wh', complete: 'oami', output: ['gast'] },
    { input: 'whoami', recall: true, output: ['gast'] },
  ],
};

function svg(node: React.ReactNode) {
  const { container } = render(<svg viewBox="0 0 400 225">{node}</svg>);
  return container.querySelector('svg') as SVGSVGElement;
}
const text = (el: Element) => [...el.querySelectorAll('text')].map((t) => t.textContent ?? '').join('\n');

describe('TerminalScene', () => {
  it('progress 0: nur der Prompt mit Cursor, nichts getippt', () => {
    const el = svg(<TerminalScene picture={term} progress={0} />);
    expect(text(el)).toMatch(/^~\$\s*$/m);
    expect(text(el)).not.toMatch(/wh|gast/);
    expect(el.querySelectorAll('.video-cursor')).toHaveLength(1);
  });

  it('progress 0,5: mittendrin, die erste Zeile ist (teilweise) getippt, die zweite noch nicht fertig', () => {
    const el = svg(<TerminalScene picture={term} progress={0.5} />);
    expect(text(el)).toMatch(/~\$ wh/);
    expect(text(el).match(/gast/g)?.length ?? 0).toBeLessThan(2);
  });

  it('progress 1: Endbild mit Ergänzung, zurückgeholtem Befehl, Ausgaben und neuem leeren Prompt', () => {
    const el = svg(<TerminalScene picture={term} progress={1} />);
    const t = text(el);
    expect(t.match(/~\$ whoami/g)).toHaveLength(2);
    expect(t.match(/gast/g)).toHaveLength(2);
    // Die Tasten stehen als Hinweis neben der Eingabe, damit man sieht, wie die Zeile entstand.
    expect(t).toContain('Tab');
    expect(t).toContain('↑');
    expect(el.querySelectorAll('.video-cursor')).toHaveLength(1);
  });

  it('läuft monoton: mehr Fortschritt, nie weniger Text', () => {
    let last = 0;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const { container, unmount } = render(
        <svg>
          <TerminalScene picture={term} progress={Math.min(1, p)} />
        </svg>,
      );
      const len = text(container).replace(/Tab|↑/g, '').length;
      expect(len, `p=${p}`).toBeGreaterThanOrEqual(last);
      last = len;
      unmount();
    }
  });

  it('kein Name, kein Avatar, keine Inline-Styles', () => {
    const el = svg(<TerminalScene picture={term} progress={1} />);
    expect(text(el)).not.toMatch(/@/);
    expect(el.querySelector('image, style, [style]')).toBeNull();
  });
});

describe('BoardScene', () => {
  const board: BoardPicture = { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Zeile zwei', 'Zeile drei'], icon: 'eis' };

  it('progress 0: nur die Überschrift', () => {
    const el = svg(<BoardScene picture={board} progress={0} />);
    const visible = [...el.querySelectorAll('text')].filter((t) => t.getAttribute('opacity') !== '0');
    expect(visible.map((t) => t.textContent)).toEqual(['Wo der Vergleich hinkt']);
  });

  it('progress 0,5 und 1: Zeilen kommen ruhig dazu, am Ende ist alles da', () => {
    const half = svg(<BoardScene picture={board} progress={0.5} />);
    const shown = (el: Element) => [...el.querySelectorAll('text')].filter((t) => t.getAttribute('opacity') !== '0').length;
    expect(shown(half)).toBeGreaterThanOrEqual(2);
    const end = svg(<BoardScene picture={board} progress={1} />);
    expect(shown(end)).toBe(3);
    expect(end.querySelector('.video-icon')).not.toBeNull();
    expect(end.querySelector('style, [style]')).toBeNull();
  });
});
