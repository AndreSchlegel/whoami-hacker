/** Reine Logik des Übungsraums (Mission 7: Wortfilter, Regel, Protokoll; Mission 8: Fortschritt). Kein Zustand, kein Zufall. */
import {
  CARD_COUNT, FITTING, GREETING_B_NEVER, GROUPS, HELPERS, NOTE_ORDER, SAM_NEEDED, SECRETS, SORT_GROUPS, SWITCHES,
  type FeatureId, type GroupId, type LogLineId, type SwitchId,
} from '../content/de/uebungsraum';
import type { TextKey } from '../content/de/texts';
import type { GameState } from '../engine/types';
import { dialOf, marksOf } from './registers';

type Registers = Pick<GameState, 'marks' | 'dials'>;

/** Eine Regel meldet eine Gruppe, wenn alle gewählten Merkmale zutreffen (D4). */
export const ruleHits = (rule: readonly FeatureId[]): GroupId[] => GROUPS.filter((g) => rule.every((f) => g.features.includes(f))).map((g) => g.id);

export type RuleResult = 'leer' | 'fehlt' | 'zuviel' | 'ok';
export function ruleResult(rule: readonly FeatureId[]): RuleResult {
  if (rule.length === 0) return 'leer';
  const hits = ruleHits(rule);
  if (!hits.includes('klasse')) return 'fehlt';
  return hits.includes('kicken') || hits.includes('referat') ? 'zuviel' : 'ok';
}

export type SwitchState = Record<SwitchId, boolean>;
/** Zeile im Protokoll, die zu einem Schalter gehört. */
const LINE_OF: Record<SwitchId, LogLineId> = { petrovic: 'petrovic', vertretung: 'vertretung', eingang: 'sam', gruppe: 'gruppe' };
/** Reihenfolge der Zeilen im Protokoll. */
const LINE_ORDER: readonly SwitchId[] = ['petrovic', 'vertretung', 'eingang', 'gruppe'];

export interface Protocol {
  /** Zeilen nach der Kopfzeile: genau eine je eingeschaltetem Schalter. */
  lines: LogLineId[];
  /** Was jetzt fehlt oder noch schadet. */
  notes: TextKey[];
  /** Nur „Gruppe informieren“ ist aus. */
  closed: boolean;
}
export function protocol(on: SwitchState): Protocol {
  const notes: TextKey[] = [];
  if (!on.petrovic) notes.push('room.m7.aus.petrovic');
  if (!on.eingang) notes.push('room.m7.aus.eingang');
  if (!on.vertretung) notes.push('room.m7.aus.vertretung');
  if (on.gruppe) notes.push('room.m7.aus.gruppe');
  return { lines: LINE_ORDER.filter((s) => on[s]).map((s) => LINE_OF[s]), notes, closed: notes.length === 0 };
}

/** Aktuelle Stellung der Schalter. */
export const switchState = (s: Registers): SwitchState => Object.fromEntries(SWITCHES.map((id) => [id, dialOf(s, `m7-leck-${id}`) === 1])) as SwitchState;

// ── Schritt fertig? Erst dann zeigt der Übungsraum „Weiter“. ──
export const groupsDone = (s: Registers) => SORT_GROUPS.every((g) => marksOf(s, 'm7-gruppen').includes(`${g}-${FITTING[g]}`));
export const ruleDone = (s: Registers) => marksOf(s, 'm7-regel').includes('gefunden');
export const samDone = (s: Registers) => SAM_NEEDED.every((o) => marksOf(s, 'm7-sam').includes(o));
/** Stellung bei der letzten Testmeldung. */
export const sentState = (s: Registers): SwitchState => Object.fromEntries(SWITCHES.map((id) => [id, marksOf(s, 'm7-meldung').includes(id)])) as SwitchState;
export const leakDone = (s: Registers) =>
  marksOf(s, 'm7-zeilen').includes('gruppe') && marksOf(s, 'm7-meldung').includes('zwei') && protocol(sentState(s)).closed;
export function greetingDone(s: Registers): boolean {
  const b = dialOf(s, 'm7-text-b');
  return dialOf(s, 'm7-text-a') > 0 && b > 0 && b !== GREETING_B_NEVER;
}

export const notesDone = (s: Registers) => NOTE_ORDER.every((n) => marksOf(s, 'm8-zettel').some((m) => m.startsWith(`${n}-`)));
export const secretsDone = (s: Registers) => SECRETS.every((k) => marksOf(s, 'm8-geheimnis').includes(k));
export const helperOf = (s: Registers) => HELPERS.find((h) => marksOf(s, 'm8-weg').includes(h));
export const pathDone = (s: Registers) => helperOf(s) !== undefined && ['zeigen', 'sichern', 'schuld'].every((k) => marksOf(s, 'm8-weg').includes(k));
export const cardDone = (s: Registers) => marksOf(s, 'm8-karte').length === CARD_COUNT;
