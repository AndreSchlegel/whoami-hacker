import { ATTN_BACKGROUNDS, CONTRAST_PAIRS, ICON_GROUPS, ICON_SURFACES, LEX_LINK_PAIRS, UI_BORDER_PAIRS, colors, contrastRatio, luminance, mixHex, type ColorName } from './theme';
import { BACKGROUNDS } from '../content/de/backgrounds';
import { LAYER_OPACITY } from '../logic/background/safety';
import { dEHex, minDE } from '../test/colorDiff';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

// Vitest liefert CSS-Importe (auch ?raw) leer aus; die Stilregeln werden daher direkt von der Platte gelesen
// (Pfad relativ zum Projektordner, in dem Vitest läuft).
const css: string = readFileSync('src/ui/styles.css', 'utf8');

describe('Theme-Kontrast (WCAG AA)', () => {
  it.each(CONTRAST_PAIRS)('%s auf %s erreicht mindestens 4,5:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Lexikon-Verweise (add-lexikon-verweise 5.1)', () => {
  it.each(LEX_LINK_PAIRS)('%s auf %s (Blase, Mail, Fenster) erreicht mindestens 4,5:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('Verweis-Stil: gepunktete Unterstreichung und sichtbarer Fokusring', () => {
    expect(css).toMatch(/\.lex-link \{[^}]*text-decoration: underline dotted/);
    expect(css).toMatch(/\.lex-link:focus-visible \{[^}]*outline: 3px solid/);
  });
});

describe('Rahmen von Bedienelementen (WCAG 1.4.11)', () => {
  it.each(UI_BORDER_PAIRS)('%s auf %s erreicht mindestens 3:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(3);
  });
});

describe('Hervorhebungsrahmen attn (attention-highlight)', () => {
  it.each(Object.entries(ATTN_BACKGROUNDS))('auf %s erreicht mindestens 3:1', (_area, bg) => {
    expect(contrastRatio(colors.attn, colors[bg])).toBeGreaterThanOrEqual(3);
  });

  it('steht in den geprüften Rahmen-Paaren', () => {
    for (const bg of new Set(Object.values(ATTN_BACKGROUNDS))) expect(UI_BORDER_PAIRS).toContainEqual(['attn', bg]);
  });
});

describe('Stilregeln der Hervorhebung (kein Dauerblinken)', () => {
  /** Regeln als [Selektor, Deklarationen], @media-Blöcke aufgelöst. */
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const);
  const highlight = rules.filter(([sel]) => /\.attn|\.tip-target/.test(sel));
  const seconds = (t: string) => (t.endsWith('ms') ? parseFloat(t) / 1000 : parseFloat(t));

  it('es gibt Regeln für .attn und .tip-target', () => {
    expect(highlight.length).toBeGreaterThan(3);
  });

  it('attn-pulse: jede Dauer ≥ 1 s, höchstens 3 Wiederholungen, nirgends infinite', () => {
    let pulses = 0;
    for (const [sel, body] of highlight) {
      expect(body, sel).not.toMatch(/infinite/);
      for (const anim of body.match(/animation:\s*([^;]+)/g) ?? []) {
        for (const part of anim.replace(/animation:\s*/, '').split(',')) {
          if (!part.includes('attn-pulse')) continue;
          pulses++;
          const tokens = part.trim().split(/\s+/);
          const duration = tokens.find((x) => /^\d*\.?\d+m?s$/.test(x))!;
          expect(seconds(duration), sel).toBeGreaterThanOrEqual(1);
          const count = tokens.find((x) => /^\d+$/.test(x));
          expect(count, `${sel}: Wiederholungszahl fehlt`).toBeDefined();
          expect(Number(count), sel).toBeLessThanOrEqual(3);
        }
      }
    }
    expect(pulses).toBeGreaterThan(0);
  });

  it('die alte Dauer-Animation „ring“ ist entfernt', () => {
    expect(css).not.toMatch(/@keyframes ring\b/);
    expect(css).not.toMatch(/animation:\s*ring\b/);
  });

  it('Effekte aus und „Bewegung reduzieren“: keine Animation, kein Glow, Rahmen bleibt', () => {
    const noEffects = highlight.find(([sel]) => sel.startsWith('.no-effects .attn'))!;
    expect(noEffects[1]).toMatch(/animation:\s*none/);
    expect(noEffects[1]).toMatch(/box-shadow:\s*none/);
    expect(noEffects[1]).not.toMatch(/outline:\s*none/);
    const reduced = /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.attn, \.tip-target\s*\{([^}]*)\}/.exec(css);
    expect(reduced?.[1]).toMatch(/animation:\s*none/);
    expect(reduced?.[1]).toMatch(/box-shadow:\s*none/);
  });

  it('Mauszeiger und echter Tastaturfokus beenden die Animation, programmatischer Fokus (attn-keep) nicht', () => {
    const hover = highlight.find(([sel]) => sel.split(',').map((x) => x.trim()).includes('.attn:hover'));
    expect(hover?.[1]).toMatch(/animation:\s*none/);
    const focus = highlight.find(([sel, body]) => sel.includes(':focus-visible') && /animation:\s*none/.test(body));
    expect(focus?.[0]).toMatch(/\.attn:focus-visible:not\(\.attn-keep\)/);
    expect(highlight.some(([sel, body]) => /\.attn:focus(?!-visible)/.test(sel) && /animation:\s*none/.test(body))).toBe(false);
  });

  it('Rahmen: 3px outline in --c-attn', () => {
    const base = highlight.find(([sel]) => sel === '.attn, .tip-target')!;
    expect(base[1]).toMatch(/outline:\s*3px solid var\(--c-attn\)/);
  });
});

