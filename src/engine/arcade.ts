/**
 * Aktionen der „Dachkatze“ (Mission 9). Die Oberfläche meldet nur, was jemand getan hat; ob ein Schritt geschafft ist,
 * rechnet der Reducer mit dem Kern aus `logic/arcade` selbst nach. Nichts davon zählt als Fehlversuch.
 */
import { bauDial, GRENZE_TASK, KARTE_TASK, M9, RUNDE_DIAL, TESTZETTEL, ZETTEL_MAX } from '../content/de/arcade';
import { MAX_MOVES, replay } from '../logic/arcade/core';
import { compare, withinLimit } from '../logic/arcade/judge';
import { DACH, RULE_IDS, STANDARD } from '../logic/arcade/levels';
import type { Move, Rules } from '../logic/arcade/types';
import { dialOf, marksOf } from '../logic/registers';
import { MISSION_CLOSED_EVENT, type GameState } from './types';

export type ArcadeAction =
  /** Eine Runde bis zum Ausgang, mit den normalen Regeln. */
  | { type: 'arcadePlayed'; moves: readonly Move[]; now: number }
  /** Zettel mit dieser Zahl abschicken. */
  | { type: 'arcadeClaim'; funken: number; now: number }
  /** Prüfung einbauen: ins Spiel oder auf den Server. */
  | { type: 'arcadePlace'; where: 'spiel' | 'server'; now: number }
  /** Obergrenze gegen die vier Testzettel laufen lassen. */
  | { type: 'arcadeLimit'; limit: number; now: number }
  /** Ab jetzt schickt das Spiel die Züge mit. */
  | { type: 'arcadeMoves'; now: number }
  /** Gegenprobe: Runde mit eigenen Werten an den Server schicken. */
  | { type: 'arcadeSend'; rules: Rules; moves: readonly Move[]; now: number };

const whole = (n: number) => Number.isInteger(n) && Math.abs(n) <= ZETTEL_MAX;

export function arcadeAction(s: GameState, a: ArcadeAction, beat: string | undefined, emit: (s: GameState, event: string) => GameState): GameState {
  switch (a.type) {
    case 'arcadePlayed': {
      if (beat !== 'm9-spielen' || a.moves.length > MAX_MOVES) return s;
      const run = replay(DACH, STANDARD, a.moves);
      return run.done ? emit({ ...s, dials: { ...s.dials, [RUNDE_DIAL]: run.taken.length } }, M9.gespielt) : s;
    }
    case 'arcadeClaim':
      // Die echte Zahl zu schicken ist in Ordnung, aber noch keine Fälschung.
      return beat === 'm9-zettel' && whole(a.funken) && a.funken !== dialOf(s, RUNDE_DIAL) ? emit(s, M9.gefaelscht) : s;
    case 'arcadePlace':
      return beat === 'm9-wohin' ? emit(s, a.where === 'server' ? M9.amServer : M9.imSpiel) : s;
    case 'arcadeLimit': {
      if (beat !== 'm9-grenze' || !whole(a.limit) || a.limit < 0) return s;
      const seen = new Set(marksOf(s, GRENZE_TASK));
      if (TESTZETTEL.some((z) => z.ehrlich && !withinLimit(z, a.limit))) seen.add('streng');
      if (TESTZETTEL.some((z) => !z.ehrlich && withinLimit(z, a.limit))) seen.add('locker');
      const next = { ...s, marks: { ...s.marks, [GRENZE_TASK]: [...seen] } };
      return seen.size === 2 ? emit(next, M9.grenze) : next;
    }
    case 'arcadeMoves':
      return beat === 'm9-nachspielen' ? emit(s, M9.zuege) : s;
    case 'arcadeSend':
      if (beat !== 'm9-nachspielen' || !s.flags.includes(M9.zuege) || a.moves.length > MAX_MOVES) return s;
      return compare(a.rules, a.moves).gebremst ? emit(s, M9.gegenprobe) : s;
  }
}

const KEEP_FLAGS = (f: string) => f === MISSION_CLOSED_EVENT('m9') || f.startsWith('choice:m9-');
const KEEP_HANDBOOK = ['rechner-server', 'eigenes-spiel'];

/**
 * Ein neuer Spielstand ersetzt den alten. Wer Mission 9 geschafft hat, nimmt ihr Ergebnis mit: das Mappenblatt, ihre
 * Handbuch-Einträge, die Spielwerkstatt mit den eigenen Werten und den Hackernamen als Vorschlag, sonst nichts. Ohne abgeschlossene Mission 9 bleibt alles neu.
 */
export function keepArcade(old: GameState, fresh: GameState): GameState {
  if (!old.flags.includes(MISSION_CLOSED_EVENT('m9'))) return fresh;
  const dials = RULE_IDS.map(bauDial).filter((d) => Object.hasOwn(old.dials, d));
  const union = <T,>(a: readonly T[], b: readonly T[]) => [...new Set([...a, ...b])];
  return {
    ...fresh,
    name: fresh.name ?? old.name,
    apps: union(fresh.apps, ['dachkatze']),
    handbook: union(fresh.handbook, KEEP_HANDBOOK.filter((h) => old.handbook.includes(h))),
    flags: union(fresh.flags, old.flags.filter(KEEP_FLAGS)),
    dials: { ...fresh.dials, ...Object.fromEntries(dials.map((d) => [d, old.dials[d]])) },
    marks: { ...fresh.marks, ...(Object.hasOwn(old.marks, KARTE_TASK) ? { [KARTE_TASK]: old.marks[KARTE_TASK] } : {}) },
  };
}
