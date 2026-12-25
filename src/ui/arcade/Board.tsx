import { memo, useEffect, useState, type ReactNode } from 'react';
import { activeDrones, height, solid, width } from '../../logic/arcade/core';
import { cells } from '../../logic/arcade/describe';
import type { Level } from '../../logic/arcade/types';
import type { BoardView } from './view';

/** Kantenlänge eines Felds im Bild. */
const F = 40;
/** So lange nach dem letzten Zug läuft die Katze noch, dann steht sie. */
const SETTLE_MS = 190;

/** Fester, scheinbar zufälliger Wert je Stelle: Die Stadt sieht immer gleich aus. */
const pick = (n: number, mod: number) => ((n * 7919 + 104729) % 9973) % mod;

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

/** Häuserzeile als eine Fläche, dazu wenige helle Fenster. */
function skyline(w: number, h: number, seed: number, low: number, high: number, step: number) {
  let houses = '';
  let windows = '';
  for (let x = 0, i = 0; x < w; i++) {
    const wide = step + pick(seed + i, 5) * 8;
    const tall = low + pick(seed + i * 3 + 1, high - low);
    houses += box(x, h - tall, wide - 3, tall);
    if (pick(seed + i, 3) === 0) houses += box(x + wide / 2 - 5, h - tall - 14, 2, 14);
    for (let k = 0; k < 4; k++) windows += box(x + 8 + pick(seed + i * 5 + k, Math.max(1, wide - 24)), h - tall + 12 + k * 22, 5, 8);
    x += wide;
  }
  return { houses, windows };
}

/** Himmel, Mond, Stadt und Dächer: ändert sich in einer Runde nie. */
const Scenery = memo(function Scenery({ level }: { level: Level }) {
  const W = width(level) * F;
  const H = height(level) * F;
  const far = skyline(W, H - F, 11, H * 0.3, H * 0.62, 46);
  const near = skyline(W, H - F, 47, H * 0.12, H * 0.36, 62);
  let fill = '';
  let top = '';
  let edge = '';
  let lit = '';
  let dark = '';
  cells(level, '#').forEach(({ x, y }) => {
    const px = x * F;
    const py = H - (y + 1) * F;
    const open = (dx: number, dy: number) => x + dx >= 0 && x + dx < width(level) && y + dy >= 0 && !solid(level, x + dx, y + dy);
    fill += box(px, py, F, F);
    if (open(0, 1)) top += `M${px} ${py + 1.5}h${F}`;
    if (open(-1, 0)) edge += `M${px + 1} ${py}v${F}`;
    if (open(1, 0)) edge += `M${px + F - 1} ${py}v${F}`;
    if (open(0, -1)) edge += `M${px} ${py + F - 1}h${F}`;
    for (const dx of [9, 24]) {
      const w = box(px + dx, py + 15, 7, 11);
      if (pick(x * 13 + y * 31 + dx, 4) === 0) lit += w;
      else dark += w;
    }
  });
  return (
    <>
      <path className="dk-sky" d={box(0, 0, W, H)} />
      {[0.45, 0.62, 0.77, 0.9].map((t, i) => (
        <path key={t} className={`dk-dusk dk-dusk-${i}`} d={box(0, H * t, W, H * (1 - t))} />
      ))}
      <g className="dk-stars">
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={pick(i * 3 + 5, W)} cy={pick(i * 5 + 2, Math.round(H * 0.55))} r={i % 5 === 0 ? 1.6 : 0.9} />
        ))}
      </g>
      <path className="dk-moon" d={`M${W * 0.17} ${H * 0.09}a19 19 0 1 0 17 27a15 15 0 0 1-17-27z`} />
      <path className="dk-far" d={far.houses} />
      <path className="dk-far-win" d={far.windows} />
      <path className="dk-near" d={near.houses} />
      <path className="dk-near-win" d={near.windows} />
      <path className="dk-roof" d={fill} />
      <path className="dk-win" d={dark} />
      <path className="dk-win-on" d={lit} />
      <path className="dk-edge" d={edge} />
      <path className="dk-top" d={top} />
    </>
  );
});

const SPARK = 'M20 7q2.2 10.8 13 13q-10.8 2.2-13 13q-2.2-10.8-13-13q10.8-2.2 13-13z';

/** Kleiner Funke für Zähler und Abschluss. */
export const SparkIcon = () => (
  <svg className="dk-icon" viewBox="5 5 30 30" aria-hidden="true" focusable="false">
    <path className="dk-spark" d={SPARK} />
  </svg>
);

