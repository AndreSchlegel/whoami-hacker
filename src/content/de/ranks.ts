import type { RankInfo } from '../../engine/types';

/**
 * Rangdaten aus einer Quelle (design.md D5): Aufstiegs- bzw. Abschluss-Overlay und Rangübersicht lesen von hier.
 * Index wie `RANKS` (Signal, Spark, Glow, Flare, Neon). Meilensteine stehen fest, unabhängig davon, ob die Mission
 * schon im Spiel ist; künftige Ränge nennen keine Werkzeuge oder Lösungen.
 */
export const RANK_INFO: RankInfo[] = [
  { milestone: 'rank.milestone.0', unlocks: ['Dein Übungs-Laptop', 'Das Handbuch mit dem NEON-Kodex'] },
  {
    milestone: 'rank.milestone.1',
    unlocks: ['Das Terminal mit den Befehlen help, whoami und clear'],
    next: 'Mission 2 kommt bald',
  },
  { milestone: 'rank.milestone.2', unlocks: [] },
  { milestone: 'rank.milestone.later', unlocks: [] },
  { milestone: 'rank.milestone.later', unlocks: [] },
];
