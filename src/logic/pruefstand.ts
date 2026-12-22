/**
 * Prüfstand (Mission 6, design.md D5 bis D8): Belege prüfen, Geldweg rechnen, Probelauf. Rein, ohne React; gerechnet
 * wird auf den Daten aus `content/de/planino.ts`, nichts steht als fertige Lösung daneben.
 */
import {
  BETRAGSPLAETZE,
  BOGEN,
  dialId,
  GELD,
  HERKUNFT_KARTEN,
  LEISTUNGEN,
  lineById,
  M6,
  MITSCHNITT,
  PROFIL_PLAETZE,
  REGELN,
  SCHALTER_IDS,
  VERMUTUNGEN,
  VORGABE_USER,
  type Betragsplatz,
  type BogenFrage,
  type LogLine,
  type M6Task,
  type Schalter,
  type Stellung,
  type Vermutung,
  type Ziel,
} from '../content/de/planino';
import type { UiKey } from '../content/de/ui';
import type { GameState, Style } from '../engine/types';
import { dialOf, marksOf } from './registers';

// ── Plätze und Karten ──

/** Belegte Plätze aus gespeicherten Einträgen `platz:karte`; bei zwei Einträgen für einen Platz gilt der letzte (D13). */
export function slotsOf(items: readonly string[]): ReadonlyMap<string, string> {
  return new Map(items.map((i) => [i.slice(0, i.indexOf(':')), i.slice(i.indexOf(':') + 1)]));
}
export const itemsOf = (slots: ReadonlyMap<string, string>): string[] => [...slots].map(([p, k]) => `${p}:${k}`);

/** Eintrag für einen Platz setzen (ersetzt den alten) oder mit `null` leeren. */
export function placeCard(items: readonly string[], slot: string, card: string | null): string[] {
  const next = new Map(slotsOf(items));
  next.delete(slot);
  if (card !== null) next.set(slot, card);
  return itemsOf(next);
}

/** Einträge, die gelten: Im Stil user liegt der erste Beleg je Vermutung fest da (D11). */
export function effectiveMarks(items: readonly string[], task: M6Task, style: Style): string[] {
  if (task !== 'm6-profil' || style !== 'user') return itemsOf(slotsOf(items));
  return VERMUTUNGEN.reduce<string[]>((acc, v) => placeCard(acc, `${v}1`, VORGABE_USER[v]), [...items]);
}

// ── Ergebnis einer Prüfung ──

/** Eine Rückmeldung: Text und der Platz, um den es geht (Beschriftung ergänzt die Oberfläche). */
export interface PruefNote {
  key: UiKey;
  slot?: string;
}
export interface PruefResult {
  /** `offen`: Es fehlt noch etwas, das zählt nie als Fehlversuch. */
  status: 'ok' | 'offen' | 'falsch';
  notes: PruefNote[];
}

const empty = (slots: readonly string[]): PruefResult => ({ status: 'offen', notes: slots.map((slot) => ({ key: 'pruef.fb.leer', slot })) });
const result = (notes: PruefNote[]): PruefResult => ({ status: notes.length ? 'falsch' : 'ok', notes });

/** Zuordnung mit fester Antwort je Platz: fehlende Plätze zuerst, sonst eine Rückmeldung je falschem Platz. */
function checkAssignment(items: readonly string[], answer: Readonly<Record<string, string>>, note: (slot: string, card: string) => PruefNote): PruefResult {
  const have = slotsOf(items);
  const missing = Object.keys(answer).filter((p) => !have.has(p));
  if (missing.length) return empty(missing);
  return result(Object.keys(answer).flatMap((p) => (have.get(p) === answer[p] ? [] : [note(p, have.get(p)!)])));
}

// ── Profil (D5) ──

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Liegt die Uhrzeit im Fenster? `bis` kleiner als `von` heißt: über Mitternacht. */
export function inWindow(time: string, von: number, bis: number): boolean {
  const t = minutes(time);
  return von <= bis ? t >= von * 60 && t <= bis * 60 : t >= von * 60 || t <= bis * 60;
}

const says = (l: LogLine): 'ort' | 'schirm' | null => (l.place ? 'ort' : l.kind.startsWith('schirm') ? 'schirm' : null);

/** Belegen diese zwei Zeilen die Vermutung nach `regeln.txt`? `null` = ja, sonst die Rückmeldung. Reihenfolge egal. */
export function checkPair(v: Vermutung, a: LogLine, b: LogLine): UiKey | null {
  const r = REGELN[v];
  if (says(a) !== r.sagt || says(b) !== r.sagt) return 'pruef.fb.profil.art';
  if (r.sagt === 'ort' && a.place !== b.place) return 'pruef.fb.profil.ort';
  const inside = [a, b].filter((l) => inWindow(l.time, r.von, r.bis)).length;
  if (inside < 2) return inside ? 'pruef.fb.profil.zeit' : 'pruef.fb.profil.zeitKeine';
  return a.day === b.day ? 'pruef.fb.profil.tag' : null;
}