type Pose = 'steht' | 'lauf-a' | 'lauf-b' | 'springt' | 'faellt';

/** Beine und Schweif je Haltung; Körper und Kopf bleiben gleich und kippen im Sprung. */
const LIMBS: Record<Pose, { legs: string; tail: string; tilt: number }> = {
  steht: { legs: 'M12 27V37.5M16 28V37.5M24 28V37.5M28 27V37.5', tail: 'M10 25C3 24 2 17 5 11', tilt: 0 },
  'lauf-a': { legs: 'M12 26L5 36M15 28L10 37.5M25 28L31 37.5M28 26L36 35', tail: 'M10 24C5 23 3 18 0 16', tilt: 0 },
  'lauf-b': { legs: 'M12 27L17 37.5M15 28L20 36M25 28L20 37M28 27L24 37.5', tail: 'M10 24C4 25 2 20 1 14', tilt: 0 },
  springt: { legs: 'M12 26L4 33M14 28L8 36M26 27L34 31M28 25L37 27', tail: 'M10 25C5 27 3 31 -1 32', tilt: -20 },
  faellt: { legs: 'M12 27L9 36M16 28L15 37M25 28L29 37M28 26L34 34', tail: 'M10 24C6 20 7 13 3 8', tilt: 10 },
};

const BODY = 'M9 25C9 20 15 19.5 21 20L30 20C32 24 31.5 30 26 30.5H14C10.5 30.5 9 28 9 25z';
const HEAD = 'M21.5 14.5L21 4.5L27 8.5H31L36.5 4.5L37 14.5C37 20 33.5 22.5 29.2 22.5C25 22.5 21.5 20 21.5 14.5z';
/** Geisterkatze: ein einziger Umriss, damit die gestrichelte Kontur nirgends doppelt läuft. */
const GHOST =
  'M9 21C5 19 5 14 7 10L4 9C0 15 1 23 9 26V37.5H14V31H23V37.5H28V30C31 28 31 25 31 22.5C35 21.5 37 18.5 37 14.5L36.5 4.5L31 8.5H27L21 4.5L21.5 14.5C21.5 17 22 18.5 23.5 20H14C12 20 10.5 20.3 9 21z';

function Cat({ pose, ghost }: { pose: Pose; ghost: boolean }) {
  const { legs, tail, tilt } = LIMBS[pose];
  return (
    <g transform={`rotate(${tilt} 20 26)`}>
      {ghost ? (
        <path className="dk-ghost" d={GHOST} />
      ) : (
        <>
          <path className="dk-limb" d={tail} />
          <path className="dk-limb" d={legs} />
          <path className="dk-cat" d={BODY} />
          <path className="dk-cat" d={HEAD} />
          <path className="dk-collar" d="M23.5 21.8Q28 24.5 33.5 21.5" />
        </>
      )}
      <path className="dk-eye" d="M27 12.5v3.5M33 12.5v3.5" />
    </g>
  );
}

/** Drohne von der Seite: zwei Rotoren, ein Auge und ein Pfeil in Flugrichtung. */
const Drone = () => (
  <>
    <path className="dk-drone-line" d="M3 12h14M23 12h14M10 12v6M30 12v6" />
    <path className="dk-drone" d="M8 18h24l4 6-6 8H12l-6-6z" />
    <path className="dk-drone-eye" d="M21 20.5l6.5 4.5-6.5 4.5z" />
    <path className="dk-drone-line" d="M14 32v4M26 32v4" />
  </>
);

/** Nach dem letzten Zug kommt die Katze zur Ruhe. */
function useRunning(moves: number, glide: boolean): boolean {
  const [settled, setSettled] = useState(moves);
  useEffect(() => {
    const id = setTimeout(() => setSettled(moves), SETTLE_MS);
    return () => clearTimeout(id);
  }, [moves]);
  return glide && moves !== settled;
}

/** Verschiebt über CSS (`transition` in arcade.css): Ein neuer Zug übernimmt aus der laufenden Bewegung heraus. */
const At = ({ x, className, children }: { x: number; className: string; children: ReactNode }) => (
  <g className={className} style={{ transform: `translateX(${x}px)` }}>
    {children}
  </g>
);

