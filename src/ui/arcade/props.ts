import type { GameRun, Level, Move, RuleCard, Rules } from '../../logic/arcade/types';

/** Schnittstelle des einen Spielfelds für Schnellstart, Mission 9 und Spielwerkstatt. Gerechnet wird nur in `logic/arcade/core.ts`. */
export interface ArcadeGameProps {
  level: Level;
  /** Eingestellte Werte. Eine Änderung wirkt sofort, mitten in der Runde (`withRules`). */
  rules: Rules;
  /** Wenn-dann-Karte der Spielwerkstatt. */
  card?: RuleCard | null;
  /** Zugfolge für „Vorspielen lassen“; ohne sie fehlt der Knopf. */
  demo?: readonly Move[];
  /** Nach jedem Zug, auch beim Vorspielen. */
  onStep?: (run: GameRun) => void;
  /** Die Katze ist am Ausgang. Genau einmal je Runde. */
  onDone?: (run: GameRun) => void;
  /** Eine neue Runde hat begonnen („Von vorn“, „Nochmal“, Vorspielen). */
  onRestart?: () => void;
  autoFocus?: boolean;
}

/** Nur zusehen: Eine Zugfolge läuft einmal ab, z. B. als Geisterkatze auf dem Server. Kein Fokus, keine Steuerung. */
export interface ArcadeReplayProps {
  level: Level;
  rules: Rules;
  moves: readonly Move[];
  /** Sichtbarer Name des Felds, z. B. „Übungsserver“. */
  label: string;
  ghost?: boolean;
  onEnd?: (run: GameRun) => void;
}
