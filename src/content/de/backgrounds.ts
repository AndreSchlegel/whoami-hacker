import type { BackgroundDef, BackgroundId } from '../../engine/types';
import { UI } from './ui';

/**
 * Hintergründe des Notebook-Desktops (Capability `desktop-background`).
 * Statische Varianten sind reines CSS (`.bg-<id>` in `styles.css`), animierte zeichnen auf ein Canvas.
 * `maxColor` ist die hellste Farbe, die der Hintergrund zeichnen kann; `theme.test.ts` prüft daran den Kontrast
 * (Symbolbeschriftungen liegen auf einer Plakette) und dass die Zeichengrenzen (`layerOpacity`) diese Farbe nie überschreiten.
 */
export const BACKGROUNDS: readonly BackgroundDef[] = [
  {
    id: 'raster',
    name: UI['background.raster.name'],
    description: UI['background.raster.text'],
    animated: false,
    mouse: false,
    layerOpacity: 0.1,
    maxColor: '#153946', // Kreuzungspunkt zweier Gitterlinien: Cyan 10 % + 10 % auf bg
  },
  {
    id: 'horizont',
    name: UI['background.horizont.name'],
    description: UI['background.horizont.text'],
    animated: false,
    mouse: false,
    layerOpacity: 0.3,
    maxColor: '#4d5b7b', // alle Schichten übereinander: Horizontlinie Cyan 30 %, Glühen und Boden Magenta je 12 %
  },
  {
    id: 'netz',
    name: UI['background.netz.name'],
    description: UI['background.netz.text'],
    animated: true,
    mouse: true,
    layerOpacity: 0.4,
    maxColor: '#1f6976', // Cyan bei voller Deckkraft im Canvas, Canvas zu 40 %
  },
  {
    id: 'strom',
    name: UI['background.strom.name'],
    description: UI['background.strom.text'],
    animated: true,
    mouse: false,
    layerOpacity: 0.35,
    maxColor: '#1d5d6a', // Cyan bei voller Deckkraft im Canvas, Canvas zu 35 %
  },
];

export const BACKGROUND_IDS: readonly BackgroundId[] = BACKGROUNDS.map((b) => b.id);

export const DEFAULT_BACKGROUND: BackgroundId = 'raster';

export function backgroundDef(id: BackgroundId): BackgroundDef {
  return BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
}