/**
 * Das Spielfeld als Bild, ohne Bedienung und für Screenreader unsichtbar: Was zu sehen ist, sagen „Umschauen“ und die
 * Ansagen. Bewegung kommt nur aus Zügen; steht die Katze, steht alles.
 */
export function Board({ level, view, glide, ghost = false }: { level: Level; view: BoardView; glide: boolean; ghost?: boolean }) {
  const { run, dy, spawn, round, hit } = view;
  const W = width(level) * F;
  const H = height(level) * F;
  const top = (y: number) => H - (y + 1) * F;
  const running = useRunning(run.moves.length, glide);
  const air = !solid(level, run.x, run.y - 1);
  const pose: Pose = air ? (dy > 0 || run.steig > 0 ? 'springt' : 'faellt') : running && /links|rechts/.test(run.moves.at(-1) ?? '') ? (run.moves.length % 2 ? 'lauf-a' : 'lauf-b') : 'steht';
  const bump = run.events.includes('wand') && !hit;
  // Oben am Bogen wird die Bewegung weich, der Fall beginnt sanft.
  const arc = dy > 0 && run.steig === 0 ? 'dk-apex' : dy < 0 && run.moves.length > 1 && air ? 'dk-drop' : '';
  return (
    <svg className={`dk-board ${glide ? 'glide' : ''}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <Scenery level={level} />
      {cells(level, 'T').map(({ x, y }) => (
        <g key="exit" className={`dk-exit ${run.done ? 'on' : ''}`} transform={`translate(${x * F} ${top(y)})`}>
          <path className="dk-exit-in" d="M7 40V15a13 13 0 0 1 26 0V40z" />
          <path className="dk-exit-line" d="M7 40V15a13 13 0 0 1 26 0V40" />
          <path className="dk-exit-line" d="M13 23h13M21 17.5l5.5 5.5-5.5 5.5" />
        </g>
      ))}
      {cells(level, 'S').map(({ x, y }) => (
        <g key="sign" className={`dk-sign ${run.sign ? 'on' : ''}`} transform={`translate(${x * F} ${top(y)})`}>
          <path className="dk-sign-line" d="M20 27V40M14 40h12" />
          <path className="dk-sign-plate" d="M5 5h30v22H5z" />
          <path className="dk-sign-mark" d="M20 9l2.2 4.7 5.1.6-3.8 3.5 1 5.1-4.5-2.5-4.5 2.5 1-5.1-3.8-3.5 5.1-.6z" />
        </g>
      ))}
      <g key={`f${round}`}>
        {cells(level, '*').map(({ x, y }) => {
          const got = run.taken.includes(`${x},${y}`);
          return (
            <g key={`${x},${y}`} transform={`translate(${x * F} ${top(y)})`} data-spark={got ? 'geholt' : 'da'}>
              {got ? (
                <circle className="dk-pop" cx="20" cy="20" r="17" />
              ) : (
                <>
                  <circle className="dk-spark-halo" cx="20" cy="20" r="15" />
                  <path className="dk-spark" d={SPARK} />
                </>
              )}
            </g>
          );
        })}
      </g>
      <g key={`d${round}`}>
        {activeDrones(run).map((d, i) => {
          const { from, to } = level.drones[i];
          return (
            <g key={i} transform={`translate(0 ${top(d.y)})`} data-drone={d.dir === 1 ? 'rechts' : 'links'}>
              <path className="dk-track" d={`M${from * F + 20} 38H${to * F + 20}`} />
              <At x={d.x * F} className="dk-slide">
                <g transform={d.dir === 1 ? undefined : 'matrix(-1 0 0 1 40 0)'}>
                  <Drone />
                </g>
              </At>
            </g>
          );
        })}
      </g>
      {hit && <circle key={`h${spawn}`} className="dk-hit" cx={hit.x * F + 20} cy={top(hit.y) + 20} r="19" />}
      <g key={`k${spawn}`} className="dk-spawn" data-cat={pose}>
        <At x={run.x * F} className="dk-slide">
          <g className={`dk-lift ${arc}`} style={{ transform: `translateY(${top(run.y)}px)` }}>
            <g transform={run.facing === 1 ? undefined : 'matrix(-1 0 0 1 40 0)'}>
              <g key={bump ? run.moves.length : 'frei'} className={bump ? 'dk-bump' : undefined}>
                <Cat pose={pose} ghost={ghost} />
              </g>
            </g>
          </g>
        </At>
      </g>
    </svg>
  );
}
