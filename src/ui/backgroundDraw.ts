/** Dünne Zeichenschicht der animierten Hintergründe (Canvas 2D). Die Simulation liegt in `logic/background`. */
import { NETZ, links, type NetzState } from '../logic/background/netz';
import type { StromState } from '../logic/background/strom';
import { colors } from './theme';

function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export function drawNetz(ctx: CanvasRenderingContext2D, s: NetzState): void {
  ctx.clearRect(0, 0, s.w, s.h);
  for (const l of links(s)) {
    // Neon-Glühen: breiter, schwacher Strich, darüber die eigentliche Linie.
    for (const [width, alpha] of [
      [NETZ.glowWidth, l.alpha * NETZ.glowAlpha],
      [1, l.alpha],
    ]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = rgba(colors.cyan, alpha);
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = rgba(colors.cyan, NETZ.pointAlpha);
  for (const p of s.points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, NETZ.pointRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawStrom(ctx: CanvasRenderingContext2D, s: StromState): void {
  ctx.clearRect(0, 0, s.w, s.h);
  for (const l of s.lines) {
    const color = l.tone === 'cyan' ? colors.cyan : colors.magenta;
    const g = ctx.createLinearGradient(l.x - l.len, l.y, l.x, l.y);
    g.addColorStop(0, rgba(color, 0));
    g.addColorStop(1, rgba(color, l.alpha));
    ctx.fillStyle = g;
    ctx.fillRect(l.x - l.len, l.y, l.len, 1);
  }
}
