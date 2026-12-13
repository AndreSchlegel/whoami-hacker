import { act as rtlAct, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { GameProvider, useGame } from '../engine/GameContext';
import { loadLocal } from '../engine/persistence';
import type { GameState, Settings } from '../engine/types';
import { App } from './App';
import { Desktop } from './Desktop';
import { SettingsButton } from './Settings';
import { DesktopBackground } from './DesktopBackground';
import { resetSaverLevel, setSaverLevel } from './backgroundStatus';
import { colors, contrastRatio } from './theme';
import { atAbschluss, beforeDesktop, desktopStart, missionStart, phoneStart } from '../test/states';

// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const css: string = readFileSync('src/ui/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

let current: GameState;
let gameAct: ReturnType<typeof useGame>['act'];
function Probe() {
  const g = useGame();
  current = g.state;
  gameAct = g.act;
  return null;
}

function setup(ui: ReactNode, state: GameState) {
  const user = userEvent.setup();
  const utils = render(
    <GameProvider initial={state}>
      <Probe />
      {ui}
    </GameProvider>,
  );
  return { user, ...utils };
}

async function playApp(state: GameState) {
  const r = setup(<App />, state);
  await r.user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
  return r;
}

const settings = (s: GameState, patch: Partial<Settings>): GameState => ({ ...s, settings: { ...s.settings, ...patch } });

// ── Gemockter 2D-Kontext und requestAnimationFrame ─────────────────────────

interface Ctx2D {
  calls: string[];
  frames: number;
}

function mockCanvas(available = true): Ctx2D {
  const log: Ctx2D = { calls: [], frames: 0 };
  const ctx = new Proxy(
    {},
    {
      get(_t, prop: string) {
        if (prop === 'canvas') return undefined;
        if (prop === 'createLinearGradient') return () => ({ addColorStop: () => {} });
        return (..._args: unknown[]) => {
          log.calls.push(prop);
          if (prop === 'clearRect') log.frames++;
        };
      },
      set: () => true,
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => (available ? ctx : null)) as never);
  return log;
}

let rafQueue: Array<(t: number) => void> = [];
function mockRaf() {
  rafQueue = [];
  vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => {
    rafQueue.push(cb);
    return rafQueue.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    rafQueue = [];
  });
}
/** Spielt `ms` Millisekunden mit 60 Hz ab. */
function runFrames(ms: number, from = 0) {
  for (let t = from; t <= from + ms; t += 1000 / 60) {
    const q = rafQueue;
    rafQueue = [];
    rtlAct(() => q.forEach((cb) => cb(t)));
  }
}

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
}

beforeEach(() => {
  resetSaverLevel();
  setHidden(false);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  setHidden(false);
});

// ── 5.1 Layout in Container-Einheiten ──────────────────────────────────────

