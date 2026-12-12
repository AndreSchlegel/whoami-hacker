import type { MissionDef } from '../../engine/types';
import { FAKE_NYX_CODE, MIKA_PASSWORD, TEAM } from './world';

/** Bestandteile von Mikas Passwort (Hundename und Jahr), aus `world.ts` abgeleitet statt abgeschrieben. */
function passwordParts(pw: string): string[] {
  const m = /^(\D+)(\d+)$/.exec(pw);
  return m ? [m[1], m[2]] : [];
}

/**
 * Missionen in Story-Reihenfolge mit Startprofilen (design.md D6). Auswählbar sind nur Missionen, deren `firstBeat`
 * in `BEATS` existiert (`selectableMissions`). Lösungsmarker werden aus `world.ts` abgeleitet; ein generischer Test
 * prüft für jede Mission, dass ihr Startzustand keinen Marker einer Vormission enthält.
 *
 * Mission 2 trägt ihren Eintrag samt Startprofil selbst nach, sobald ihre Beats existieren (design.md D7).
 */
export const MISSIONS: MissionDef[] = [
  {
    id: 'prolog',
    title: 'mission.prolog.title',
    teaser: 'mission.prolog.teaser',
    firstBeat: 'p2-phone',
    start: null,
    solutionMarkers: [TEAM[0].code, FAKE_NYX_CODE],
  },
  {
    id: 'm1',
    title: 'mission.m1.title',
    teaser: 'mission.m1.teaser',
    firstBeat: 'm1-desktop',
    // Mail und Handbuch schaltet `m1-desktop` selbst frei.
    start: {
      rank: 0,
      scene: 'desktop',
      apps: [],
      commands: [],
      handbook: ['kodex', 'fake-kontakte'],
      pages: [],
      flags: ['start.direct', 'start.direct:m1'],
    },
    solutionMarkers: [MIKA_PASSWORD, ...passwordParts(MIKA_PASSWORD)],
  },
];
