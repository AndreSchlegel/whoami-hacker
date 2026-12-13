import { describe, expect, it } from 'vitest';
import { mapBand } from './mapBand';
import { KISTE_DEVICES } from '../../content/de/kiste';

const at = (...ys: number[]) => ys.map((y) => ({ pos: { x: 50, y } }));

describe('Befund Selbsttest: Netzwerkkarte zeigt nur den belegten Bereich', () => {
  it('wenige Geräte → schmaler Ausschnitt mit Rand, das eigene Gerät liegt darin', () => {
    expect(mapBand(at(36, 60))).toEqual({ top: 32, span: 32 });
  });
  it('alle Geräte → (fast) die ganze Fläche', () => {
    const b = mapBand(KISTE_DEVICES);
    expect(b.top).toBe(6);
    expect(b.top + b.span).toBe(94);
  });
  it('ein einzelnes Gerät → Mindesthöhe, nie geteilt durch 0', () => {
    expect(mapBand(at(60))).toEqual({ top: 56, span: 8 });
    expect(mapBand([])).toEqual({ top: 0, span: 100 });
  });
  it('Ausschnitt bleibt in 0–100 %', () => {
    const b = mapBand(at(2, 98));
    expect(b.top).toBe(0);
    expect(b.top + b.span).toBe(100);
  });
});

describe('Kartenrand (Review Soll)', () => {
  it('Knoten und Linien sitzen innerhalb eines festen rem-Rands', async () => {
    // @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
    const { readFileSync } = await import('node:fs');
    const css: string = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toMatch(/\.map-canvas \{ --map-pad: [\d.]+rem; \}/);
    expect(css).toMatch(/\.map-lines \{[^}]*inset: var\(--map-pad\) 0/);
    expect(css).toMatch(/\.map-nodes \{[^}]*inset: var\(--map-pad\) 0/);
  });
});