describe('Notebook-Layout (Container-Einheiten)', () => {
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const);
  const desktopRules = rules.filter(([sel]) => /\.desktop|\.window|\.taskbar|\.hint-|\.tip|\.toast|\.settings-btn|\.notebook/.test(sel));

  it('Desktop-, Fenster-, Symbol- und Taskleisten-Regeln nutzen kein vh/vw, sondern die Display-Maße', () => {
    expect(desktopRules.length).toBeGreaterThan(10);
    for (const [sel, body] of desktopRules) {
      // Erlaubt sind nur die Fallback-Definitionen der Display-Maße.
      const cleaned = body.replace(/--d[wh]:\s*100v[wh]/g, '');
      // Ausnahme: Höhe des äußeren Notebooks und Viewport-Fallback ohne Container-Unterstützung.
      if (/^\.notebook\.desktop-mode$/.test(sel)) continue;
      expect(cleaned, sel).not.toMatch(/\d(v[wh]|dv[wh])\b/);
    }
    for (const sel of ['.desktop', '.desktop-icons', '.window']) {
      const body = rules.filter(([s]) => s === sel).map(([, b]) => b).join(';');
      expect(body, sel).toMatch(/var\(--d[wh]\)/);
    }
  });

  it('Display-Maße: Fallback in vw/vh, mit Unterstützung in cqw/cqh', () => {
    expect(css).toMatch(/\.game\s*\{[^}]*--dw:\s*100vw[^}]*--dh:\s*100vh/);
    expect(css).toMatch(/@supports \(container-type: size\)\s*\{[^@]*--dw:\s*100cqw;\s*--dh:\s*100cqh/);
  });

  it('das Display ist ein Container mit contain: layout paint', () => {
    const screenRule = rules.find(([sel]) => sel === '.notebook-screen.contained')!;
    expect(screenRule[1]).toMatch(/container-type:\s*size/);
    expect(screenRule[1]).toMatch(/contain:\s*layout paint/);
  });

  // add-neon-optik 5.1: bewusst umgestellt. Statt fester px-Werte werden die Variablen des Rahmens gelesen und die
  // Displaygröße für typische Bildschirme gerechnet (D7, Entscheidung N4).
  describe('Rahmenmaße aus den Variablen (add-neon-optik D7)', () => {
    type Frame = { gap: (w: number, h: number) => number; bottom: (w: number, h: number) => number; bezel: number; chin: number; base: number };
    const vars = (body: string) => Object.fromEntries([...body.matchAll(/(--nb-[a-z]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
    const px = (v: string) => {
      const m = /^(\d+(?:\.\d+)?)px$/.exec(v);
      expect(m, v).not.toBeNull();
      return Number(m![1]);
    };
    /** `clamp(Apx, Bvmin, Cpx)` oder `Npx` als Funktion der Fenstergröße. */
    const length = (v: string) => {
      const c = /^clamp\((\d+(?:\.\d+)?)px,\s*(\d+(?:\.\d+)?)vmin,\s*(\d+(?:\.\d+)?)px\)$/.exec(v);
      if (!c) {
        const n = px(v);
        return () => n;
      }
      return (w: number, h: number) => Math.min(Math.max(Number(c[1]), (Number(c[2]) * Math.min(w, h)) / 100), Number(c[3]));
    };
    const frame = (body: string): Frame => {
      const v = vars(body);
      const gap = length(v['--nb-gap']);
      // Abstand unten: halb so groß (normal) bzw. wie oben (schmal, `padding: 4px`).
      const half = /padding:\s*var\(--nb-gap\) var\(--nb-gap\) calc\(var\(--nb-gap\) \/ 2\)/.test(body);
      return { gap, bottom: half ? (w, h) => gap(w, h) / 2 : gap, bezel: px(v['--nb-bezel']), chin: px(v['--nb-chin']), base: px(v['--nb-base']) };
    };
    const normal = frame(rules.find(([sel]) => sel === '.notebook.framed')![1]);
    const narrowBody = /@media \(max-width: 1023px\)\s*\{\s*\.notebook\.framed\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    const tallBody = /@media \(max-height: 799px\)\s*\{\s*:root\[data-font-size='sehrgross'\] \.notebook\.framed\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    const display = (f: Frame, w: number, h: number) => ({
      w: w - 2 * f.gap(w, h) - 2 * f.bezel,
      h: h - f.gap(w, h) - f.bottom(w, h) - f.bezel - f.chin - f.base,
    });

    it('normal: Lid nutzt die Variablen, Unterseite mit --nb-base, Außenabstand als Padding', () => {
      expect(css).toMatch(/\.notebook\.framed \.notebook-lid\s*\{[^}]*padding:\s*var\(--nb-bezel\) var\(--nb-bezel\) var\(--nb-chin\)/);
      expect(css).toMatch(/\.notebook-base\s*\{[^}]*height:\s*var\(--nb-base/);
      expect(normal.bezel).toBe(14);
      expect(normal.chin).toBe(22);
      expect(normal.base).toBe(16);
    });

    it.each([
      [1024, 768, 12],
      [1366, 768, 12],
      [1920, 1080, 20],
      [2560, 1440, 20],
    ])('%i × %i: Display ≥ 94 %% × 90 %%, Außenabstand ≥ %i px, höchstens 32 px', (w, h, minGap) => {
      const d = display(normal, w, h);
      expect(d.w / w).toBeGreaterThanOrEqual(0.94);
      expect(d.h / h).toBeGreaterThanOrEqual(0.9);
      expect(normal.gap(w, h)).toBeGreaterThanOrEqual(minGap);
      expect(normal.gap(w, h)).toBeLessThanOrEqual(32);
    });

    it('1024 × 768: mindestens 963 × 692 px (Spec „1024 × 768 mit normaler Schrift“)', () => {
      const d = display(normal, 1024, 768);
      expect(d.w).toBeGreaterThanOrEqual(963);
      expect(d.h).toBeGreaterThanOrEqual(692);
    });

    it.each([
      ['unter 1024 px Breite', () => narrowBody],
      ['„Sehr groß“ bei niedriger Höhe', () => tallBody],
    ])('schmal (%s): Abstand und Rand ≤ 4 px, ohne Unterseite, Rahmen bleibt', (_name, body) => {
      const f = frame(body());
      expect(f.gap(900, 700)).toBeLessThanOrEqual(4);
      expect(f.bottom(900, 700)).toBeLessThanOrEqual(4);
      expect(f.bezel).toBeLessThanOrEqual(4);
      expect(f.chin).toBeLessThanOrEqual(4);
      expect(f.base).toBe(0);
      const d = display(f, 1024, 768);
      expect(d.w).toBeGreaterThanOrEqual(1008);
      expect(d.h).toBeGreaterThanOrEqual(752);
    });
    it('schmale Varianten blenden die Unterseite aus, aber nie den Rahmen', () => {
      expect(css).toMatch(/@media \(max-width: 1023px\)\s*\{[^@]*\.notebook\.framed \.notebook-base \{ display: none; \}/);
      expect(css).not.toMatch(/\.notebook\.framed\s*\{[^}]*display:\s*none/);
    });

    it('Rahmen aus und ohne Container-Unterstützung: kein Außenabstand', () => {
      expect(rules.find(([sel]) => sel === '.notebook.desktop-mode')![1]).not.toMatch(/padding/);
      expect(css).toMatch(/@supports not \(container-type: size\)\s*\{\s*\.notebook\.framed \{ padding: 0; \}/);
    });
  });

  // add-neon-optik 5.2: Gehäuse als Gerät erkennbar, aber nie wie ein Hinweis.
  it('Gehäusekante in --c-border hebt sich mit ≥ 3:1 vom Seitenhintergrund ab', () => {
    const lid = rules.find(([sel]) => sel === '.notebook.framed .notebook-lid')![1];
    expect(lid).toMatch(/box-shadow:\s*0 0 0 1px var\(--c-border\)/);
    // Seitenhintergrund: radialer Verlauf von panel2 nach bg; die Kante hält auf beiden Enden 3:1.
    expect(contrastRatio(colors.border, colors.bg)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(colors.border, colors.panel2)).toBeGreaterThanOrEqual(3);
  });

  it('Rahmenregeln ohne Animation und ohne farbigen Schein, nur ein dunkler Schatten', () => {
    const frameRules = rules.filter(([sel]) => /\.notebook\.framed|\.notebook-base|\.notebook-lid/.test(sel));
    expect(frameRules.length).toBeGreaterThan(5);
    for (const [sel, body] of frameRules) {
      expect(body, sel).not.toMatch(/animation|transition|drop-shadow|text-shadow/);
      for (const shadow of body.match(/box-shadow:\s*([^;]+)/g) ?? []) {
        for (const part of shadow.replace(/box-shadow:\s*/, '').split(/,(?![^(]*\))/)) {
          const p = part.trim();
          if (p === 'none') continue;
          // Kante (ohne Unschärfe) in Theme-Farbe oder weicher Schatten in Schwarz.
          const edge = /^(inset )?0 0 0 1px var\(--c-(border|line)\)$/.test(p);
          expect(edge || /rgb\(0 0 0 \/ \d+%\)$/.test(p), `${sel}: ${p}`).toBe(true);
        }
      }
    }
  });

  it('Tipp am Mail-Symbol wird relativ zum Display verankert', async () => {
    await playApp(desktopStart());
    const screenEl = document.querySelector<HTMLElement>('.notebook-screen')!;
    vi.spyOn(screenEl, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 10, right: 1014, bottom: 736, width: 1004, height: 726, x: 10, y: 10, toJSON: () => ({}) });
    const icon = document.querySelector<HTMLElement>('[data-app-icon="mail"]')!;
    vi.spyOn(icon, 'getBoundingClientRect').mockReturnValue({ left: 20, top: 20, right: 120, bottom: 90, width: 100, height: 70, x: 20, y: 20, toJSON: () => ({}) });
    // Mission 4, Befund B3: rechts neben der Icon-Fläche, auf Höhe des Ziels (überdeckt keine Icons).
    const icons = document.querySelector<HTMLElement>('.desktop-icons')!;
    vi.spyOn(icons, 'getBoundingClientRect').mockReturnValue({ left: 20, top: 20, right: 240, bottom: 700, width: 220, height: 680, x: 20, y: 20, toJSON: () => ({}) });
    rtlAct(() => window.dispatchEvent(new Event('resize')));
    const tip = document.querySelector<HTMLElement>('.tip.anchored')!;
    expect(tip.style.top).toBe(`${20 - 10}px`);
    expect(tip.style.left).toBe(`${240 - 10 + 12}px`);
    expect(tip).toHaveClass('side');
  });

  it('Tipps über TIP_TARGET (z. B. Mission 2–4) werden ebenso verankert, nicht mittig über den Icons', async () => {
    await playApp({ ...desktopStart(), tip: 'tip.m2.mail' });
    expect(document.querySelector('.tip')).toHaveClass('anchored');
    expect(document.querySelector('[data-app-icon="mail"]')).toHaveClass('tip-target');
  });
});

// ── 5.2 Notebook-Rahmen ────────────────────────────────────────────────────

describe('Notebook-Rahmen', () => {
  it('zeigt den Desktop im Rahmen; Taskleiste, Tipp, Meldungen, Hilfe und Einstellungen liegen im Display', async () => {
    await playApp(desktopStart());
    const notebook = document.querySelector('.notebook')!;
    expect(notebook).toHaveClass('framed', 'desktop-mode');
    expect(document.querySelector('.notebook-base')).toBeInTheDocument();
    const display = document.querySelector('.notebook-screen')!;
    // Einstellungen liegen auf dem Desktop in der System-Zone der Taskleiste (design.md D20).
    for (const sel of ['.desktop', '.taskbar', '.tip', '.toast-area', '.taskbar-system .settings-tool']) {
      expect(display.querySelector(sel), sel).toBeInTheDocument();
    }
    // Der Skip-Link bleibt außerhalb (erstes Tab-Ziel, am Viewport).
    expect(display.querySelector('.skip-link')).toBeNull();
  });

  it('die Hilfe liegt im Display', async () => {
    await playApp(missionStart());
    expect(document.querySelector('.notebook-screen .hint-area')).toBeInTheDocument();
  });

  it('Smartphone-Szene ohne Rahmen und ohne Containment', async () => {
    await playApp(phoneStart());
    expect(document.querySelector('.notebook')).not.toHaveClass('framed');
    expect(document.querySelector('.notebook')).not.toHaveClass('desktop-mode');
    expect(document.querySelector('.notebook-screen')).not.toHaveClass('contained');
    expect(document.querySelector('.notebook-base')).toBeNull();
  });

  it('erscheint beim Wechsel vom Smartphone zum Notebook im Rahmen mit Einblendung', async () => {
    const before = beforeDesktop();
    expect(before.scene).toBe('phone');
    expect(before.overlay).not.toBeNull();
    await playApp(before);
    expect(document.querySelector('.notebook')).not.toHaveClass('enter');
    rtlAct(() => gameAct({ type: 'closeOverlay' }));
    expect(current.scene).toBe('desktop');
    expect(document.querySelector('.notebook')).toHaveClass('framed', 'enter');
  });

  it('Rahmen aus: Desktop füllt sofort die Fläche, offene Fenster bleiben offen', async () => {
    const { user } = await playApp(desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    expect(screen.getByRole('region', { name: 'Mail' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(screen.getByRole('checkbox', { name: 'Notebook-Rahmen anzeigen' }));
    expect(document.querySelector('.notebook')).not.toHaveClass('framed');
    expect(document.querySelector('.notebook')).toHaveClass('desktop-mode');
    expect(document.querySelector('.notebook-base')).toBeNull();
    expect(current.settings.frame).toBe(false);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('region', { name: 'Mail' })).toBeInTheDocument();
  });

  it('`enter` nur beim ersten Erscheinen, nicht nach Umschalten des Rahmens', async () => {
    await playApp(desktopStart());
    const notebook = document.querySelector('.notebook')!;
    expect(notebook).toHaveClass('enter');
    // Nach der Einblendung (500 ms, Sicherheitsnetz 700 ms) ist die Klasse weg.
    await rtlAct(() => new Promise((r) => setTimeout(r, 750)));
    expect(notebook).not.toHaveClass('enter');
    rtlAct(() => gameAct({ type: 'setSettings', settings: { frame: false } }));
    rtlAct(() => gameAct({ type: 'setSettings', settings: { frame: true } }));
    expect(document.querySelector('.notebook')).not.toHaveClass('enter');
  });

  it('Einblendung: kurz (≤ 1 s), nur Deckkraft und Größe; Effekte aus und „Bewegung reduzieren“ schalten sie ab', () => {
    const rule = /\.notebook\.enter\s*\{([^}]*)\}/.exec(css)![1];
    const anim = /animation:\s*([^;]+)/.exec(rule)![1];
    expect(anim).toMatch(/notebook-enter/);
    const ms = /(\d+)ms/.exec(anim)![1];
    expect(Number(ms)).toBeLessThanOrEqual(1000);
    expect(anim).not.toMatch(/infinite/);
    const kf = /@keyframes notebook-enter\s*\{([\s\S]*?\}\s*)\}/.exec(css)![1];
    expect(kf).toMatch(/opacity:\s*0/);
    expect(kf).not.toMatch(/filter|brightness|background/);
    // Globale Regeln für Effekte aus und „Bewegung reduzieren“ greifen (animation: none !important).
    expect(css).toMatch(/\.no-effects \*, \.no-effects \*::before, \.no-effects \*::after \{ animation: none !important/);
    expect(css).toMatch(/\.no-effects \.notebook\.enter[^{]*\{[^}]*animation:\s*none/);
  });

  it('Dialoge liegen außerhalb des Displays (Portal) und sind per Tastatur bedienbar: Einstellungen', async () => {
    const { user } = await playApp(desktopStart());
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    const dialog = screen.getByRole('dialog', { name: 'Einstellungen' });
    expect(dialog.closest('.notebook-screen')).toBeNull();
    expect(dialog.closest('.modal-backdrop')!.parentElement).toBe(document.body);
    // Fokusfalle: Tab vom letzten Element springt zurück in den Dialog.
    const done = within(dialog).getByRole('button', { name: 'Fertig' });
    done.focus();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Dialoge außerhalb des Displays: Rangübersicht und Abschluss-Overlay rank-1', async () => {
    const { user, unmount } = await playApp(missionStart());
    await user.click(screen.getByRole('button', { name: /Rang/ }));
    const ranks = screen.getByRole('dialog');
    expect(ranks.closest('.notebook-screen')).toBeNull();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();

    const { user: user2 } = await playApp(atAbschluss());
    const end = screen.getByRole('dialog');
    expect(end.closest('.notebook-screen')).toBeNull();
    expect(end.closest('.modal-backdrop')!.parentElement).toBe(document.body);
    // Fokusfalle: Shift+Tab vom ersten Element springt ans Ende, bleibt aber im Dialog.
    const first = end.querySelector<HTMLElement>('button, textarea, [href], input')!;
    first.focus();
    await user2.tab({ shift: true });
    expect(end.contains(document.activeElement)).toBe(true);
  });

  it('Fenster bleiben beim Ziehen im Display (Titelleiste und Schließen-Knopf erreichbar)', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    const desktop = document.querySelector<HTMLElement>('.desktop')!;
    Object.defineProperty(desktop, 'clientWidth', { configurable: true, value: 1004 });
    Object.defineProperty(desktop, 'clientHeight', { configurable: true, value: 726 });
    const win = screen.getByRole('region', { name: 'Mail' });
    const title = win.querySelector('.window-title')!;
    fireEvent.pointerDown(title, { clientX: 300, clientY: 40, pointerId: 1 });
    fireEvent.pointerMove(title, { clientX: 5000, clientY: 5000, pointerId: 1 });
    fireEvent.pointerUp(title, { pointerId: 1 });
    const x = parseFloat(win.style.getPropertyValue('--x'));
    const y = parseFloat(win.style.getPropertyValue('--y'));
    expect(x).toBeLessThanOrEqual(1004 - 120);
    expect(y).toBeLessThanOrEqual(726 - 100);
    expect(within(win).getByRole('button', { name: /schließen/i })).toBeInTheDocument();
  });
});

// ── 5.3 Hintergrund ────────────────────────────────────────────────────────

describe('Desktop-Hintergrund', () => {
  it('statische Hintergründe sind reines CSS, ohne Canvas', () => {
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
    const { unmount } = setup(<DesktopBackground />, desktopStart());
    expect(document.querySelector('.desktop-bg')).toHaveClass('bg-raster');
    expect(document.querySelector('canvas')).toBeNull();
    unmount();
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'horizont' }));
    expect(document.querySelector('.desktop-bg')).toHaveClass('bg-horizont');
    expect(document.querySelector('canvas')).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('animiert: Canvas mit aria-hidden, höchstens 30 Bilder in 1 s', () => {
    const log = mockCanvas();
    mockRaf();
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'netz' }));
    const canvas = document.querySelector('canvas')!;
    expect(canvas).toHaveClass('bg-canvas');
    expect(canvas.closest('[aria-hidden="true"]')).not.toBeNull();
    const before = log.frames;
    runFrames(999);
    expect(log.frames - before).toBeGreaterThan(20);
    expect(log.frames - before).toBeLessThanOrEqual(30);
  });

  it('begrenzt die Auflösung auf devicePixelRatio 1,5', () => {
    mockCanvas();
    mockRaf();
    vi.stubGlobal('devicePixelRatio', 3);
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'strom' }));
    const canvas = document.querySelector('canvas')!;
    const w = canvas.width;
    expect(w).toBeGreaterThan(0);
    expect(w).toBeLessThanOrEqual(Math.ceil(window.innerWidth * 1.5));
  });

  it('zeichnet nichts, solange der Tab verborgen ist, und läuft danach weiter', () => {
    const log = mockCanvas();
    mockRaf();
    setHidden(true);
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'netz' }));
    runFrames(1000);
    expect(log.frames).toBe(0);
    setHidden(false);
    rtlAct(() => document.dispatchEvent(new Event('visibilitychange')));
    runFrames(500, 2000);
    expect(log.frames).toBeGreaterThan(5);
    setHidden(true);
    rtlAct(() => document.dispatchEvent(new Event('visibilitychange')));
    const paused = log.frames;
    runFrames(1000, 3000);
    expect(log.frames).toBe(paused);
  });

  it('Effekte aus: genau ein Standbild, keine Reaktion auf die Maus; zurückgenommen läuft es weiter', () => {
    const log = mockCanvas();
    mockRaf();
    setup(
      <div className="desktop">
        <DesktopBackground />
      </div>,
      settings(desktopStart(), { background: 'netz', effects: false }),
    );
    runFrames(1000);
    expect(log.frames).toBe(1);
    fireEvent.pointerMove(document.querySelector('.desktop')!, { clientX: 100, clientY: 100 });
    runFrames(1000, 1000);
    expect(log.frames).toBe(1);
    rtlAct(() => gameAct({ type: 'setSettings', settings: { effects: true } }));
    runFrames(500, 2000);
    expect(log.frames).toBeGreaterThan(5);
  });

  it('„Bewegung reduzieren“ (Live-Listener): Standbild, ohne Neuladen umschaltbar', () => {
    const log = mockCanvas();
    mockRaf();
    let reduce = true;
    const listeners: Array<() => void> = [];
    vi.stubGlobal('matchMedia', (q: string) => ({
      get matches() {
        return q.includes('reduce') && reduce;
      },
      media: q,
      addEventListener: (_: string, l: () => void) => listeners.push(l),
      removeEventListener: () => {},
    }));
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'strom' }));
    runFrames(1000);
    expect(log.frames).toBe(1);
    reduce = false;
    rtlAct(() => listeners.forEach((l) => l()));
    runFrames(500, 2000);
    expect(log.frames).toBeGreaterThan(5);
  });

  it('ohne Canvas-Kontext gilt der Raster-Hintergrund', () => {
    mockCanvas(false);
    mockRaf();
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'netz' }));
    expect(document.querySelector('.desktop-bg')).toHaveClass('bg-raster');
    expect(document.querySelector('canvas')).toBeNull();
  });

  it('Sparstufe: bei sehr langsamen Bildern still auf Standbild, Status für die Einstellungen', () => {
    const log = mockCanvas();
    mockRaf();
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'netz' }));
    // 8 fps über 7 s.
    for (let t = 0; t < 7000; t += 125) {
      const q = rafQueue;
      rafQueue = [];
      rtlAct(() => q.forEach((cb) => cb(t)));
    }
    expect(screen.queryByText('Sparmodus aktiv')).toBeNull(); // keine Meldung im Spiel
    const still = log.frames;
    runFrames(1000, 8000);
    expect(log.frames).toBe(still);
    expect(rafQueue).toHaveLength(0);
  });

  it('Unmount: rAF gestoppt, Listener entfernt, ResizeObserver getrennt', () => {
    mockCanvas();
    mockRaf();
    const cancel = vi.fn(() => {
      rafQueue = [];
    });
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const disconnect = vi.fn();
    const observe = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        disconnect = disconnect;
        unobserve() {}
      },
    );
    const docAdd = vi.spyOn(document, 'addEventListener');
    const docRemove = vi.spyOn(document, 'removeEventListener');
    const { unmount } = setup(
      <div className="desktop">
        <DesktopBackground />
      </div>,
      settings(desktopStart(), { background: 'netz' }),
    );
    const host = document.querySelector<HTMLElement>('.desktop')!;
    const hostRemove = vi.spyOn(host, 'removeEventListener');
    runFrames(200);
    expect(observe).toHaveBeenCalled();
    const visibility = docAdd.mock.calls.find(([type]) => type === 'visibilitychange')![1];
    unmount();
    expect(cancel).toHaveBeenCalled();
    expect(rafQueue).toHaveLength(0);
    expect(disconnect).toHaveBeenCalled();
    expect(docRemove).toHaveBeenCalledWith('visibilitychange', visibility);
    const removed = hostRemove.mock.calls.map(([type]) => type);
    expect(removed).toEqual(expect.arrayContaining(['pointermove', 'pointerleave']));
  });

  it('Sparstufe „reduced“: jeder zweite Punkt bleibt, nichts wird neu angelegt (kein Sprung)', () => {
    const log = mockCanvas();
    mockRaf();
    setup(<DesktopBackground />, settings(desktopStart(), { background: 'netz' }));
    const arcsPerFrame = () => {
      const start = log.calls.lastIndexOf('clearRect');
      return log.calls.slice(start).filter((c) => c === 'arc').length;
    };
    runFrames(100);
    const before = arcsPerFrame();
    // 8 fps über gut 3 s: eine Stufe herunter.
    for (let t = 200; t < 3_500; t += 125) {
      const q = rafQueue;
      rafQueue = [];
      rtlAct(() => q.forEach((cb) => cb(t)));
    }
    expect(arcsPerFrame()).toBe(Math.ceil(before / 2));
  });

  it('Klick auf ein Desktop-Symbol über dem Netz öffnet die App', async () => {
    mockCanvas();
    mockRaf();
    const { user } = setup(<Desktop />, settings(desktopStart(), { background: 'netz' }));
    expect(document.querySelector('canvas')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    expect(screen.getByRole('region', { name: 'Mail' })).toBeInTheDocument();
    expect(css).toMatch(/\.desktop-bg\s*\{[^}]*pointer-events:\s*none/);
  });
});

