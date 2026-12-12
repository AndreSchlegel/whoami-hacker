import { RANKS } from '../engine/reducer';
import { RANK_INFO } from '../content/de/ranks';
import { ui } from './text';

export interface RankOverviewItem {
  index: number;
  name: string;
  current: boolean;
  reached: boolean;
  milestone: string;
  /** Nur für erreichte Ränge gefüllt; künftige Ränge verraten keine Werkzeuge. */
  unlocks: string[];
}

/** Daten für die Rangübersicht (design.md D5): alle Ränge, statische Meilensteine, Freischaltungen nur bis `current`. */
export function rankOverview(current: number): RankOverviewItem[] {
  return RANKS.map((name, index) => {
    const info = RANK_INFO[index];
    const reached = index <= current;
    return {
      index,
      name,
      current: index === current,
      reached,
      milestone: info ? ui(info.milestone) : '',
      unlocks: reached && info ? [...info.unlocks] : [],
    };
  });
}
