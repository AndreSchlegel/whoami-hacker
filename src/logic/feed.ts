/** Rechenregeln des Feed-Labors (Mission 5, design.md D3 bis D9): reine Funktionen mit ganzen Zahlen. */
import {
  BLAME_CARD, BOX_SOLUTION, FOLLOW_VALUE, HYPE_STRONG, LABS, POSTS, ROUND_SLOTS, ROUNDS, SWYP, TOPICS, TRIES_PER_FAIL, WEIGHT_IDS, brakeDial, triesDial, weightDial,
  type Brakes, type FeedPost, type FeedTopic, type LabId, type TopicId, type WeightId, type Weights,
} from '../content/de/feed';
import type { GameState, Style } from '../engine/types';
import { dialOf } from './registers';

export const topicById = (id: TopicId): FeedTopic => TOPICS.find((t) => t.id === id)!;

export interface Score {
  parts: Weights;
  total: number;
}

const total = (p: Weights) => WEIGHT_IDS.reduce((n, w) => n + p[w], 0);

/** Punkte eines Beitrags mit den Anteilen je Gewicht. */
export function score(post: FeedPost, w: Weights): Score {
  const t = topicById(post.topic);
  const parts: Weights = { look: w.look * t.look, like: w.like * t.likes, follow: w.follow * (post.followed ? FOLLOW_VALUE : 0), hype: w.hype * post.hype };
  return { parts, total: total(parts) };
}

/** Sortierter Feed: meiste Punkte zuerst, bei gleicher Punktzahl der neuere. */
export function rank(w: Weights, posts: readonly FeedPost[] = POSTS): FeedPost[] {
  return [...posts].sort((a, b) => score(b, w).total - score(a, w).total || a.age - b.age);
}

/** Frei einstellbare Gewichte im Stil. */
export const freeWeights = (lab: LabId, style: Style): WeightId[] => WEIGHT_IDS.filter((w) => !(w in LABS[lab][style].fixed));

/** Gewichte im Stil: Feste Werte gewinnen immer gegen die übergebenen. */
export const withFixed = (lab: LabId, style: Style, w: Weights): Weights => ({ ...w, ...LABS[lab][style].fixed });

/** Swyps Reihenfolge auf den geprüften Plätzen: je Platz, ob der Nachbau stimmt. */
export function placeHits(style: Style, w: Weights): boolean[] {
  const mine = rank(withFixed('nachbau', style, w));
  return rank(SWYP).slice(0, LABS.nachbau[style].places).map((p, i) => mine[i].id === p.id);
}

export const matches = (style: Style, w: Weights): boolean => placeHits(style, w).every(Boolean);

export interface Wish {
  id: 1 | 2 | 3 | 4 | 5 | 6;
  ok: boolean;
}

/** Mos Wunschzettel (D9). Wunsch 6 gibt es nur im Stil root. */
export function wishes(style: Style, weights: Weights, brakes: Brakes): Wish[] {
  const w = withFixed('umbau', style, weights);
  const feed = rank(w);
  const five = feed.slice(0, 5);
  const list: Wish[] = [
    { id: 1, ok: feed.slice(0, 3).filter((p) => p.followed).length === POSTS.filter((p) => p.followed).length },
    { id: 2, ok: new Set(five.map((p) => p.topic)).size >= 4 },
    { id: 3, ok: five.filter((p) => p.hype >= HYPE_STRONG).length <= 1 },
    { id: 4, ok: brakes.ende === 1 },
    { id: 5, ok: brakes.autoplay === 0 },
  ];
  return style === 'root' ? [...list, { id: 6, ok: w.look >= 1 }] : list;
}

export const allWishes = (style: Style, w: Weights, b: Brakes): boolean => wishes(style, w, b).every((x) => x.ok);

/** Kosten je Wiederholung eines Themas innerhalb einer Runde. */
const REPEAT_COST = 4;
const MAX_LOOK = 5;
/** Ab hier blieb Mo „lang“ hängen; nur dort steigt Hinschauen von Runde zu Runde. */
const LONG = 2;