describe('Lesbar auf jedem Desktop-Hintergrund (desktop-background, D4)', () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (sel: string) => {
    const m = new RegExp(`(?:^|\\})\\s*${sel.replace(/\./g, '\\.')}\\s*\\{([^}]*)\\}`).exec(plain);
    return m?.[1] ?? '';
  };

  /** Plakette der Desktop-Symbole: Desktop-Farbe zu 82 % über dem Hintergrund. */
  const PLAQUE = 0.82;

  it('Desktop-Symbole haben eine Plakette (82 % Desktop-Farbe)', () => {
    expect(rule('.desktop-icon')).toMatch(/background:\s*color-mix\(in srgb, var\(--c-bg\) 82%, transparent\)/);
  });

  describe.each(BACKGROUNDS.map((b) => [b.id, b] as const))('%s', (_id, b) => {
    const plaque = mixHex(b.maxColor, colors.bg, PLAQUE);
    it.each(['text', 'muted'] as const)('%s auf der Plakette über maxColor erreicht mindestens 4,5:1', (fg) => {
      expect(contrastRatio(colors[fg], plaque)).toBeGreaterThanOrEqual(4.5);
    });
    it.each(['cyan', 'attn', 'warn'] as const)('%s auf maxColor erreicht mindestens 3:1', (fg) => {
      expect(contrastRatio(colors[fg], b.maxColor)).toBeGreaterThanOrEqual(3);
    });

    it('maxColor ist eine echte Obergrenze dessen, was gezeichnet wird', () => {
      const limit = luminance(b.maxColor) + 1e-4;
      if (b.animated) {
        // Canvas-Ebene: Deckkraft je Hintergrund in CSS gleich layerOpacity und LAYER_OPACITY; jede Farbe darin höchstens voll deckend.
        const opacity = /opacity:\s*([\d.]+)/.exec(rule(`.bg-${b.id} .bg-canvas`))?.[1];
        expect(Number(opacity)).toBe(b.layerOpacity);
        expect(LAYER_OPACITY[b.id as keyof typeof LAYER_OPACITY]).toBe(b.layerOpacity);
        for (const c of ['cyan', 'magenta'] as const) expect(luminance(mixHex(colors.bg, colors[c], b.layerOpacity))).toBeLessThanOrEqual(limit);
      } else {
        // Statisch: jede Schicht höchstens layerOpacity, alle color-mix-Schichten übereinander (schlimmster Fall) unter maxColor.
        const body = rule(`.bg-${b.id}`);
        const layers = [...body.matchAll(/color-mix\(in srgb, var\(--c-(\w+)\) (\d+)%, transparent\)/g)];
        expect(layers.length, b.id).toBeGreaterThan(0);
        for (const m of layers) expect(Number(m[2]) / 100).toBeLessThanOrEqual(b.layerOpacity);
        const worst = layers.reduce((acc, m) => mixHex(acc, colors[m[1] as ColorName], Number(m[2]) / 100), colors.bg as string);
        expect(luminance(worst)).toBeLessThanOrEqual(limit);
      }
    });
  });

  it('Fenster, Taskleiste und Modals haben deckende Flächen', () => {
    expect(rule('.taskbar')).toMatch(/background:\s*var\(--c-panel\)/);
    expect(plain).toMatch(/\.window \{[^}]*background:\s*var\(--c-panel\)/);
    expect(rule('.modal')).toMatch(/background:\s*var\(--c-panel\)/);
  });
});

describe('Mission 2: Terminal-Hintergrund und Systemanzeige', () => {
  it('Terminal-Farben und „Gratis-Skins!“-Fenster sind als Kontrastpaare geprüft', () => {
    for (const fg of ['lime', 'cyan', 'warn', 'text'] as ColorName[]) expect(CONTRAST_PAIRS).toContainEqual([fg, 'term']);
    expect(CONTRAST_PAIRS).toContainEqual(['onAccent', 'warn']);
    expect(contrastRatio(colors.lime, colors.term)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Farbgruppen der App-Symbole (add-neon-optik 2.1, D4)', () => {
  const groups = Object.entries(ICON_GROUPS);

  it('fünf Gruppen mit fünf verschiedenen Farben', () => {
    expect(groups).toHaveLength(5);
    expect(new Set(groups.map(([, c]) => colors[c])).size).toBe(5);
  });

  it.each(groups)('%s: Symbol (≥ 3:1) und Text (≥ 4,5:1) auf jeder Symbolfläche, als Paare eingetragen', (_g, c) => {
    for (const bg of ICON_SURFACES) {
      expect(contrastRatio(colors[c], colors[bg]), `${c} auf ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(UI_BORDER_PAIRS, `${c}/${bg} in UI_BORDER_PAIRS`).toContainEqual([c, bg]);
    }
  });

  it.each(groups)('%s: weder Warn-, Fehler- noch Fremdgerät-Farbe; Abstand ΔE ≥ 15, zu remote auch bei Farbfehlsichtigkeit', (_g, c) => {
    for (const s of ['warn', 'danger', 'remote'] as const) {
      expect(colors[c]).not.toBe(colors[s]);
      expect(dEHex(colors[c], colors[s]), `${c} vs ${s}`).toBeGreaterThanOrEqual(15);
    }
    expect(minDE(colors[c], colors.remote), `${c} vs remote (CVD)`).toBeGreaterThanOrEqual(15);
  });

  it('Gruppen untereinander klar verschieden (ΔE ≥ 30 bei normalem Sehen)', () => {
    for (const [i, [a, ca]] of groups.entries())
      for (const [b, cb] of groups.slice(i + 1)) expect(dEHex(colors[ca], colors[cb]), `${a}/${b}`).toBeGreaterThanOrEqual(30);
  });
});
