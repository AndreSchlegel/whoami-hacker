import { describe, expect, it } from 'vitest';
import { FAKE_NYX_CODE, FRIEDRICH_PASSWORD, PROFILES, TEAM } from './de/world';
import { MISSIONS } from './de/missions';
import { BEATS } from './de/story';

const sources = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}', '!/src/test/**', '!/src/engine/fixtures/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('Weltdaten', () => {
  it('der Quelltext-Glob findet Dateien (sonst liefen die Prüfungen leer durch)', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(50);
  });

  it('Prüfcodes und Passwort stehen nur in content/de/world.ts', () => {
    const facts = [TEAM[0].code, FAKE_NYX_CODE, FRIEDRICH_PASSWORD];
    for (const [file, text] of Object.entries(sources)) {
      if (file.endsWith('/content/de/world.ts')) continue;
      for (const fact of facts) expect(text, `${file} enthält ${fact}`).not.toContain(fact);
    }
  });

  it('Chatprofil von Nyx und Teamseite haben denselben Prüfcode, der Fake nicht', () => {
    expect(PROFILES.nyx.code).toBe(TEAM[0].code);
    expect(PROFILES.fake.code).not.toBe(PROFILES.nyx.code);
  });
});

describe('Missionen und Lösungsmarker (mission-select)', () => {
  it('leitet die Marker aus world.ts ab: Prüfcodes im Prolog, Passwort und Bestandteile in Mission 1', () => {
    const byId = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
    expect(byId.prolog.solutionMarkers).toEqual([TEAM[0].code, FAKE_NYX_CODE]);
    expect(byId.m1.solutionMarkers).toEqual([FRIEDRICH_PASSWORD, 'Krümel', '2014']);
    for (const m of MISSIONS) {
      // Heikle Missionen hinterlassen nichts im Spielstand, also auch keine Lösung (Schutzrahmen).
      if (m.sensitive) expect(m.solutionMarkers, m.id).toEqual([]);
      else expect(m.solutionMarkers.length, m.id).toBeGreaterThan(0);
      for (const marker of m.solutionMarkers) expect(marker.trim().length, m.id).toBeGreaterThan(2);
    }
  });

  it('jeder firstBeat existiert in BEATS, die Reihenfolge folgt der Story', () => {
    const idx = MISSIONS.map((m) => BEATS.findIndex((b) => b.id === m.firstBeat));
    for (const i of idx) expect(i).toBeGreaterThanOrEqual(0);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });

  it('Startprofile tragen die Flags start.direct und start.direct:<id> (heikle Missionen nur das erste), der Prolog hat keins', () => {
    for (const m of MISSIONS) {
      if (m.id === 'prolog') expect(m.start).toBeNull();
      else if (m.sensitive) {
        expect(m.start?.flags).toEqual(expect.arrayContaining(['start.direct', 'pwmanager.setup']));
        expect(m.start?.flags.some((f) => f.startsWith('start.direct:')), m.id).toBe(false);
      }
      else expect(m.start?.flags).toEqual(expect.arrayContaining(['start.direct', `start.direct:${m.id}`]));
    }
  });

  it('Startprofil Mission 1 nach design.md D6', () => {
    const m1 = MISSIONS.find((m) => m.id === 'm1')!;
    expect(m1.start).toMatchObject({ rank: 0, scene: 'desktop', apps: [], commands: [], pages: [], handbook: ['kodex', 'fake-kontakte'] });
  });
});
