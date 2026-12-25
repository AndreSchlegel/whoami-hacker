import { ui } from '../text';
import { activeDrones, height, solid, sparksOf, tile, width } from './core';
import type { GameRun, Level, StepEvent } from './types';

/** Texte zum Spielfeld: „Umschauen“ und kurze Ansagen. Abstände immer in Feldern, von der Katze aus. */

export const sparksText = (n: number): string => (n === 1 ? ui('arcade.funke') : ui('arcade.funken', { n: String(n) }));

const fields = (n: number): string => (n === 1 ? ui('arcade.schau.feld') : ui('arcade.schau.felder', { n: String(n) }));

/** „2 Felder rechts, 3 hoch“ */
function where(run: GameRun, to: { x: number; y: number }): string {
  const dx = to.x - run.x;
  const dy = to.y - run.y;
  const parts: Array<[number, string]> = [
    [Math.abs(dx), ui(dx < 0 ? 'arcade.schau.nach.links' : 'arcade.schau.nach.rechts')],
    [Math.abs(dy), ui(dy < 0 ? 'arcade.schau.nach.runter' : 'arcade.schau.nach.hoch')],
  ];
  const used = parts.filter(([n]) => n > 0);
  return used.map(([n, dir], i) => `${i === 0 ? fields(n) : n} ${dir}`).join(', ') || ui('arcade.schau.hier');
}

function nearest<T extends { x: number; y: number }>(run: GameRun, all: readonly T[]): T | null {
  const far = (p: T) => Math.abs(p.x - run.x) + Math.abs(p.y - run.y);
  return all.reduce<T | null>((best, p) => (best && far(best) <= far(p) ? best : p), null);
}

/** Alle Felder mit einem Zeichen. */
export function cells(level: Level, sign: string): Array<{ x: number; y: number }> {
  return level.rows.flatMap((row, r) => [...row].flatMap((c, x) => (c === sign ? [{ x, y: height(level) - 1 - r }] : [])));
}

function side(level: Level, run: GameRun, dir: 1 | -1): string {
  const seite = ui(dir === 1 ? 'arcade.schau.rechts' : 'arcade.schau.links');
  let free = 0;
  while (!solid(level, run.x + dir * (free + 1), run.y)) free++;
  const x = run.x + dir * (free + 1);
  let n = 0;
  while (run.y + n < height(level) && tile(level, x, run.y + n) === '#') n++;
  const was = x < 0 || x >= width(level) ? ui('arcade.schau.rand') : ui('arcade.schau.wand', { n: String(n) });
  return free === 0 ? ui('arcade.schau.direkt', { seite, was }) : ui('arcade.schau.frei', { seite, n: fields(free), was });
}

/** „Umschauen“: Wände, nächste Drohne, nächster Funke, Schild und Ausgang. */
export function look(level: Level, run: GameRun): string {
  const drone = nearest(run, activeDrones(run));
  const spark = nearest(run, cells(level, '*').filter((c) => !run.taken.includes(`${c.x},${c.y}`)));
  const sign = run.sign ? null : nearest(run, cells(level, 'S'));
  const exit = nearest(run, cells(level, 'T'));
  return [
    side(level, run, 1),
    side(level, run, -1),
    drone
      ? ui('arcade.schau.drohne', { wo: where(run, drone), richtung: ui(drone.dir === 1 ? 'arcade.schau.nach.rechts' : 'arcade.schau.nach.links') })
      : ui('arcade.schau.keineDrohne'),
    spark ? ui('arcade.schau.funke', { wo: where(run, spark) }) : sparksOf(level) > 0 && ui('arcade.schau.keinFunke'),
    sign && ui('arcade.schau.schild', { wo: where(run, sign) }),
    exit && ui('arcade.schau.ausgang', { wo: where(run, exit) }),
  ]
    .filter(Boolean)
    .join(' ');
}

const place = (level: Level, run: GameRun): string => {
  const at = { x: String(run.x + 1), n: String(run.y - 1) };
  if (!solid(level, run.x, run.y - 1)) return ui('arcade.ort.luft', at);
  return ui(run.y === 1 ? 'arcade.ort.boden' : 'arcade.ort.dach', at);
};

/** Schluss einer Runde. */
export const doneText = (level: Level, run: GameRun): string =>
  [ui('arcade.geschafft'), sparksOf(level) > 0 && (run.taken.length ? `${sparksText(run.taken.length)}.` : ui('arcade.ohneFunken'))].filter(Boolean).join(' ');

/** Rückmeldung nach einem Drohnentreffer. */
export const hitText = (run: GameRun): string => [ui('arcade.sagt.drohne'), run.taken.length > 0 && ui('arcade.sagt.bleiben')].filter(Boolean).join(' ');

/** Kurze Ansage nach einem Zug oder nach dem Loslassen: was seit der letzten Ansage passiert ist und wo die Katze jetzt ist. */
export function tell(level: Level, run: GameRun, events: readonly StepEvent[]): string {
  if (run.done) return doneText(level, run);
  const sparks = events.filter((e) => e === 'funke').length;
  return [
    sparks === 1 && ui('arcade.sagt.funke'),
    sparks > 1 && ui('arcade.sagt.funkenNeu', { n: String(sparks) }),
    events.includes('schild') && ui('arcade.sagt.schild'),
    events.includes('drohne') && hitText(run),
    // Nur, wenn die Katze zuletzt an der Wand stand.
    run.events.includes('wand') && ui(run.facing === 1 ? 'arcade.sagt.wand.rechts' : 'arcade.sagt.wand.links'),
    place(level, run),
  ]
    .filter(Boolean)
    .join(' ');
}
