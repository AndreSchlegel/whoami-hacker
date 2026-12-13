import type { DeviceDef } from '../../engine/types';

/**
 * Senkrechter Ausschnitt der Netzwerkkarte (Befund Selbsttest): Die Fläche ist nur so hoch wie der Bereich, in dem
 * sichtbare Geräte liegen, plus Rand. So steht das eigene Gerät gleich im Blick, und gescrollt wird erst, wenn viele
 * Geräte bekannt sind. Pixel je Prozentpunkt bleiben gleich, damit der Mindestabstand der Knoten
 * (mission3.content.test.ts: ≥ 9 % übereinander) weiter trägt. Den festen Rand für mehrzeilige Knoten gibt das
 * CSS (`--map-pad` an `.map-canvas`), deshalb reicht hier ein kleiner Prozent-Rand.
 */
export function mapBand(shown: Array<Pick<DeviceDef, 'pos'>>): { top: number; span: number } {
  const PAD = 4;
  if (!shown.length) return { top: 0, span: 100 };
  const ys = shown.map((d) => d.pos.y);
  const top = Math.max(0, Math.min(...ys) - PAD);
  const bottom = Math.min(100, Math.max(...ys) + PAD);
  return { top, span: Math.max(bottom - top, 2 * PAD) };
}
