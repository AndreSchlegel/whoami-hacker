import { bauDial, KARTE_TASK, LAMPEN, M9, PIXEL_LAMPEN, THEN_IDS, WHEN_IDS, ZETTEL_MAX } from '../../../content/de/arcade';
import { BEATS } from '../../../content/de/story';
import type { GameState } from '../../../engine/types';
import { BOOST, BOOST_DEMO, DACH_DEMO, RULE_IDS, STANDARD } from '../../../logic/arcade/levels';
import type { Move, RuleCard, RuleId, Rules } from '../../../logic/arcade/types';
import { dialOf, marksOf } from '../../../logic/registers';

/** Reine Rechnungen der App „Dachkatze“, ohne DOM. */

export const SCHRITTE = ['spielen', 'zettel', 'wohin', 'grenze', 'nachspielen', 'lampen', 'werkstatt'] as const;
export type Schritt = (typeof SCHRITTE)[number];

/** Ansicht aus dem Spielstand. Außerhalb der Schritte von Mission 9 (Abschluss, andere Mission) gehört das Spiel dem Kind. */
export function schrittVon(state: Pick<GameState, 'beat' | 'flags'>): Schritt {
  if (state.flags.includes('mission.closed:m9')) return 'werkstatt';
  const beat = BEATS[state.beat]?.id;
  return SCHRITTE.find((s) => `m9-${s}` === beat) ?? 'werkstatt';
}

/** 999.999 mit Punkt und echtem Minuszeichen. */
export const zahl = (n: number): string => n.toLocaleString('de-DE').replace('-', '−');

export type ZahlFehler = 'leer' | 'zeichen' | 'gross';
/** Getippte ganze Zahl: nur Ziffern und ein Minus davor. */
export function leseZahl(text: string): { n: number } | { fehler: ZahlFehler } {
  const t = text.trim().replace('−', '-');
  if (t === '') return { fehler: 'leer' };
  if (!/^-?\d+$/.test(t)) return { fehler: 'zeichen' };
  const n = Number(t);
  // `+ 0` macht aus −0 eine 0.
  return Math.abs(n) > ZETTEL_MAX ? { fehler: 'gross' } : { n: n + 0 };
}

export interface Kette {
  an: number;
  /** Sieht man noch, welche Lampen von Pixel sind? */
  erkennbar: boolean;
}
/** Pixels Lampen hängen schon; der Server zählt jede behauptete Zahl einfach dazu. */
export function kette(funken: number): Kette {
  const summe = PIXEL_LAMPEN + funken;
  return { an: Math.min(LAMPEN, Math.max(0, summe)), erkennbar: funken >= 0 && summe < LAMPEN };
}

/** Fertige Runde für „Vorspielen lassen“, falls es für diese Werte eine gibt. */
export function vorspiel(rules: Rules, card: RuleCard | null = null): readonly Move[] | undefined {
  if (card || RULE_IDS.some((id) => id !== 'sprungkraft' && rules[id] !== STANDARD[id])) return undefined;
  if (rules.sprungkraft === STANDARD.sprungkraft) return DACH_DEMO;
  return rules.sprungkraft === BOOST ? BOOST_DEMO : undefined;
}

export const bauRegeln = (state: Pick<GameState, 'dials'>): Rules =>
  Object.fromEntries(RULE_IDS.map((id) => [id, dialOf(state, bauDial(id))])) as Record<RuleId, number>;

/** Karte aus den Markierungen; nur vollständig gilt sie. */
export function bauKarte(state: Pick<GameState, 'marks'>): RuleCard | null {
  const marks = marksOf(state, KARTE_TASK);
  const when = WHEN_IDS.find((w) => marks.includes(w));
  const then = THEN_IDS.find((t) => marks.includes(t));
  return when && then ? { when, then } : null;
}

export const zuegeAn = (state: Pick<GameState, 'flags'>): boolean => state.flags.includes(M9.zuege);