/** Drei Runden mit je sechs Plätzen (D6). Der Feed verstärkt, wo Mo ohnehin hängen bleibt. */
export function rounds(w: Weights): TopicId[][] {
  const look = Object.fromEntries(TOPICS.map((t) => [t.id, t.look as number])) as Record<TopicId, number>;
  return Array.from({ length: ROUNDS }, () => {
    const shown: TopicId[] = [];
    for (let i = 0; i < ROUND_SLOTS; i++) {
      const points = (t: FeedTopic) =>
        w.look * look[t.id] + w.like * t.likes + w.follow * (t.followed ? FOLLOW_VALUE : 0) + w.hype * t.hype - REPEAT_COST * shown.filter((x) => x === t.id).length;
      // `reduce` mit echtem Größer behält bei Gleichstand das frühere Thema (feste Reihenfolge).
      shown.push(TOPICS.reduce((best, t) => (points(t) > points(best) ? t : best)).id);
    }
    for (const t of TOPICS) if (t.look >= LONG && shown.includes(t.id)) look[t.id] = Math.min(MAX_LOOK, look[t.id] + 1);
    return shown;
  });
}

export const topicCount = (round: readonly TopicId[]): number => new Set(round).size;

/**
 * Auswahl für „Was steht gleich ganz oben?“ (D4): Platz 1 der neuen Rechnung, bisheriger Platz 1 und der nächste noch
 * nicht genannte Platz. Alphabetisch, damit die Reihenfolge nichts verrät.
 */
export function guessOptions(before: Weights, after: Weights): FeedPost[] {
  const next = rank(after);
  const pick = [next[0]];
  for (const p of [rank(before)[0], ...next]) if (pick.length < 3 && !pick.includes(p)) pick.push(p);
  return pick.sort((a, b) => a.title.localeCompare(b.title, 'de'));
}

type Dialled = Pick<GameState, 'dials'> & { settings: Pick<GameState['settings'], 'style'> };

/** Zuletzt angewendete Gewichte im aktuellen Stil. */
export function appliedWeights(s: Dialled, lab: LabId): Weights {
  const w = Object.fromEntries(WEIGHT_IDS.map((id) => [id, dialOf(s, weightDial(lab, id))])) as Weights;
  return withFixed(lab, s.settings.style, w);
}

export const appliedBrakes = (s: Pick<GameState, 'dials'>): Brakes => ({
  ende: dialOf(s, brakeDial('ende')),
  autoplay: dialOf(s, brakeDial('autoplay')),
  push: dialOf(s, brakeDial('push')),
});

/**
 * Fragt das Labor vor der nächsten Berechnung nach einem Tipp? Im Nachbau vor den ersten zwei, im Umbau vor der ersten.
 * Abgeleitet aus dem Zähler für Hilfe-Angebote, damit kein eigener Wert über das Kind gespeichert wird.
 */
export function asksGuess(s: Pick<GameState, 'dials' | 'puzzle'>, lab: LabId): boolean {
  const dial = triesDial(lab);
  if (!Object.hasOwn(s.dials, dial)) return true;
  return lab === 'nachbau' && s.dials[dial] === 1 && !s.puzzle?.totalFails;
}

/** Zähler nach einer Berechnung ohne Lösung; `fail`, wenn sie als Fehlversuch zählt. */
export function nextTry(tries: number): { tries: number; fail: boolean } {
  const n = tries + 1;
  return n >= TRIES_PER_FAIL ? { tries: 0, fail: true } : { tries: n, fail: false };
}

export interface BoxResult {
  ok: boolean;
  /** Erster Platz (ab 1), der nicht passt. */
  wrong: number | null;
  /** Liegt die Karte in der Kette, die Mo die Schuld gibt? */
  blame: boolean;
}

export function checkBox(cards: readonly string[]): BoxResult {
  const i = BOX_SOLUTION.findIndex((c, n) => cards[n] !== c);
  return { ok: i < 0 && cards.length === BOX_SOLUTION.length, wrong: i < 0 ? null : i + 1, blame: cards.includes(BLAME_CARD) };
}
