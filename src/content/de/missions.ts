import type { MissionDef } from '../../engine/types';
import { FAKE_NYX_CODE, FRIEDRICH_PASSWORD, TEAM } from './world';
import { AGPC_PATHS, AGPC_PROCESSES } from './agpc';
import { KISTE_SOLUTION_MARKERS } from './kiste';
import { UEBERGABE_SOLUTION_MARKERS } from './uebergabe';
import { M5_SOLUTION_MARKERS } from './feed';
import { PLANINO_SOLUTION_MARKERS } from './planino';
import { M9_SOLUTION_MARKERS } from './arcade';

/** Ziel-Prozess von Mission 2 (PID und versteckter Ordner sind Lösungen). */
const TARGET = AGPC_PROCESSES.find((p) => p.kind === 'target')!;
/** Dateinamen auf dem Lösungsweg von Mission 2, die kein Allgemeinwort sind. */
const SOLUTION_FILES = [AGPC_PATHS.probleme, AGPC_PATHS.kopie].map((p) => p.split('/').pop()!);

/** Bestandteile von Friedrichs Passwort (Hundename und Jahr), aus `world.ts` abgeleitet statt abgeschrieben. */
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
    solutionMarkers: [FRIEDRICH_PASSWORD, ...passwordParts(FRIEDRICH_PASSWORD)],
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
      // Passwort-Manager aus Mission 1 (Entscheidung A2): eingerichtet, ohne Zugänge, ohne „Neu“.
      apps: ['mail', 'handbook', 'terminal', 'pwmanager'],
      commands: ['help', 'whoami', 'clear'],
      handbook: ['kodex', 'fake-kontakte', 'passwoerter', 'osint', 'passwort-manager', 'terminal'],
      pages: [],
      flags: ['start.direct', 'start.direct:m2', 'pwmanager.setup'],
    },
    solutionMarkers: [String(TARGET.pid), TARGET.path.split('/').pop()!, ...SOLUTION_FILES],
  },
  {
    id: 'm3',
    title: 'mission.m3.title',
    teaser: 'mission.m3.teaser',
    firstBeat: 'm3-post',
    // Startprofil nach design.md A9: Rang Glow, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2.
    // Chat, Browser, Pinnwand, Bericht, Dateien, Teamseite und Netzwerkkarte schaltet Mission 3 selbst frei.
    start: {
      rank: 2,
      scene: 'desktop',
      // Passwort-Manager und `verbinde`/`trennen` aus Mission 1 und 2, ohne Zugänge und ohne Gerätestand (remote-login).
      apps: ['mail', 'handbook', 'terminal', 'pwmanager'],
      commands: ['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'],
      handbook: ['kodex', 'fake-kontakte', 'passwoerter', 'osint', 'passwort-manager', 'terminal', 'dateien-pfade', 'versteckte-dateien', 'prozesse', 'gratis-cheats'],
      pages: [],
      flags: ['start.direct', 'start.direct:m3', 'pwmanager.setup'],
    },
    solutionMarkers: KISTE_SOLUTION_MARKERS,
  },
  {
    id: 'm4',
    title: 'mission.m4.title',
    teaser: 'mission.m4.teaser',
    firstBeat: 'm4-post',
    // Startprofil nach design.md A9: Rang Flare, Desktop, Mail, Handbuch und Terminal mit den Befehlen aus Mission 1 und 2.
    // Netz-Befehle und Netzwerkkarte fehlen bewusst (ihre Ausgaben enthielten Lösungen aus Mission 3). Chat, Browser,
    // Pinnwand, Dateien, Kryptolabor, Teamseite und Bericht schaltet Mission 4 selbst frei.
    start: {
      rank: 3,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'terminal', 'pwmanager'],
      commands: ['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'],
      handbook: [
        'kodex', 'fake-kontakte', 'passwoerter', 'osint', 'passwort-manager', 'terminal', 'dateien-pfade', 'versteckte-dateien', 'prozesse',
        'gratis-cheats', 'ip-router', 'ports', 'scannen',
      ],
      pages: [],
      flags: ['start.direct', 'start.direct:m4', 'pwmanager.setup'],
    },
    solutionMarkers: UEBERGABE_SOLUTION_MARKERS,
  },
  {
    id: 'm5',
    title: 'mission.m5.title',
    teaser: 'mission.m5.teaser',
    firstBeat: 'm5-post',
    // Startprofil nach design.md D17: Rang Neon, Befehle aus Mission 1 und 2, Handbuch wie zu Beginn von Mission 4.
    // Chat, Browser, Teamseite und Feed-Labor schaltet Mission 5 selbst frei.
    start: {
      rank: 4,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'terminal', 'pwmanager'],
      commands: ['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'],
      handbook: [
        'kodex', 'fake-kontakte', 'passwoerter', 'osint', 'passwort-manager', 'terminal', 'dateien-pfade', 'versteckte-dateien', 'prozesse',
        'gratis-cheats', 'ip-router', 'ports', 'scannen',
      ],
      pages: [],
      flags: ['start.direct', 'start.direct:m5', 'pwmanager.setup'],
    },
    solutionMarkers: M5_SOLUTION_MARKERS,
  },
  {
    id: 'm6',
    title: 'mission.m6.title',
    teaser: 'mission.m6.teaser',
    firstBeat: 'm6-auftrag',
    // Startprofil nach design.md D13: Rang Neon, Mail, Handbuch, Terminal und eingerichteter Passwort-Manager. Alles
    // Weitere schaltet `m6-auftrag` frei; keine Netz- und Krypto-Befehle (Ausgaben enthielten frühere Lösungen).
    start: {
      rank: 4,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'terminal', 'pwmanager'],
      commands: ['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'],
      handbook: [
        'kodex', 'fake-kontakte', 'passwoerter', 'osint', 'passwort-manager', 'terminal', 'dateien-pfade', 'versteckte-dateien', 'prozesse',
        'gratis-cheats', 'ip-router', 'ports', 'scannen', 'phishing',
      ],
      pages: [],
      flags: ['start.direct', 'start.direct:m6', 'pwmanager.setup'],
    },
    solutionMarkers: PLANINO_SOLUTION_MARKERS,
  },
  {
    id: 'm7',
    title: 'mission.m7.title',
    teaser: 'mission.m7.teaser',
    firstBeat: 'm7-tor',
    // Startprofil (add-mission-7-gruppenchat D2): Rang Neon, kein Terminal, nichts aus früheren Missionen. Kein
    // `start.direct:<id>`, denn der Endstand soll nicht verraten, welche heikle Mission gewählt wurde.
    start: {
      rank: 4,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'pwmanager'],
      commands: [],
      handbook: ['kodex', 'fake-kontakte'],
      pages: [],
      flags: ['start.direct', 'pwmanager.setup'],
    },
    solutionMarkers: [],
    sensitive: {
      topic: 'warn.m7.topic',
      note: 'warn.m7.note',
      essentials: 'essentials.m7',
      card: 'schutzkarte.m7',
      folder: 'folder.m7',
      handbook: ['mobbing-gruppen'],
    },
  },
  {
    id: 'm8',
    title: 'mission.m8.title',
    teaser: 'mission.m8.teaser',
    firstBeat: 'm8-tor',
    // Startprofil (add-mission-7-gruppenchat D2): Rang Neon, kein Terminal, nichts aus früheren Missionen. Kein
    // `start.direct:<id>`, denn der Endstand soll nicht verraten, welche heikle Mission gewählt wurde.
    start: {
      rank: 4,
      scene: 'desktop',
      apps: ['mail', 'handbook', 'pwmanager'],
      commands: [],
      handbook: ['kodex', 'fake-kontakte'],
      pages: [],
      flags: ['start.direct', 'pwmanager.setup'],
    },
    solutionMarkers: [],
    sensitive: {
      topic: 'warn.m8.topic',
      note: 'warn.m8.note',
      essentials: 'essentials.m8',
      card: 'schutzkarte.m8',
      folder: 'folder.m8',
      handbook: ['vertrauen'],
    },
  },
  {
    id: 'm9',
    title: 'mission.m9.title',
    teaser: 'mission.m9.teaser',
    firstBeat: 'm9-post',
    // Einstieg für Kinder, die sonst nur zocken: Rang Signal, kein Terminal, nichts vorausgesetzt. Alles Weitere
    // schaltet Mission 9 selbst frei.
    start: {
      rank: 0,
      scene: 'desktop',
      apps: ['mail', 'handbook'],
      commands: [],
      handbook: ['kodex', 'fake-kontakte'],
      pages: [],
      flags: ['start.direct', 'start.direct:m9'],
    },
    solutionMarkers: M9_SOLUTION_MARKERS,
  },
];
