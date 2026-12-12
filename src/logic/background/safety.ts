/**
 * Fotosensibilität (Capability `desktop-background`, „Ruhige Animation ohne Blitze“): misst aus Simulationszuständen
 * die Helligkeit eines groben Rasters und prüft, ob Bereiche flackern (Wechsel ab 3 Hz) oder die mittlere Helligkeit
 * springt (ab 10 % je Sekunde). Wird in Langzeittests genutzt; das Spiel selbst ruft es nicht auf.
 */
import { colors, luminance } from '../../ui/theme';
import { backgroundDef } from '../../content/de/backgrounds';
import { NETZ, links, type NetzState } from './netz';
import type { StromState } from './strom';

/** Deckkraft der Canvas-Ebene je animiertem Hintergrund (CSS `.bg-<id> .bg-canvas`): Obergrenze jeder gezeichneten Farbe. */
export const LAYER_OPACITY = {
  netz: backgroundDef('netz').layerOpacity,
  strom: backgroundDef('strom').layerOpacity,
} as const;

export const FLASH_LIMIT_HZ = 3;
export const MEAN_CHANGE_LIMIT = 0.1;

export interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
  /** Strichbreite in px (Standard 1). */
  width?: number;
}

export interface Dot {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export interface Scene {
  w: number;
  h: number;
  segs: Seg[];
  dots: Dot[];
}

export function netzScene(s: NetzState): Scene {
  const ls = links(s);
  // Wie gezeichnet: je Linie das Glühen (breit, schwach) und der eigentliche Strich.
  const glow = ls.map((l) => ({ ...l, width: NETZ.glowWidth, alpha: l.alpha * NETZ.glowAlpha }));
  return {
    w: s.w,
    h: s.h,
    segs: [...glow, ...ls],
    dots: s.points.map((p) => ({ x: p.x, y: p.y, r: NETZ.pointRadius, alpha: NETZ.pointAlpha })),
  };
}

export function stromScene(s: StromState): Scene {
  // Der Schweif läuft linear auf 0 aus: im Mittel die halbe Kopfhelligkeit.
  return { w: s.w, h: s.h, dots: [], segs: s.lines.map((l) => ({ x1: l.x - l.len, y1: l.y, x2: l.x, y2: l.y, alpha: l.alpha / 2 })) };
}

/** Länge des Teilstücks von (x1,y1)–(x2,y2) im Rechteck (Liang-Barsky). */
function clippedLength(s: Seg, x0: number, y0: number, x1: number, y1: number): number {
  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;
  let t0 = 0;
  let t1 = 1;
  const edges: Array<[number, number]> = [
    [-dx, s.x1 - x0],
    [dx, x1 - s.x1],
    [-dy, s.y1 - y0],
    [dy, y1 - s.y1],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return 0;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return 0;
  }
  return (t1 - t0) * Math.hypot(dx, dy);
}

/**
 * Relative Leuchtdichte je Zelle (Raster `cols × rows`): Desktop-Hintergrund plus gezeichnete Linien und Punkte
 * in der hellsten Farbe (Cyan), gedeckelt durch die Canvas-Deckkraft.
 */
export function luminanceGrid(scene: Scene, cols: number, rows: number, opacity: number): number[] {
  const lbg = luminance(colors.bg);
  const lc = luminance(colors.cyan);
  const cw = scene.w / cols;
  const ch = scene.h / rows;
  const cover = new Array<number>(cols * rows).fill(0);
  for (const s of scene.segs) {
    const cx0 = Math.max(0, Math.floor(Math.min(s.x1, s.x2) / cw));
    const cx1 = Math.min(cols - 1, Math.floor(Math.max(s.x1, s.x2) / cw));
    const cy0 = Math.max(0, Math.floor(Math.min(s.y1, s.y2) / ch));
    const cy1 = Math.min(rows - 1, Math.floor(Math.max(s.y1, s.y2) / ch));
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const len = clippedLength(s, cx * cw, cy * ch, (cx + 1) * cw, (cy + 1) * ch);
        if (len > 0) cover[cy * cols + cx] += len * s.alpha * (s.width ?? 1);
      }
    }
  }
  for (const d of scene.dots) {
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(d.x / cw)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(d.y / ch)));
    cover[cy * cols + cx] += Math.PI * d.r * d.r * d.alpha;
  }
  const area = cw * ch;
  return cover.map((c) => lbg + (lc - lbg) * opacity * Math.min(1, c / area));
}

export const meanOf = (grid: readonly number[]) => grid.reduce((a, b) => a + b, 0) / grid.length;

export interface SafetyReport {
  /** Höchste Zahl an Hell-Dunkel-Wechseln (Paaren) eines Bereichs in einer Sekunde. */
  flashHz: number;
  /** Größte relative Änderung der mittleren Helligkeit innerhalb einer Sekunde. */
  meanChangePerSec: number;
}

/**
 * Wertet eine Bildfolge aus. Ein Wechsel zählt, wenn die Helligkeit einer Zelle nach einem Höchst- oder Tiefstwert um
 * mindestens 10 % der größten gemessenen Aufhellung zurückgeht bzw. steigt; zwei Wechsel sind ein Blitz.
 */
export function analyze(frames: readonly (readonly number[])[], frameMs: number): SafetyReport {
  if (frames.length === 0) return { flashHz: 0, meanChangePerSec: 0 };
  const perSec = Math.max(1, Math.round(1000 / frameMs));
  const lbg = luminance(colors.bg);
  let peak = 0;
  for (const f of frames) for (const v of f) peak = Math.max(peak, v - lbg);
  const delta = Math.max(1e-9, 0.1 * peak);

  let flashHz = 0;
  const cells = frames[0].length;
  for (let c = 0; c < cells; c++) {
    const turns: number[] = [];
    let dir = 0;
    let hi = frames[0][c];
    let lo = frames[0][c];
    for (let i = 1; i < frames.length; i++) {
      const v = frames[i][c];
      if (dir >= 0) {
        hi = Math.max(hi, v);
        if (hi - v >= delta) {
          if (dir > 0) turns.push(i);
          dir = -1;
          lo = v;
          continue;
        }
      }
      if (dir <= 0) {
        lo = Math.min(lo, v);
        if (v - lo >= delta) {
          if (dir < 0) turns.push(i);
          dir = 1;
          hi = v;
        }
      }
    }
    // Wechsel in einem beliebigen Ein-Sekunden-Fenster.
    for (let a = 0, b = 0; b < turns.length; b++) {
      while (turns[b] - turns[a] >= perSec) a++;
      flashHz = Math.max(flashHz, (b - a + 1) / 2);
    }
  }

  const means = frames.map(meanOf);
  let meanChangePerSec = 0;
  for (let i = 0; i < means.length; i++) {
    for (let j = i + 1; j < Math.min(means.length, i + perSec + 1); j++) {
      meanChangePerSec = Math.max(meanChangePerSec, Math.abs(means[j] - means[i]) / means[i]);
    }
  }
  return { flashHz, meanChangePerSec };
}
