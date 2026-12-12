import type { BackgroundDef, BackgroundId } from '../../engine/types';
import { UI } from './ui';

/**
 * Hintergründe des Notebook-Desktops (Capability `desktop-background`).
 * Statische Varianten sind reines CSS (`.bg-<id>` in `styles.css`), animierte zeichnen auf ein Canvas.
 * `maxColor` ist die hellste Farbe, die der Hintergrund zeichnen kann; `theme.test.ts` prüft daran den Kontrast
 * und dass die Zeichengrenzen (CSS-Mischanteile, Canvas-Deckkraft) diese Farbe nie überschreiten.
 */
export const BACKGROUNDS: readonly BackgroundDef[] = [
  {
    id: 'raster',
    name: UI['background.raster.name'],
    description: UI['background.raster.text'],
    animated: false,
    mouse: false,
    maxColor: '#112835', // Kreuzungspunkt zweier Gitterlinien: Cyan 6 % + 6 % auf bg
  },
  {
    id: 'horizont',
    name: UI['background.horizont.name'],
    description: UI['background.horizont.text'],
    animated: false,
    mouse: false,
    maxColor: '#242f42', // alle Schichten übereinander: Horizontlinie Cyan 12 %, Glühen und Boden Magenta je 4 %
  },
  {
    id: 'netz',
    name: UI['background.netz.name'],
    description: UI['background.netz.text'],
    animated: true,
    mouse: true,
    maxColor: '#13323f', // Cyan bei voller Canvas-Deckkraft (LAYER_OPACITY 16 %)
  },
  {
    id: 'strom',
    name: UI['background.strom.name'],
    description: UI['background.strom.text'],
    animated: true,
    mouse: false,
    maxColor: '#13323f',
  },
];

export const BACKGROUND_IDS: readonly BackgroundId[] = BACKGROUNDS.map((b) => b.id);

export const DEFAULT_BACKGROUND: BackgroundId = 'raster';

export function backgroundDef(id: BackgroundId): BackgroundDef {
  return BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
}
