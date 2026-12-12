import type { Beat, MissionDef } from '../engine/types';

/** Auswählbare Missionen: nur solche, deren erster Beat existiert, in Story-Reihenfolge (Position des ersten Beats). */
export function selectableMissions(missions: readonly MissionDef[], beats: readonly Beat[]): MissionDef[] {
  const index = (m: MissionDef) => beats.findIndex((b) => b.id === m.firstBeat);
  return missions.filter((m) => index(m) >= 0).sort((a, b) => index(a) - index(b));
}

/** Präfix `m<n>` eines Beats (z. B. `m2-start` → `m2`); Prolog-Beats (`p…`) liefern null. */
export function missionPrefix(beatId: string): string | null {
  return /^(m\d+)-/.exec(beatId)?.[1] ?? null;
}
