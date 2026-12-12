import type { Beat, MissionDef } from '../engine/types';

/** Auswählbare Missionen: nur solche, deren erster Beat existiert, in Story-Reihenfolge. */
export function selectableMissions(_missions: readonly MissionDef[], _beats: readonly Beat[]): MissionDef[] {
  throw new Error('not implemented');
}
