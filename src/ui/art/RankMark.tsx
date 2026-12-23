import type { ReactNode } from 'react';
import { RANKS } from '../../engine/reducer';
import { Art } from './Art';
import { markClass, type MarkSize } from './marks';

/** Der Kern aller fünf Zeichen: derselbe Punkt an derselben Stelle. Nur was ihn umgibt, wächst mit dem Rang. */
const DOT = <circle className="art-main art-dot" cx="48" cy="48" r="6.5" />;

const FORM: readonly ReactNode[] = [
  // Signal: zwei Funkbögen, links und rechts
  <path key="0" className="art-main" d="M32 28a26 26 0 0 0 0 40M64 28a26 26 0 0 1 0 40" />,
  // Spark: vier Strahlen in einem Zug, der Funke (einzelne Striche sähen nach Fadenkreuz oder „X“ aus)
  <path key="1" className="art-main" d="M48 13c4 21 14 31 35 35-21 4-31 14-35 35-4-21-14-31-35-35 21-4 31-14 35-35z" />,
  // Glow: Die Bögen haben sich zu zwei ruhigen Ringen geschlossen
  <g key="2" className="art-main">
    <circle cx="48" cy="48" r="19" />
    <circle cx="48" cy="48" r="34" />
  </g>,
  // Flare: eine Flamme aus einer einzigen Linie
  <path key="3" className="art-main" d="M50 6c3 14 29 27 29 51 0 18-13 32-31 32S17 75 17 57c0-13 7-22 12-30 1 4 3 7 7 9 8-7 14-17 14-30z" />,
  // Neon: die Raute des Kollektivs mit zweiter Kontur
  <path key="4" className="art-main" d="M48 24l24 24-24 24-24-24zM48 7l41 41-41 41L7 48z" />,
];

/** Rangzeichen (gestaltung.md R0 bis R4). Schmückend: Der Name des Rangs steht immer daneben. `calm`: noch nicht erreicht, ohne Schein. */
export function RankMark({ rank, size = 96, calm = false }: { rank: number; size?: MarkSize; calm?: boolean }) {
  if (!RANKS[rank] || !FORM[rank]) return null;
  return (
    <Art w={96} h={96} tone={calm ? 'calm' : 'magenta'} className={`${markClass(size)} rank-mark`}>
      {FORM[rank]}
      {DOT}
    </Art>
  );
}
