import type { Move } from '../../logic/arcade/types';

/** Abstand zweier Züge beim Halten: knapp unter 8 je Sekunde. */
export const STEP_MS = 128;
/** Ohne Effekte ruhiger, weil die Figur dann springt statt zu gleiten. */
export const STEP_CALM_MS = 220;
/** Pause vor der ersten Wiederholung, damit ein kurzer Druck genau ein Zug bleibt. */
export const FIRST_MS = 190;
export const FIRST_CALM_MS = 320;
/** So viele Züge wird ein Sprung in der Luft gemerkt, wenn die Taste schon wieder los ist. */
const JUMP_MEMORY = 3;
const MAX_OWED = 3;

export interface Steering {
  /** Taste oder Knopf geht runter. `source` unterscheidet Tasten und Finger, z. B. `ArrowRight`. */
  press(source: string, move: Move): void;
  release(source: string): void;
  /** Genau ein Zug, ohne Halten. */
  tap(move: Move): void;
  /** Kurze Pause; Gehaltenes läuft danach weiter. */
  rest(ms: number): void;
  /** Alles loslassen und Gemerktes vergessen. */
  clear(): void;
}

/**
 * Steuerung ohne Tastenwiederholung des Systems: eigener Takt, gleich schnell auf jedem Gerät. Ein Druck wirkt sofort
 * oder zum nächsten Takt. Läuft die Katze gerade, wird ein Sprung eingeschoben, sobald sie Boden unter den Pfoten hat;
 * die Richtung läuft einfach weiter.
 */
export function createSteering(o: {
  play: (move: Move) => void;
  grounded: () => boolean;
  calm: () => boolean;
  /** Nichts ist mehr gedrückt oder offen (für Ansagen). */
  idle: () => void;
}): Steering {
  const held = new Map<string, Move>();
  /** Gedrückt, aber noch nicht gezogen: Schnelles Tippen geht nicht verloren und behält seine Reihenfolge. */
  let owed: Move[] = [];
  /** So viele Züge wartet der vorderste Sprung schon auf festen Boden. */
  let waited = 0;
  let last = -Infinity;
  let firstAt = -Infinity;
  let restUntil = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const now = () => performance.now();

  const holds = (m: Move) => [...held.values()].includes(m);
  const take = () => {
    waited = 0;
    return owed.shift();
  };
  /** Zuletzt gedrückte Richtung gewinnt. */
  const direction = () => [...held.values()].reverse().find((m) => m === 'links' || m === 'rechts');

  const choose = (): Move | null => {
    const dir = direction();
    if (owed[0] === 'springen' && dir && !o.grounded()) {
      // Sprung mitten im Lauf und noch in der Luft: weiterlaufen und beim Landen springen.
      if (!holds('springen') && waited >= JUMP_MEMORY) take();
      else waited++;
      return dir;
    }
    return take() ?? dir ?? (holds('springen') ? 'springen' : holds('warten') ? 'warten' : null);
  };

  const run = () => {
    const move = choose();
    if (move) {
      last = now();
      o.play(move);
    }
    schedule();
  };

  const schedule = () => {
    clearTimeout(timer);
    // Ein gemerkter Sprung zählt nur, solange die Katze läuft: Nach dem Loslassen passiert nichts mehr.
    if (!held.size && waited > 0) take();
    const fresh = owed.length > 0;
    if (!fresh && !held.size) return o.idle();
    const next = last + (o.calm() ? STEP_CALM_MS : STEP_MS);
    const at = Math.max(next, restUntil, fresh ? -Infinity : firstAt);
    if (at <= now()) run();
    else timer = setTimeout(run, at - now());
  };

  const want = (move: Move) => {
    if (owed.length < MAX_OWED) owed.push(move);
  };

  return {
    press(source, move) {
      if (held.has(source)) return;
      if (!held.size) firstAt = now() + (o.calm() ? FIRST_CALM_MS : FIRST_MS);
      held.set(source, move);
      want(move);
      schedule();
    },
    release(source) {
      if (held.delete(source)) schedule();
    },
    tap(move) {
      want(move);
      schedule();
    },
    rest(ms) {
      restUntil = now() + ms;
    },
    clear() {
      held.clear();
      owed = [];
      waited = 0;
      restUntil = -Infinity;
      schedule();
    },
  };
}
