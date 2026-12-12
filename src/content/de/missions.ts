import type { MissionDef } from '../../engine/types';
import { FAKE_NYX_CODE, MIKA_PASSWORD, TEAM } from './world';
import { AGPC_PATHS, AGPC_PROCESSES } from './agpc';

/** Ziel-Prozess von Mission 2 (PID und versteckter Ordner sind Lösungen). */
const TARGET = AGPC_PROCESSES.find((p) => p.kind === 'target')!;
/** Dateinamen auf dem Lösungsweg von Mission 2, die kein Allgemeinwort sind. */
const SOLUTION_FILES = [AGPC_PATHS.probleme, AGPC_PATHS.kopie].map((p) => p.split('/').pop()!);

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
  {
    id: 'm2',
    title: 'mission.m2.title',
    teaser: 'mission.m2.teaser',
    firstBeat: 'm2-post',
    // Startprofil nach D6 der Missionsauswahl: Rang Spark, Desktop, Mail, Handbuch und Terminal. Chat, Browser, Pinnwand
    // und Teamseite schaltet Mission 2 selbst frei; keine Werkstatt, kein Bericht, keine Fotobox, keine Mails.
    start: {
      rank: 1,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'terminal'],
      commands: ['help', 'whoami', 'clear'],
      handbook: ['kodex', 'fake-kontakte', 'passwoerter', 'osint'],
      pages: [],
      flags: ['start.direct', 'start.direct:m2'],
    },
    solutionMarkers: [String(TARGET.pid), TARGET.path.split('/').pop()!, ...SOLUTION_FILES],
  },
];
