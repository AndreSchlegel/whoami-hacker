/**
 * Aktionen des Prüfstands (Mission 6). Eigene Datei, damit der Reducer nur weiterreicht: `emit` und `fail` kommen von
 * dort. Nur ein vollständiges, falsches „Prüfen“ zählt als Fehlversuch, Probelauf und Wahl nie (design.md D11).
 */
import { EMPFEHLUNGEN, M6, M6_MARK_TASKS, wahlEvent, type Empfehlung, type M6Task } from '../content/de/planino';
import { checkTask, M6_TASK_FLOW, marksFor, placeCard, runTest, settingsOf, taskOpen, taskSolved } from '../logic/pruefstand';
import { marksOf, validMarks } from '../logic/registers';
import type { GameState } from './types';

export type PruefstandAction =
  /** Karte auf einen Platz legen (ersetzt den alten Eintrag) oder mit `null` wegnehmen. */
  | { type: 'pruefPlace'; task: M6Task; slot: string; card: string | null }
  | { type: 'pruefCheck'; task: M6Task; now: number }
  | { type: 'probelauf'; now: number }
  | { type: 'pruefWahl'; app: Empfehlung; now: number };

interface Tools {
  emit: (s: GameState, event: string) => GameState;
  fail: (s: GameState) => GameState;
}

const editable = (s: GameState, task: M6Task) => Object.hasOwn(M6_MARK_TASKS, task) && taskOpen(s, task) && !taskSolved(s, task);
const withMarks = (s: GameState, task: M6Task, items: string[]): GameState => (validMarks(task, items) ? { ...s, marks: { ...s.marks, [task]: items } } : s);

export function pruefstandAction(s: GameState, a: PruefstandAction, { emit, fail }: Tools): GameState {
  switch (a.type) {
    case 'pruefPlace': {
      if (!editable(s, a.task)) return s;
      // Der Irrtum hat genau einen Eintrag: Vermutung und Zeile zusammen.
      return withMarks(s, a.task, placeCard(a.task === 'm6-irrtum' ? [] : marksOf(s, a.task), a.slot, a.card));
    }
    case 'pruefCheck': {
      if (!editable(s, a.task)) return s;
      const { status } = checkTask(a.task, marksOf(s, a.task), s.settings.style);
      if (status === 'offen') return s;
      if (status === 'falsch') return fail(s);
      // Vorgelegte Belege (Stil user) mitspeichern, damit das gelöste Profil auch nach einem Stilwechsel vollständig ist.
      return emit(withMarks(s, a.task, marksFor(s, a.task)), M6_TASK_FLOW[a.task].ok);
    }
    case 'probelauf': {
      if (!s.flags.includes(M6.geldweg) || s.flags.includes(M6.abfluss) || s.remote?.host !== 'test-handy') return s;
      const run = runTest(settingsOf(s));
      const next = emit(s, M6.probelauf);
      return Object.values(run.goals).every(Boolean) ? emit(next, M6.abfluss) : next;
    }
    case 'pruefWahl':
      if (!s.flags.includes(M6.bogen) || !(EMPFEHLUNGEN as readonly string[]).includes(a.app) || EMPFEHLUNGEN.some((e) => s.flags.includes(wahlEvent(e)))) return s;
      return emit(s, wahlEvent(a.app));
  }
}
