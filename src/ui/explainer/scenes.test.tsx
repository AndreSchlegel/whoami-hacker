/** Szenen der Erklärvideos (Task 2.4): reine Bilder aus `progress`, getestet bei 0, 0,5 und 1. */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BoardPicture, TerminalPicture, TreePicture } from '../../content/de/videos';
import { TerminalScene } from './TerminalScene';
import { BoardScene } from './BoardScene';
import { TreeScene, treePaths } from './TreeScene';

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

describe('TreeScene', () => {
  const nodes: TreePicture['nodes'] = [
    {
      name: '/',
      children: [
        {
          name: 'home',
          children: [{ name: 'kim', children: [{ name: 'Musik', children: [{ name: 'lied.mp3' }] }, { name: 'Schule', children: [] }, { name: 'witze.txt' }] }],
        },
      ],
    },
  ];
  const baum: TreePicture = { kind: 'tree', view: 'baum', nodes, open: ['/', '/home', '/home/kim', '/home/kim/Musik'], highlight: '/home/kim/Musik' };
  const schubladen: TreePicture = { kind: 'tree', view: 'schubladen', nodes, open: ['/', '/home', '/home/kim'], highlight: '/home/kim/Musik' };
  const visible = (el: Element, sel = 'text') => [...el.querySelectorAll(sel)].filter((t) => t.closest('[opacity="0"]') === null);
  const lit = (el: Element) => visible(el, '.is-path').length;

  it('Pfade aus den Namen: Wurzel „/“, darunter „/home“, „/home/kim“', () => {
    expect(treePaths('/home/kim/Musik')).toEqual(['/', '/home', '/home/kim', '/home/kim/Musik']);
    expect(treePaths('/')).toEqual(['/']);
  });

  it('Baum, progress 0: nur die Wurzel, nichts leuchtet', () => {
    const el = svg(<TreeScene picture={baum} progress={0} />);
    expect(visible(el).map((t) => t.textContent)).toEqual(['/']);
    expect(lit(el)).toBe(0);
  });

  it('Baum, progress 0,5: Zeilen kommen nacheinander dazu, der Pfad leuchtet noch nicht ganz', () => {
    const el = svg(<TreeScene picture={baum} progress={0.5} />);
    expect(visible(el).length).toBeGreaterThan(1);
    expect(el.querySelector('.video-tree-path')?.textContent ?? '').not.toBe('/home/kim/Musik');
  });

  it('Baum, progress 1: alle offenen Ordner mit Inhalt, Pfad ganz erleuchtet und als Text darunter', () => {
    const el = svg(<TreeScene picture={baum} progress={1} />);
    const names = visible(el).map((t) => t.textContent);
    for (const n of ['/', 'home', 'kim', 'Musik', 'lied.mp3', 'Schule', 'witze.txt']) expect(names).toContain(n);
    expect(el.querySelector('.video-tree-path')?.textContent).toBe('/home/kim/Musik');
    // Wurzel, home, kim, Musik leuchten (Namen), dazu die Linien dazwischen.
    expect([...el.querySelectorAll('text.is-path')].map((t) => t.textContent)).toEqual(['/', 'home', 'kim', 'Musik']);
    expect(el.querySelector('style, [style], image')).toBeNull();
  });

  it('Schubladen: Kästen in Kästen, der innerste zeigt seinen Inhalt als Schubladen und Dateien', () => {
    const start = svg(<TreeScene picture={schubladen} progress={0} />);
    expect(visible(start).map((t) => t.textContent)).toEqual(['/']);
    const end = svg(<TreeScene picture={schubladen} progress={1} />);
    expect(end.querySelectorAll('.video-drawer-frame')).toHaveLength(3);
    expect(end.querySelectorAll('.video-drawer')).toHaveLength(2);
    expect(end.querySelectorAll('.video-file')).toHaveLength(1);
    expect(visible(end).map((t) => t.textContent)).toEqual(['/', 'home', 'kim', 'Musik', 'Schule', 'witze.txt', '/home/kim/Musik']);
    expect([...end.querySelectorAll('.is-path')].length).toBe(4);
  });

  it('läuft monoton und ruhig: nie weniger sichtbar, kein Element verschwindet', () => {
    for (const pic of [baum, schubladen]) {
      let last = 0;
      for (let p = 0; p <= 1.0001; p += 0.05) {
        const { container, unmount } = render(
          <svg>
            <TreeScene picture={pic} progress={Math.min(1, p)} />
          </svg>,
        );
        const n = visible(container).length + lit(container);
        expect(n, `${pic.view} p=${p}`).toBeGreaterThanOrEqual(last);
        last = n;
        unmount();
      }
    }
  });
});