export function checkProfile(items: readonly string[]): PruefResult {
  const have = slotsOf(items);
  const missing = PROFIL_PLAETZE.filter((p) => !lineById(have.get(p)));
  // Dieselbe Zeile zweimal ist ein Beleg, nicht zwei (möglich nach einem Stilwechsel): Es fehlt also noch etwas.
  const twice = VERMUTUNGEN.filter((v) => have.has(`${v}1`) && have.get(`${v}1`) === have.get(`${v}2`));
  if (missing.length || twice.length) return { status: 'offen', notes: [...empty(missing).notes, ...twice.map((slot): PruefNote => ({ key: 'pruef.fb.profil.doppelt', slot }))] };
  return result(
    VERMUTUNGEN.flatMap((v): PruefNote[] => {
      const key = checkPair(v, lineById(have.get(`${v}1`))!, lineById(have.get(`${v}2`))!);
      return key ? [{ key, slot: v }] : [];
    }),
  );
}

/** Zeilen, die zeigen, dass die App das Handy nachts selbst geweckt hat: gleiche Minute wie „Bildschirm an“. */
export const triggerOf = (l: LogLine): LogLine | undefined =>
  MITSCHNITT.find((x) => x.to === 'planino' && x.day === l.day && x.time === l.time && (x.kind === 'nacht' || x.kind === 'erinnerung'));

export function checkRefutation(items: readonly string[]): PruefResult {
  const entry = [...slotsOf(items)].at(-1);
  const line = lineById(entry?.[1]);
  if (!entry || !line) return { status: 'offen', notes: [{ key: 'pruef.fb.irrtum.leer' }] };
  if (entry[0] !== 'schlaf') return result([{ key: 'pruef.fb.irrtum.vermutung' }]);
  const wakes = MITSCHNITT.some((l) => l.kind === 'schirm-nacht' && triggerOf(l)?.id === line.id);
  return result(wakes ? [] : [{ key: 'pruef.fb.irrtum.zeile' }]);
}

export const checkOrigin = (items: readonly string[]): PruefResult => checkAssignment(items, HERKUNFT_KARTEN, (slot) => ({ key: 'pruef.fb.herkunft', slot }));

// ── Geldweg (D6) ──

/** Beträge aus Menge, Preis und Anteil. */
export function moneyPath(anzeigen: number = GELD.anzeigen): Record<Betragsplatz, number> {
  const total = (preis: number) => (anzeigen / 1000) * preis;
  const kringel = total(GELD.preisGruppe);
  const app = (betrag: number) => (betrag * GELD.anteilApp) / 10;
  return { kringel, behaelt: kringel - app(kringel), planino: app(kringel), ohne: app(total(GELD.preisAlle)) };
}

/** Plätze, die im Stil zu belegen sind: user ordnet nur Leistungen zu, die Beträge stehen fertig da. */
export const moneySlots = (style: Style): string[] => [...(style === 'user' ? [] : BETRAGSPLAETZE), ...Object.keys(LEISTUNGEN)];

export function checkMoney(items: readonly string[], style: Style): PruefResult {
  const amounts = moneyPath();
  const answer: Record<string, string> = {
    ...(style === 'user' ? {} : Object.fromEntries(BETRAGSPLAETZE.map((p) => [p, String(amounts[p])]))),
    ...LEISTUNGEN,
  };
  return checkAssignment(items, answer, (slot, card) => {
    if (slot === 'ohne') return { key: 'pruef.fb.geld.ohne' };
    if ((BETRAGSPLAETZE as readonly string[]).includes(slot)) return { key: 'pruef.fb.geld.betrag', slot };
    if (card === 'namen') return { key: 'pruef.fb.geld.namen' };
    return { key: slot === 'kringel-wofuer' ? 'pruef.fb.geld.kringel' : slot === 'planino-wofuer' ? 'pruef.fb.geld.planino' : 'pruef.fb.geld.toni' };
  });
}

// ── Prüfbogen (D8) ──

export const checkSheet = (items: readonly string[]): PruefResult =>
  checkAssignment(items, BOGEN, (slot: BogenFrage | string, card) => ({
    key: card === 'sterne' ? 'pruef.fb.bogen.sterne' : card === 'kostet' ? 'pruef.fb.bogen.kostet' : 'pruef.fb.bogen.vertauscht',
    slot,
  }));

