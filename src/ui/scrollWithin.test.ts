// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { revealWithin, scrollWithin } from './scrollWithin';

describe('Befund Selbsttest: Begriff-Sprung verschiebt nicht den Desktop', () => {
  it('scrollt nur den nächsten scrollbaren Vorfahren, nicht die äußeren Rahmen', () => {
    const desktop = document.createElement('div');
    desktop.style.overflowY = 'hidden';
    const body = document.createElement('div');
    body.style.overflowY = 'auto';
    const wrap = document.createElement('div');
    const target = document.createElement('section');
    wrap.append(target); body.append(wrap); desktop.append(body); document.body.append(desktop);
    const outer = vi.fn(); const inner = vi.fn();
    desktop.scrollTo = outer as never; body.scrollTo = inner as never;
    target.getBoundingClientRect = () => ({ top: 500 }) as DOMRect;
    body.getBoundingClientRect = () => ({ top: 100 }) as DOMRect;
    Object.defineProperty(body, 'scrollHeight', { value: 2000 });
    Object.defineProperty(body, 'clientHeight', { value: 400 });
    Object.defineProperty(body, 'clientTop', { value: 2 });
    target.style.scrollMarginTop = '8px';
    body.scrollTop = 20;
    scrollWithin(target, false);
    expect(inner).toHaveBeenCalledWith({ top: 410, behavior: 'auto' });
    scrollWithin(target, true);
    expect(inner).toHaveBeenLastCalledWith({ top: 410, behavior: 'smooth' });
    expect(outer).not.toHaveBeenCalled();
    desktop.remove();
  });

  it('ein Container ohne Überlauf wird übersprungen', () => {
    const outerBox = document.createElement('div'); outerBox.style.overflowY = 'auto';
    const innerBox = document.createElement('div'); innerBox.style.overflowY = 'auto';
    const target = document.createElement('div');
    innerBox.append(target); outerBox.append(innerBox); document.body.append(outerBox);
    Object.defineProperty(outerBox, 'scrollHeight', { value: 900 });
    Object.defineProperty(outerBox, 'clientHeight', { value: 300 });
    const o = vi.fn(); const i = vi.fn();
    outerBox.scrollTo = o as never; innerBox.scrollTo = i as never;
    scrollWithin(target, false);
    expect(i).not.toHaveBeenCalled();
    expect(o).toHaveBeenCalled();
    outerBox.remove();
  });

  it('ohne scrollbaren Vorfahren passiert nichts', () => {
    const el = document.createElement('div');
    document.body.append(el);
    expect(() => scrollWithin(el, true)).not.toThrow();
    el.remove();
  });

  it('Spielrahmen sind per „overflow: clip“ gegen programmatisches Scrollen gesperrt', () => {
    const css: string = readFileSync('src/ui/styles.css', 'utf8');
    for (const sel of ['.game {', '.desktop {', '.notebook.desktop-mode {', '.notebook-screen.contained {']) {
      const rule = css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)));
      expect(rule, sel).toContain('overflow: clip');
    }
  });
});

describe('Spieletest F3: Rückmeldung in Sicht holen', () => {
  /** Kasten mit Sichtfenster 100–500 und einem Element von `top` bis `bottom`. */
  function reveal(top: number, bottom: number) {
    const box = document.createElement('div');
    box.style.overflowY = 'auto';
    const el = document.createElement('p');
    box.append(el);
    document.body.append(box);
    Object.defineProperty(box, 'scrollHeight', { value: 2000 });
    Object.defineProperty(box, 'clientHeight', { value: 400 });
    box.getBoundingClientRect = () => ({ top: 100 }) as DOMRect;
    el.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
    box.scrollTop = 300;
    revealWithin(el);
    box.remove();
    return box.scrollTop;
  }
  it('schon sichtbar: kein Scrollen', () => expect(reveal(200, 260)).toBe(300));
  it('unterhalb: nur so weit wie nötig', () => expect(reveal(480, 540)).toBe(300 + 48));
  it('oberhalb: Anfang in Sicht', () => expect(reveal(50, 90)).toBe(300 - 58));
  it('höher als der Kasten: Anfang steht oben', () => expect(reveal(300, 1200)).toBe(300 + 192));
});
