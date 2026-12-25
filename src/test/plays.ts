/** Durchspiele je Direktstart: Tests über „alle Missionen“ lesen von hier statt aus einer eigenen Liste (D11). */
import type { GameState, MissionId, Settings } from '../engine/types';
import { directM2, playM2 } from './m2';
import { directM3, playM3 } from './m3';
import { directM4, playM4 } from './m4';
import { directM5, playM5 } from './m5';
import { directM6, playM6 } from './m6';
import { directM7, playM7 } from './m7';
import { directM8, playM8 } from './m8';
import { directM9, playM9 } from './m9';

/**
 * Vom Direktstart bis zum Abschluss, mit allen Zwischenständen. Neue Missionen tragen sich hier ein; ob ein Eintrag
 * fehlt, meldet `missions.integration.test.ts`. Mission 1 läuft über `playAll` (kein eigener Treiber).
 */
export const DIRECT_PLAYS: Partial<Record<MissionId, (settings?: Partial<Settings>, opts?: { challenge?: boolean }) => GameState[]>> = {
  m2: (settings, opts) => playM2(directM2(settings), opts),
  m3: (settings, opts) => playM3(directM3(settings), opts),
  m4: (settings, opts) => playM4(directM4(settings), opts),
  m5: (settings, opts) => playM5(directM5(settings), opts),
  m6: (settings, opts) => playM6(directM6(settings), opts),
  m7: (settings) => playM7(directM7(settings)),
  m8: (settings) => playM8(directM8(settings)),
  m9: (settings) => playM9(directM9(settings)),
};

export const DIRECT_PLAY_LIST = Object.entries(DIRECT_PLAYS);
