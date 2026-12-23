/** Symbolsatz (Capability `app-icons`, add-neon-optik 2.3/2.5, D1–D3, D8). */
import { render } from '@testing-library/react';
import { APPS } from '../engine/persistence';
import type { AppId, DeviceIconId } from '../engine/types';
import { AppIcon, DeviceIcon, UiIcon } from './AppIcon';
import { DEVICE_ICONS, ICONS, UI_ICONS, type UiIconName } from './icons';
import { ICON_GROUPS } from './theme';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

/** Alle App-IDs des Spiels: die gespeicherten plus das abgeleitete Lexikon. */
const ALL_APPS: AppId[] = [...APPS, 'lexikon', 'fernwartung', 'postfach'];
const UI_NAMES = Object.keys(UI_ICONS) as UiIconName[];
const DEVICE_NAMES = Object.keys(DEVICE_ICONS) as DeviceIconId[];
/** Emoji und Bildzeichen (Pfeile, Symbole, Dingbats, Piktogramme). */
const EMOJI = /[\u{2190}-\u{2BFF}\u{1F000}-\u{1FAFF}\u{FE0F}]/u;

function checkSvg(svg: SVGSVGElement | null) {
  expect(svg).not.toBeNull();
  expect(svg!.getAttribute('aria-hidden')).toBe('true');
  expect(svg!.getAttribute('focusable')).toBe('false');
  expect(svg!.getAttribute('viewBox')).toBe('0 0 24 24');
  expect(svg!.querySelector('title, text, image, use, foreignObject')).toBeNull();
  expect(svg!.textContent).toBe('');
  const markup = svg!.outerHTML;
  expect(markup).not.toMatch(EMOJI);
  expect(markup).not.toMatch(/href|url\(|https?:|\/\//);
  const g = svg!.querySelector('g')!;
  expect(g.getAttribute('fill')).toBe('none');
  expect(g.getAttribute('stroke')).toBe('currentColor');
  expect(g.getAttribute('stroke-width')).toBe('2');
  expect(g.getAttribute('stroke-linecap')).toBe('round');
  expect(svg!.querySelectorAll('path').length).toBeGreaterThan(0);
}

describe('Ein Symbol für jede App', () => {
  it('jede App-ID hat ein Symbol mit Farbgruppe (auch Passwort-Manager und Lexikon)', () => {
    expect(Object.keys(ICONS).sort()).toEqual([...ALL_APPS].sort());
    for (const app of ALL_APPS) expect(Object.keys(ICON_GROUPS), app).toContain(ICONS[app].group);
  });

  it('keine App „bericht“ mehr: das Blatt mit Haken ist nur Bediensymbol', () => {
    expect(Object.keys(ICONS)).not.toContain('bericht');
    expect(UI_NAMES).toContain('report');
  });

  it.each(ALL_APPS)('%s: Liniensymbol, dekorativ, ohne Text, Emoji oder Verweis', (app) => {
    const { container } = render(<AppIcon app={app} />);
    const svg = container.querySelector('svg');
    checkSvg(svg);
    expect(svg!.classList.contains('app-icon')).toBe(true);
    expect(svg!.classList.contains(`app-icon--${ICONS[app].group}`)).toBe(true);
    expect(svg!.classList.contains('app-icon--inline')).toBe(true);
    expect(svg!.dataset.icon).toBe(app);
  });

  it.each(UI_NAMES)('Bediensymbol %s: dekorativ, ohne Gruppe, ohne Text', (name) => {
    const { container } = render(<UiIcon name={name} />);
    const svg = container.querySelector('svg');
    checkSvg(svg);
    expect(svg!.getAttribute('class')).toBe('app-icon app-icon--ui');
  });

  it.each(DEVICE_NAMES)('Gerätebild %s: dekorativ, Textfarbe, gleiche Strichstärke wie alle', (name) => {
    const { container } = render(<DeviceIcon name={name} />);
    const svg = container.querySelector('svg');
    checkSvg(svg);
    expect(svg!.getAttribute('class')).toBe('app-icon app-icon--ui device-icon');
  });

  it('unbekannte App-ID: kein Symbol, kein Fehler (Review K3)', () => {
    const { container } = render(<AppIcon app={'gibtsnicht' as AppId} />);
    expect(container.innerHTML).toBe('');
  });

  it('Kachelgröße als eigene Klasse', () => {
    const { container } = render(<AppIcon app="mail" size="tile" />);
    expect(container.querySelector('svg')!.classList.contains('app-icon--tile')).toBe(true);
  });

  it('kein Motiv doppelt, nur Browser auf Smartphone und Notebook gleich', () => {
    const key = (paths: readonly string[]) => paths.join('|');
    const seen = new Map<string, string>();
    const all = [...DEVICE_NAMES.map((n) => [`device:${n}`, DEVICE_ICONS[n].paths] as const), ...ALL_APPS.map((a) => [a, ICONS[a].paths] as const), ...UI_NAMES.map((n) => [`ui:${n}`, UI_ICONS[n].paths] as const)];
    for (const [id, paths] of all) {
      const other = seen.get(key(paths));
      if (other) expect([other, id].sort(), `${other} = ${id}`).toEqual(['browser', 'phoneBrowser']);
      else seen.set(key(paths), id);
    }
    expect(key(ICONS.browser.paths)).toBe(key(ICONS.phoneBrowser.paths));
  });

  it('Pfade nur im 24er-Raster, ohne Fremdzeichen', () => {
    for (const def of [...Object.values(ICONS), ...Object.values(UI_ICONS), ...Object.values(DEVICE_ICONS)])
      for (const d of def.paths) {
        expect(d).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9.\s,-]+$/);
        for (const n of d.match(/-?\d*\.?\d+/g) ?? []) expect(Math.abs(Number(n))).toBeLessThanOrEqual(24);
      }
  });

  it('Symbolquellen ohne Adressen, Dateien oder Bibliotheken', () => {
    for (const f of ['src/ui/icons.ts', 'src/ui/AppIcon.tsx']) {
      const src: string = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/https?:\/\/|<img|url\(|\.svg['"]|lucide|fontawesome/i);
    }
  });
});
