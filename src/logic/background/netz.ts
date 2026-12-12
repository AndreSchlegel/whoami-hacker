/**
 * Partikel-Netz (Hintergrund „Netz“): Punkte ziehen langsam und gleichmäßig, prallen am Rand ab und verbinden sich,
 * wenn sie nah sind. Der Mauszeiger zieht zusätzlich Linien zu nahen Punkten, bewegt aber keine Punkte.
 * Rein und deterministisch (Seed); Alpha-Werte gelten im Canvas, die Canvas-Deckkraft (`layerOpacity`) begrenzt sie zusätzlich.
 */
import { clampDt, seeded } from './random';

export interface Pointer {
  x: number;
  y: number;
}

export interface NetzPoint {
  x: number;
  y: number;
  /** Geschwindigkeit in px/ms. */
  vx: number;
  vy: number;
}

export interface NetzState {
  w: number;
  h: number;
  points: readonly NetzPoint[];
  /** Gedämpft nachgeführter Mauszeiger (null = noch nie über dem Desktop). */
  pointer: Pointer | null;
  /** Stärke der Mauslinien 0–1; blendet langsam ein und aus. */
  pull: number;
}

export interface Link {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
  pointer: boolean;
}

export const NETZ = {
  linkDist: 150,
  linkAlpha: 0.8,
  pointAlpha: 1,
  pointRadius: 1.6,
  /** Neon-Glühen: zweiter, breiterer Strich je Linie mit einem Viertel des Alphas. */
  glowWidth: 3,
  glowAlpha: 0.25,
  minSpeed: 0.006,
  maxSpeed: 0.02,
  mouseDist: 170,
  /** Höchstgeschwindigkeit des nachgeführten Zeigers (px/ms) und Dämpfung (ms). */
  pointerSpeed: 0.12,
  pointerTau: 600,
  /** Ein- und Ausblenden der Mauslinien je ms (1 = voll in einer Sekunde). */
  pullRate: 0.001,
} as const;

export function init(w: number, h: number, seed: number, density: number): NetzState {
  const rnd = seeded(seed);
  const points: NetzPoint[] = Array.from({ length: Math.max(0, Math.floor(density)) }, () => {
    const angle = rnd() * Math.PI * 2;
    const speed = NETZ.minSpeed + rnd() * (NETZ.maxSpeed - NETZ.minSpeed);
    return { x: rnd() * w, y: rnd() * h, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
  });
  return { w, h, points, pointer: null, pull: 0 };
}

function bounce(pos: number, v: number, max: number): [number, number] {
  if (pos < 0) return [-pos, Math.abs(v)];
  if (pos > max) return [2 * max - pos, -Math.abs(v)];
  return [pos, v];
}

function follow(from: Pointer | null, to: Pointer | null, pull: number, dt: number): Pointer | null {
  if (!to) return from;
  if (!from || pull === 0) return { ...to };
  const k = 1 - Math.exp(-dt / NETZ.pointerTau);
  let dx = (to.x - from.x) * k;
  let dy = (to.y - from.y) * k;
  const max = NETZ.pointerSpeed * dt;
  const len = Math.hypot(dx, dy);
  if (len > max) {
    dx = (dx / len) * max;
    dy = (dy / len) * max;
  }
  return { x: from.x + dx, y: from.y + dy };
}

export function step(s: NetzState, dtMs: number, pointer: Pointer | null): NetzState {
  const dt = clampDt(dtMs);
  const points = s.points.map((p) => {
    const [x, vx] = bounce(p.x + p.vx * dt, p.vx, s.w);
    const [y, vy] = bounce(p.y + p.vy * dt, p.vy, s.h);
    return { x: Math.min(s.w, Math.max(0, x)), y: Math.min(s.h, Math.max(0, y)), vx, vy };
  });
  const target = pointer ? 1 : 0;
  const delta = NETZ.pullRate * dt;
  const pull = s.pull < target ? Math.min(target, s.pull + delta) : Math.max(target, s.pull - delta);
  return { ...s, points, pointer: follow(s.pointer, pointer, s.pull, dt), pull };
}

/** Sparstufe: jeder zweite Punkt bleibt an seiner Stelle (kein Neuanlegen, kein Sprung). */
export function thin(s: NetzState): NetzState {
  return { ...s, points: s.points.filter((_, i) => i % 2 === 0) };
}

/** Linien zwischen nahen Punkten und (eingeblendet) zum Mauszeiger. Alpha wächst linear mit der Nähe. */
export function links(s: NetzState): Link[] {
  const out: Link[] = [];
  const pts = s.points;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < NETZ.linkDist) {
        out.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[j].x, y2: pts[j].y, alpha: NETZ.linkAlpha * (1 - d / NETZ.linkDist), pointer: false });
      }
    }
  }
  const p = s.pointer;
  if (p && s.pull > 0) {
    for (const q of pts) {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      const alpha = NETZ.linkAlpha * (1 - d / NETZ.mouseDist) * s.pull;
      if (d < NETZ.mouseDist && alpha > 0) out.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y, alpha, pointer: true });
    }
  }
  return out;
}
