import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import type { BackgroundId } from '../engine/types';
import { backgroundDef } from '../content/de/backgrounds';
import { density, governor, shouldDraw, track, type Level } from '../logic/background/budget';
import * as netz from '../logic/background/netz';
import * as strom from '../logic/background/strom';
import { drawNetz, drawStrom } from './backgroundDraw';
import { getSaverLevel, setSaverLevel, useReducedMotion } from './backgroundStatus';

/** Höchste Pixeldichte des Canvas: spart Rechenzeit auf hochauflösenden Displays. */
export const MAX_DPR = 1.5;
const SEED = 20261212;

type Sim = { kind: 'netz'; s: netz.NetzState } | { kind: 'strom'; s: strom.StromState };

function create(id: BackgroundId, w: number, h: number, level: Level): Sim {
  const n = density(w, h, level);
  return id === 'strom' ? { kind: 'strom', s: strom.init(w, h, SEED, n) } : { kind: 'netz', s: netz.init(w, h, SEED, n) };
}

function advance(sim: Sim, dt: number, pointer: netz.Pointer | null): Sim {
  return sim.kind === 'netz' ? { kind: 'netz', s: netz.step(sim.s, dt, pointer) } : { kind: 'strom', s: strom.step(sim.s, dt) };
}

/** Sparstufe: ausdünnen statt neu anlegen, damit nichts springt. */
function thin(sim: Sim): Sim {
  return sim.kind === 'netz' ? { kind: 'netz', s: netz.thin(sim.s) } : { kind: 'strom', s: strom.thin(sim.s) };
}

function paint(ctx: CanvasRenderingContext2D, sim: Sim) {
  if (sim.kind === 'netz') drawNetz(ctx, sim.s);
  else drawStrom(ctx, sim.s);
}

/**
 * Startet die Zeichenschleife eines animierten Hintergrunds und gibt die Aufräumfunktion zurück.
 * Höchstens 30 Bilder pro Sekunde, Pause bei verborgenem Tab, Sparstufe bis zum Standbild; ohne Bewegung ein Standbild.
 */
function run(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, id: BackgroundId, motion: boolean, mouse: boolean): () => void {
  const host = canvas.closest<HTMLElement>('.desktop') ?? canvas.parentElement;
  const dpr = Math.min(MAX_DPR, Math.max(1, window.devicePixelRatio || 1));
  let level = getSaverLevel();
  let gov = { ...governor(), level };
  let w = 0;
  let h = 0;
  let sim: Sim;
  let raf = 0;
  let last: number | null = null;
  let drawn = false;
  let pointer: netz.Pointer | null = null;
  // Lage des Canvas, zwischengespeichert in `measure` (nicht bei jeder Mausbewegung neu lesen).
  let rect = { left: 0, top: 0 };
  const animate = () => motion && level !== 'still';

  const measure = () => {
    const r = canvas.getBoundingClientRect();
    rect = { left: r.left, top: r.top };
    w = Math.round(r.width || host?.clientWidth || window.innerWidth);
    h = Math.round(r.height || host?.clientHeight || window.innerHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim = create(id, w, h, level);
  };

  const draw = () => {
    paint(ctx, sim);
    drawn = true;
  };

  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!shouldDraw(now, last)) return;
    const dt = last === null ? 0 : now - last;
    last = now;
    sim = advance(sim, dt, pointer);
    draw();
    gov = track(gov, now);
    if (gov.level !== level) {
      level = gov.level;
      setSaverLevel(level);
      if (level === 'still') stop();
      else sim = thin(sim);
    }
  };

  const start = () => {
    if (document.hidden) return;
    if (!drawn) draw();
    if (raf || !animate()) return;
    last = null;
    gov = { ...gov, last: null, start: null, sum: 0, count: 0 };
    raf = requestAnimationFrame(frame);
  };

  const onVisibility = () => (document.hidden ? stop() : start());
  const onMove = (e: PointerEvent) => {
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const onLeave = () => {
    pointer = null;
  };

  measure();
  start();
  document.addEventListener('visibilitychange', onVisibility);
  if (mouse && motion && host) {
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave, { passive: true });
  }
  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      measure();
      drawn = false;
      if (!document.hidden) draw();
    });
    ro.observe(canvas);
  }
  return () => {
    stop();
    ro?.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    host?.removeEventListener('pointermove', onMove);
    host?.removeEventListener('pointerleave', onLeave);
  };
}

/**
 * Hintergrund des Notebook-Desktops (Capability `desktop-background`). Statische Varianten sind eine CSS-Klasse,
 * animierte zeichnen auf ein Canvas hinter dem Desktop (`aria-hidden`, `pointer-events: none`). Ohne Canvas-Kontext gilt „Raster“.
 */
export function DesktopBackground() {
  const { state } = useGame();
  const { background, effects } = state.settings;
  const def = backgroundDef(background);
  const reduced = useReducedMotion();
  const motion = effects && !reduced;
  const ref = useRef<HTMLCanvasElement>(null);
  const [noCanvas, setNoCanvas] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!def.animated || !canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) {
      setNoCanvas(true);
      return;
    }
    return run(canvas, ctx, def.id, motion, def.mouse);
  }, [def.id, def.animated, def.mouse, motion]);

  const shown = def.animated && noCanvas ? 'raster' : def.id;
  return (
    <div className={`desktop-bg bg-${shown}`} aria-hidden="true">
      {def.animated && !noCanvas && <canvas ref={ref} className="bg-canvas" />}
    </div>
  );
}