// ── 5.4 Einstellungsabschnitt „Notebook“ ───────────────────────────────────

describe('Einstellungen: Abschnitt „Notebook“', () => {
  it('zeigt Rahmen-Schalter und Hintergründe, animierte mit „bewegt“', async () => {
    const { user } = setup(<SettingsButton />, desktopStart());
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    const group = screen.getByRole('group', { name: 'Notebook' });
    expect(within(group).getByRole('checkbox', { name: 'Notebook-Rahmen anzeigen' })).toBeChecked();
    const radios = within(group).getAllByRole('radio');
    expect(radios.map((r) => (r as HTMLInputElement).value)).toEqual(['raster', 'horizont', 'netz', 'strom']);
    expect(within(group).getByRole('radio', { name: 'Raster' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: 'Netz bewegt' })).toHaveAccessibleDescription(/Lichtpunkte/);
    expect(within(group).getByRole('radio', { name: 'Datenstrom bewegt' })).toBeInTheDocument();
    expect(within(group).getByRole('radio', { name: 'Horizont' })).toBeInTheDocument();
  });

  it('Wahl per Pfeiltasten wirkt sofort und lässt den Fortschritt unverändert', async () => {
    const start = missionStart();
    const { user } = setup(<SettingsButton />, start);
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    const raster = screen.getByRole('radio', { name: 'Raster' });
    raster.focus();
    await user.keyboard('{ArrowDown}');
    expect(current.settings.background).toBe('horizont');
    await user.keyboard('{ArrowDown}');
    expect(current.settings.background).toBe('netz');
    expect(screen.getByRole('radio', { name: 'Netz bewegt' })).toHaveFocus();
    expect({ ...current, settings: start.settings }).toEqual(start);
    expect(loadLocal()!.settings.background).toBe('netz');
  });

  it('Rahmen-Schalter per Leertaste', async () => {
    const { user } = setup(<SettingsButton />, desktopStart());
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    screen.getByRole('checkbox', { name: 'Notebook-Rahmen anzeigen' }).focus();
    await user.keyboard(' ');
    expect(current.settings.frame).toBe(false);
  });

  it('Hinweis bei Effekte aus und animiertem Hintergrund', async () => {
    const { user } = setup(<SettingsButton />, settings(desktopStart(), { effects: false }));
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    expect(screen.queryByText(/als Standbild/)).toBeNull();
    await user.click(screen.getByRole('radio', { name: 'Datenstrom bewegt' }));
    expect(screen.getByText('Ohne Effekte erscheint dieser Hintergrund als Standbild.')).toBeInTheDocument();
  });

  it('Hinweis auch bei „Bewegung reduzieren“ des Systems', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener: () => {}, removeEventListener: () => {} }));
    const { user } = setup(<SettingsButton />, settings(desktopStart(), { background: 'netz', effects: true }));
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    expect(screen.getByText('Ohne Effekte erscheint dieser Hintergrund als Standbild.')).toBeInTheDocument();
  });

  it('zeigt „Sparmodus aktiv“, wenn die Sparstufe gegriffen hat', async () => {
    const { user } = setup(<SettingsButton />, settings(desktopStart(), { background: 'netz' }));
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    expect(screen.queryByText('Sparmodus aktiv')).toBeNull();
    rtlAct(() => setSaverLevel('reduced'));
    expect(screen.getByText('Sparmodus aktiv')).toBeInTheDocument();
  });

  it('der Setup-Bildschirm hat keinen Notebook-Abschnitt', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    expect(screen.getByRole('group', { name: 'Darstellung' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Notebook' })).toBeNull();
    expect(screen.queryByRole('checkbox', { name: 'Notebook-Rahmen anzeigen' })).toBeNull();
  });
});
