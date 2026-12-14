/** Logo „whoami: Hacker“ (docs/design/logo-vorschlag.md): Startseite, Elternseite, Favicon, Glow statt Glitch. */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider } from '../engine/GameContext';
import { App } from './App';
import { LogoLockup, Wordmark } from './GameLogo';
import { GLYPHS, LOCKUP, WORDMARK } from './logo';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { existsSync, readFileSync } from 'node:fs';

const css: string = readFileSync('src/ui/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function start() {
  const user = userEvent.setup();
  render(
    <GameProvider>
      <App />
    </GameProvider>,
  );
  return user;
}

describe('Logo auf der Startseite (Variante A)', () => {
  it('h1 heißt weiterhin „whoami: Hacker“, das SVG ist Zierde', () => {
    start();
    const h1 = screen.getByRole('heading', { level: 1, name: 'whoami: Hacker' });
    const svg = h1.querySelector('svg[data-logo="wordmark"]');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    // Kein Glitch mehr am Titel
    expect(h1).not.toHaveClass('glitch');
    expect(h1).not.toHaveAttribute('data-text');
  });

  it('Wortmarke glüht auf und hat einen Cursor; Schein, Röhre und Kern sind getrennte Ebenen', () => {
    const { container } = render(<Wordmark />);
    expect(container.querySelectorAll('.wh-logo-on-1').length).toBe(1);
    expect(container.querySelectorAll('.wh-logo-on-2').length).toBe(2);
    expect(container.querySelectorAll('.wh-logo-cursor')).toHaveLength(1);
    expect(container.querySelector('.wh-logo-glow')?.getAttribute('filter')).toMatch(/^url\(#wh-logo-[\w-]+-blur\)$/);
    expect(container.querySelectorAll('.wh-logo-core').length).toBe(2);
  });
});

describe('Logo auf der Elternseite (Variante B)', () => {
  it('steht klein oben im Dialog, aria-hidden und ohne Animation', async () => {
    const user = start();
    await user.click(screen.getByRole('button', { name: 'Für Erwachsene' }));
    const dialog = screen.getByRole('dialog');
    const svg = dialog.querySelector('svg[data-logo="lockup"]');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg!.querySelector('.wh-logo-on-1, .wh-logo-on-2, .wh-logo-cursor')).toBeNull();
    // Das Logo ändert den Namen des Dialogs nicht
    expect(within(dialog).getAllByRole('heading')[0]).not.toContainElement(svg as HTMLElement);
  });
});

describe('Logo: nur eigene Mittel, CSP-tauglich', () => {
  it('kein style-Attribut, kein <style>, keine Verweise außer der eigenen Filter-ID', () => {
    const { container } = render(
      <>
        <Wordmark />
        <LogoLockup />
      </>,
    );
    const html = container.innerHTML;
    expect(html).not.toMatch(/style=|<style|<text|<image|https?:|xlink/);
    // Zwei Instanzen, zwei verschiedene Filter (gleiche IDs würden sich gegenseitig verdecken)
    const ids = [...container.querySelectorAll('filter')].map((f) => f.id);
    expect(new Set(ids).size).toBe(2);
  });

  it('Pfaddaten sind reine Pfadbefehle', () => {
    const all = [
      ...Object.values(GLYPHS).flatMap((g) => g.d),
      ...[WORDMARK, LOCKUP].flatMap((l) => l.parts.flatMap((p) => p.paths.map((x) => x.d))),
    ];
    for (const d of all) expect(d).toMatch(/^[MmLlHhVvAaCcSsZz0-9 .,-]+$/);
  });
});

describe('Logo-Animation: Neon-Glow statt Glitch', () => {
  const logoRules = [...css.matchAll(/([^{}]*\.wh-logo[^{}]*)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const);

  it('keine Stufen- oder Sprunganimation und nichts schneller als 1,2 s (weit unter 3 Hz)', () => {
    const anims = logoRules.filter(([, decl]) => /animation:/.test(decl) && !/animation: none/.test(decl));
    expect(anims.length).toBeGreaterThanOrEqual(3);
    for (const [sel, decl] of anims) {
      expect(decl, sel).not.toMatch(/steps\(/);
      const durations = [...decl.matchAll(/wh-logo-[\w-]+ (\d+(?:\.\d+)?)s/g)].map((m) => Number(m[1]));
      expect(durations.length, sel).toBeGreaterThan(0);
      for (const d of durations) expect(d, sel).toBeGreaterThanOrEqual(1.2);
    }
    expect(css).not.toMatch(/@keyframes wh-logo[\w-]*\s*\{[^}]*(clip-path|transform)/);
  });

  it('Bewegung reduzieren hält jede Logo-Animation an', () => {
    const media = /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.wh-logo, \.wh-logo \* \{ animation: none !important; \}\s*\}/;
    expect(css).toMatch(media);
  });

  it('Effekte aus: kein Schein (Regel N3)', () => {
    expect(css).toMatch(/\.no-effects \.wh-logo-glow \{ display: none; \}/);
  });

  it('der alte Titel-Stil ist entfernt; .glitch bleibt nur für das Hack-Banner', () => {
    expect(css).not.toMatch(/(^|\n)\.title \{/);
    const tsx: string = readFileSync('src/ui/StartScreen.tsx', 'utf8');
    expect(tsx).not.toMatch(/glitch/);
  });
});

describe('Favicon (Variante C)', () => {
  it('public/favicon.svg ist statisch und ohne Verweise', () => {
    expect(existsSync('public/favicon.svg')).toBe(true);
    const svg: string = readFileSync('public/favicon.svg', 'utf8');
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"/);
    expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', '')).not.toMatch(/<style|<script|<animate|<image|<text|href|https?:|url\(|@import/);
  });

  it('index.html verlinkt es relativ zur Basis (Pages-Unterordner)', () => {
    const html: string = readFileSync('index.html', 'utf8');
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />');
  });
});
