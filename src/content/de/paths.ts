import type { MissionId } from '../../engine/types';
import type { UiKey } from './ui';

export type PathId = 'zocken' | 'geschichte' | 'basteln';

/**
 * Drei Einstiege in dieselbe Geschichte. Kein eigener Zweig und kein Speicherfeld: `mission` startet genau wie in
 * „Mission wählen“, `null` öffnet die Spielwerkstatt ohne Spielstand. Nie eine Mission mit Vorwarnung (`quick.ui.test.tsx`).
 */
export interface PathDef {
  id: PathId;
  title: UiKey;
  text: UiKey;
  mission: MissionId | null;
}

export const PATHS: readonly PathDef[] = [
  { id: 'zocken', title: 'paths.zocken', text: 'paths.zocken.text', mission: 'm9' },
  { id: 'geschichte', title: 'paths.geschichte', text: 'paths.geschichte.text', mission: 'prolog' },
  { id: 'basteln', title: 'paths.basteln', text: 'paths.basteln.text', mission: null },
];
