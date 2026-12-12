import { ATTN_BACKGROUNDS, CONTRAST_PAIRS, UI_BORDER_PAIRS, colors, contrastRatio } from './theme';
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