/** Prüfung zu einer Aufgabe, mit den Einträgen aus dem Spielstand. */
export function checkTask(task: M6Task, items: readonly string[], style: Style): PruefResult {
  const marks = effectiveMarks(items, task, style);
  switch (task) {
    case 'm6-profil':
      return checkProfile(marks);
    case 'm6-irrtum':
      return checkRefutation(marks);
    case 'm6-herkunft':
      return checkOrigin(marks);
    case 'm6-geldweg':
      return checkMoney(marks, style);
    case 'm6-bogen':
      return checkSheet(marks);
  }
}

// ── Probelauf (D7) ──

/** Erscheint die Zeile bei dieser Stellung? */
export function lineShown(l: LogLine, s: Stellung): boolean {
  const erinnerung = s.hintergrund > 0 && s.mitteilungen > 0;
  const nacht = s.hintergrund > 0 && s.mitteilungen === 2;
  switch (l.kind) {
    case 'zeit':
    case 'plan':
      return true;
    case 'erinnerung':
      return erinnerung;
    case 'schirm-abend':
      return erinnerung && s.teilen > 0;
    case 'nacht':
      return nacht;
    case 'schirm-nacht':
      return nacht && s.teilen > 0;
    case 'ort-oeffnen':
      return s.standort > 0;
    case 'ort-unterwegs':
      return s.standort === 2 && s.hintergrund > 0;
    case 'kontakte':
      return s.kontakte > 0;
  }
}

export interface TestRun {
  lines: LogLine[];
  goals: Record<Ziel, boolean>;
  /** Zahl der erfüllten Ziele. */
  met: number;
  /** Zeilen, die noch abfließen: an Glanzwerbung oder Kontakte. */
  leaking: LogLine[];
}

export function runTest(s: Stellung): TestRun {
  const lines = MITSCHNITT.filter((l) => lineShown(l, s));
  const all = (kind: LogLine['kind']) => lines.filter((l) => l.kind === kind).length === MITSCHNITT.filter((l) => l.kind === kind).length;
  const none = (test: (l: LogLine) => boolean) => !lines.some(test);
  const goals: Record<Ziel, boolean> = {
    plan: all('plan'),
    erinnerung: all('erinnerung'),
    nacht: none((l) => l.kind === 'nacht'),
    werbung: none((l) => l.to === 'glanzwerbung'),
    kontakte: none((l) => l.kind === 'kontakte'),
    unnoetig: s.teilen === 0 && s.mikrofon === 0,
  };
  return { lines, goals, met: Object.values(goals).filter(Boolean).length, leaking: lines.filter((l) => l.to === 'glanzwerbung' || l.kind === 'kontakte') };
}

/** Schalterstellung aus dem Spielstand. */
export const settingsOf = (state: Pick<GameState, 'dials'>): Stellung =>
  Object.fromEntries(SCHALTER_IDS.map((s): [Schalter, number] => [s, dialOf(state, dialId(s))])) as Stellung;

// ── Was ist schon da? ──

/** Schritt, der eine Aufgabe öffnet, und das Ereignis, wenn sie gelöst ist. */
export const M6_TASK_FLOW: Record<M6Task, { nach: string; ok: string }> = {
  'm6-profil': { nach: M6.ort, ok: M6.profil },
  'm6-irrtum': { nach: M6.profil, ok: M6.irrtum },
  'm6-herkunft': { nach: M6.irrtum, ok: M6.herkunft },
  'm6-geldweg': { nach: M6.herkunft, ok: M6.geldweg },
  'm6-bogen': { nach: M6.abfluss, ok: M6.bogen },
};
type Flags = Pick<GameState, 'flags'>;
export const taskOpen = (s: Flags, t: M6Task): boolean => s.flags.includes(M6_TASK_FLOW[t].nach);
export const taskSolved = (s: Flags, t: M6Task): boolean => s.flags.includes(M6_TASK_FLOW[t].ok);
export const marksFor = (s: GameState, t: M6Task): string[] => effectiveMarks(marksOf(s, t), t, s.settings.style);

export type Ansicht = 'profil' | 'geldweg' | 'schalter' | 'bogen';
/** Freigeschaltete Ansichten in fester Reihenfolge. */
export function openViews(s: Flags): Ansicht[] {
  const from: Record<Ansicht, string> = { profil: M6.ort, geldweg: M6.herkunft, schalter: M6.geldweg, bogen: M6.abfluss };
  return (Object.keys(from) as Ansicht[]).filter((v) => s.flags.includes(from[v]));
}
