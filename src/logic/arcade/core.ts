import { RULE_IDS, RULE_LIMITS } from './levels';
import type { Drone, GameRun, Level, Move, RuleCard, RuleId, Rules, StepEvent } from './types';

/** So viele Züge hat eine Runde höchstens; danach hilft nur „Von vorn“. Hält auch das Nachspielen klein. */
export const MAX_MOVES = 2_000;

export const width = (level: Level) => level.rows[0].length;
export const height = (level: Level) => level.rows.length;

/** Zeichen auf einem Feld; außerhalb ist alles fest. */
export const tile = (level: Level, x: number, y: number): string => level.rows[height(level) - 1 - y]?.[x] ?? '#';
export const solid = (level: Level, x: number, y: number): boolean => tile(level, x, y) === '#';

function find(level: Level, sign: string): { x: number; y: number } {
  const row = level.rows.findIndex((r) => r.includes(sign));
  return { x: level.rows[row].indexOf(sign), y: height(level) - 1 - row };
}

/** Zahl der Funken auf dem Feld: mehr geht in einer Runde nie. */
export const sparksOf = (level: Level): number => level.rows.join('').split('*').length - 1;

export function clampRules(rules: Rules): Rules {
  const fit = (id: RuleId) => Math.min(RULE_LIMITS[id].max, Math.max(RULE_LIMITS[id].min, Math.round(rules[id])));
  return Object.fromEntries(RULE_IDS.map((id) => [id, fit(id)])) as Record<RuleId, number>;
}

export function start(level: Level, rules: Rules): GameRun {
  return {
    ...find(level, 'K'),
    steig: 0,
    facing: 1,
    taken: [],
    drones: level.drones.map(({ x, y, dir }) => ({ x, y, dir })),
    rules: clampRules(rules),
    moves: [],
    events: [],
    sign: false,
    done: false,
  };
}

/** Regler mitten in der Runde: Position und Funken bleiben. */
export const withRules = (run: GameRun, rules: Rules): GameRun => ({ ...run, rules: clampRules(rules) });

export const activeDrones = (run: GameRun): readonly Drone[] => run.drones.slice(0, run.rules.drohnen);

function applyCard(rules: Rules, then: RuleCard['then']): Rules {
  if (then === 'sprung') return clampRules({ ...rules, sprungkraft: rules.sprungkraft + 1 });
  if (then === 'drohne-dazu') return clampRules({ ...rules, drohnen: rules.drohnen + 1 });
  return then === 'schwerkraft' ? { ...rules, schwerkraft: rules.schwerkraft > 0 ? 0 : 1 } : rules;
}

/**
 * Ein Zug, immer in dieser Reihenfolge: Sprung (nur vom Boden), ein Feld zur Seite, ein Feld steigen oder bis zu
 * `schwerkraft` Felder fallen, dann fliegen die Drohnen. Eine Berührung schickt die Katze an den Start; Funken bleiben.
 * Am Ausgang ist die Runde zu Ende.
 */
export function step(level: Level, run: GameRun, move: Move, card: RuleCard | null = null): GameRun {
  if (run.done || run.moves.length >= MAX_MOVES) return run;
  const { rules } = run;
  const home = find(level, 'K');
  const events: StepEvent[] = [];
  const taken = [...run.taken];
  let { x, y, steig, facing, sign } = run;
  let done = false as boolean;
  let hit = false as boolean;
  const drones = run.drones.map((d) => ({ ...d }));
  const active = drones.slice(0, rules.drohnen);

  /** Die Katze betritt ein Feld. */
  const enter = () => {
    if (hit || done) return;
    if (active.some((d) => d.x === x && d.y === y)) {
      hit = true;
      return;
    }
    const t = tile(level, x, y);
    if (t === '*' && !taken.includes(`${x},${y}`)) {
      taken.push(`${x},${y}`);
      events.push('funke');
    }
    if (t === 'S' && !sign) {
      sign = true;
      events.push('schild');
    }
    if (t === 'T') done = true;
  };

  if (move === 'springen' && solid(level, x, y - 1)) {
    steig = rules.sprungkraft;
    events.push('sprung');
  }
  if (move === 'links' || move === 'rechts') {
    facing = move === 'links' ? -1 : 1;
    if (solid(level, x + facing, y)) events.push('wand');
    else {
      x += facing;
      enter();
    }
  }
  if (!hit && !done) {
    if (steig > 0) {
      if (solid(level, x, y + 1)) steig = 0;
      else {
        y += 1;
        steig -= 1;
        enter();
      }
    } else {
      let fell = false;
      for (let i = 0; i < rules.schwerkraft && !hit && !done && !solid(level, x, y - 1); i++) {
        y -= 1;
        fell = true;
        enter();
      }
      if (fell && !hit && solid(level, x, y - 1)) events.push('gelandet');
    }
  }
  // Wer am Ausgang ist, ist in Sicherheit.
  for (let i = 0; i < rules.drohnentempo && !done; i++) {
    active.forEach((d, n) => {
      const def = level.drones[n];
      if (d.x + d.dir < def.from || d.x + d.dir > def.to) d.dir = d.dir === 1 ? -1 : 1;
      d.x += d.dir;
      if (!hit && d.x === x && d.y === y) hit = true;
    });
  }
  const back = () => {
    ({ x, y } = home);
    steig = 0;
  };
  if (hit) {
    events.push('drohne');
    back();
  }
  if (done) events.push('tuer');

  let next = rules;
  if (card && !done && events.includes(card.when)) {
    if (card.then === 'start') back();
    else next = applyCard(rules, card.then);
  }
  return { x, y, steig, facing, taken, drones, rules: next, moves: [...run.moves, move], events, sign, done };
}

/** Eine ganze Runde aus ihren Zügen: das, was der Server tut. */
export const replay = (level: Level, rules: Rules, moves: readonly Move[]): GameRun => moves.reduce((run, m) => step(level, run, m), start(level, rules));
