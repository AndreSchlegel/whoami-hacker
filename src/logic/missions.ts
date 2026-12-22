import type { Beat, MissionDef, MissionId } from '../engine/types';

/** Auswählbare Missionen: nur solche, deren erster Beat existiert, in Story-Reihenfolge (Position des ersten Beats). */
export function selectableMissions(missions: readonly MissionDef[], beats: readonly Beat[]): MissionDef[] {
  const index = (m: MissionDef) => beats.findIndex((b) => b.id === m.firstBeat);
  return missions.filter((m) => index(m) >= 0).sort((a, b) => index(a) - index(b));
}

/** Präfix `m<n>` eines Beats (z. B. `m2-start` → `m2`); Prolog-Beats (`p…`) liefern null. */
export function missionPrefix(beatId: string): string | null {
  return /^(m\d+)-/.exec(beatId)?.[1] ?? null;
}

/**
 * Beats, die zu keiner Mission in der Liste gehören, als Missions-Präfix (`m2`) bzw. Beat-ID (design.md D7.1).
 * Eine Mission reicht von ihrem `firstBeat` bis zum ersten Beat, der einen Rang vergibt (Prolog → Signal,
 * Mission 1 → Spark, Mission 2 → Glow) oder sie mit `missionEnd` beendet (ab Mission 5). Ein reiner Präfix-Vergleich genügt nicht, weil die Beats von Mission 1 nach
 * dem Storyboard nummeriert sind (`m3-profile` … `m13-spark`). Neue Beats hinter dem Ende der letzten bekannten
 * Mission (z. B. `m2-…`) fallen so auf, solange es keinen Eintrag mit Startprofil für sie gibt.
 */
export function missingMissionEntries(beats: readonly Beat[], missions: readonly MissionDef[]): string[] {
  const covered = new Set<number>();
  for (const m of missions) {
    const start = beats.findIndex((b) => b.id === m.firstBeat);
    if (start < 0) continue;
    for (let i = start; i < beats.length; i++) {
      covered.add(i);
      if (beats[i].enter.some((e) => e.type === 'rank' || e.type === 'missionEnd')) break;
    }
  }
  const missing = new Set<string>();
  beats.forEach((b, i) => {
    if (!covered.has(i)) missing.add(missionPrefix(b.id) ?? b.id);
  });
  return [...missing];
}

/** Beats einer Mission: von ihrem `firstBeat` bis vor den ersten Beat der nächsten bekannten Mission. */
export function beatsOfMission(beats: readonly Beat[], missions: readonly MissionDef[], id: MissionId): Beat[] {
  const order = selectableMissions(missions, beats);
  const at = order.findIndex((m) => m.id === id);
  if (at < 0) return [];
  const index = (m: MissionDef | undefined) => (m ? beats.findIndex((b) => b.id === m.firstBeat) : beats.length);
  return beats.slice(index(order[at]), index(order[at + 1]));
}
