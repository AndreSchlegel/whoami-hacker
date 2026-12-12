export interface RankOverviewItem {
  index: number;
  name: string;
  current: boolean;
  reached: boolean;
  milestone: string;
  /** Nur für erreichte Ränge gefüllt. */
  unlocks: string[];
}

/** Daten für die Rangübersicht (design.md D5). */
export function rankOverview(_current: number): RankOverviewItem[] {
  throw new Error('not implemented');
}
