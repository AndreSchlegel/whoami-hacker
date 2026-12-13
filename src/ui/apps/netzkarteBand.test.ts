import { describe, expect, it } from 'vitest';
import { mapBand } from './Netzkarte';
import { KISTE_DEVICES } from '../../content/de/kiste';

const at = (...ys: number[]) => ys.map((y) => ({ pos: { x: 50, y } }));

describe('Befund Selbsttest: Netzwerkkarte zeigt nur den belegten Bereich', () => {
  it('wenige Geräte → schmaler Ausschnitt mit Rand, das eigene Gerät liegt darin', () => {
    expect(mapBand(at(36, 60))).toEqual({ top: 28, span: 40 });
  });
  it('alle Geräte → (fast) die ganze Fläche', () => {
    const b = mapBand(KISTE_DEVICES);
    expect(b.top).toBe(2);
    expect(b.top + b.span).toBe(98);
  });
  it('ein einzelnes Gerät → Mindesthöhe, nie geteilt durch 0', () => {
    expect(mapBand(at(60))).toEqual({ top: 52, span: 16 });
    expect(mapBand([])).toEqual({ top: 0, span: 100 });
  });
  it('Ausschnitt bleibt in 0–100 %', () => {
    const b = mapBand(at(3, 97));
    expect(b.top).toBe(0);
    expect(b.top + b.span).toBe(100);
  });
});
