import { describe, expect, it } from 'vitest';
import { MISSIONS } from './de/missions';
import { TEAM } from './de/world';
import { BEATS } from './de/story';
import { buildStartState, findSolutionLeaks } from '../logic/missionStart';
import { missingMissionEntries, selectableMissions } from '../logic/missions';
import { createReducer, DEFAULT_SETTINGS, initialState, type Action } from '../engine/reducer';
import { initialTerminal } from '../logic/terminal';
import type { Beat, GameState, MissionDef, MissionId, StartProfile } from '../engine/types';

const T = 1_000;
const reducer = createReducer(BEATS);

/** Marker aller Missionen vor `index` (in Story-Reihenfolge). */
const earlierMarkers = (missions: readonly MissionDef[], index: number) => missions.slice(0, index).flatMap((m) => m.solutionMarkers);

/** Startprofil von Mission 2 nach design.md D6 (Vorlage, bis Mission 2 ihren Eintrag selbst anlegt). */
const M2_TEMPLATE: StartProfile = {
  rank: 1,
  scene: 'desktop',
  apps: ['mail', 'handbook', 'terminal'],
  commands: ['help', 'whoami', 'clear'],
  handbook: ['kodex', 'fake-kontakte', 'passwoerter', 'osint'],
  pages: [],
  flags: ['start.direct', 'start.direct:m2'],
};

function expectCleanStart(s: GameState, markers: string[], label: string) {
  expect(findSolutionLeaks(s, markers), label).toEqual([]);
  expect(s.clues, `${label}: Pinnwand`).toEqual([]);
  expect(s.messages, `${label}: Chat`).toEqual([]);
  expect(s.mails, `${label}: Mails`).toEqual([]);
  expect(s.attempts, `${label}: Versuche`).toEqual([]);
  expect(s.chosen, `${label}: Antworten`).toEqual({});
  expect(s.terminal, `${label}: Terminal-Verlauf`).toEqual(initialTerminal());
  expect(s.flags.filter((f) => !f.startsWith('start.direct')), `${label}: Flags`).toEqual([]);
}

describe('6.1 Lösungsdaten-Test über alle Missionen mit Startprofil', () => {
  const withProfile = MISSIONS.map((m, i) => [m, i] as const).filter(([m]) => m.start);

  it('es gibt mindestens eine Mission mit Startprofil', () => {
    expect(withProfile.length).toBeGreaterThan(0);
  });

  it.each(withProfile.map(([m, i]) => [m.id, m, i] as const))('%s: Startzustand ohne Lösungen der Vormissionen', (_id, m, i) => {
    const markers = earlierMarkers(MISSIONS, i);
    expect(markers.length).toBeGreaterThan(0);
    for (const style of ['user', 'admin', 'root'] as const) {
      expectCleanStart(buildStartState(m.start!, { ...DEFAULT_SETTINGS, style }, 'Nova-Fuchs'), markers, `${m.id}/${style}`);
    }
  });

  it.each(withProfile.map(([m, i]) => [m.id, m, i] as const))('%s: auch nach dem ersten Beat (startMission) ohne Lösungen der Vormissionen', (id, m, i) => {
    const s = reducer(initialState(), { type: 'startMission', mission: id, settings: DEFAULT_SETTINGS, name: 'Nova-Fuchs', now: T });
    expect(BEATS[s.beat].id).toBe(m.firstBeat);
    expect(findSolutionLeaks(s, earlierMarkers(MISSIONS, i))).toEqual([]);
  });

  it.each(withProfile.map(([m, i]) => [m.id, m, i] as const))('%s: bis zum ersten Rätsel nur bewusst freigeschaltete Weltdaten', (id, _m, i) => {
    let s = reducer(initialState(), { type: 'startMission', mission: id, settings: DEFAULT_SETTINGS, name: 'Nova-Fuchs', now: T });
    s = (TO_FIRST_PUZZLE[id] ?? []).reduce<GameState>((acc, event) => reducer(acc, { type: 'emit', event, now: T } as Action), s);
    const allowed = DELIBERATELY_VISIBLE[id] ?? [];
    const markers = earlierMarkers(MISSIONS, i).filter((x) => !allowed.includes(x));
    expect(findSolutionLeaks(s, markers)).toEqual([]);
  });

  it('Vorlage Mission 2 (D6) ist sauber: kein Prüfcode, kein „Krümel“, kein „2014“', () => {
    const s = buildStartState(M2_TEMPLATE, DEFAULT_SETTINGS, 'Nova-Fuchs');
    expectCleanStart(s, MISSIONS.flatMap((m) => m.solutionMarkers), 'm2-Vorlage');
  });

  it('Titel und Sätze der Auswahl nennen keine Lösungen', () => {
    const all = MISSIONS.flatMap((m) => m.solutionMarkers);
    for (const m of MISSIONS) {
      const probe = { ...initialState(), flags: [m.title, m.teaser] };
      expect(findSolutionLeaks(probe, all)).toEqual([]);
    }
  });

  it('ein absichtlich falsches Profil (mit Werkstatt) schlägt an', () => {
    const wrong: StartProfile = { ...M2_TEMPLATE, apps: [...M2_TEMPLATE.apps, 'werkstatt'] };
    const leaks = findSolutionLeaks(buildStartState(wrong, DEFAULT_SETTINGS, 'x'), MISSIONS.flatMap((m) => m.solutionMarkers));
    expect(leaks).toEqual(expect.arrayContaining(['Krümel', '2014']));
  });

  it('ein Profil mit Teamseite verrät die Prüfcodes des Prologs', () => {
    const wrong: StartProfile = { ...M2_TEMPLATE, pages: ['neon-team'] };
    expect(findSolutionLeaks(buildStartState(wrong, DEFAULT_SETTINGS, 'x'), earlierMarkers(MISSIONS, 1)).length).toBeGreaterThan(0);
  });
});

/**
 * Bewusste Ausnahmen (F4: Prüfcodes sind Weltdaten, sichtbar ab Freischaltung durch ihre Mission):
 * - m1: Nyx' Prüfcode. `m3-profile` schaltet die Teamseite `neon-team` frei (Prüfweg aus dem Einstieg), und das
 *   Chatprofil von Nyx zeigt den Code, sobald Nyx schreibt. Der Code des Fake-Kontakts bleibt verborgen.
 */
const DELIBERATELY_VISIBLE: Partial<Record<MissionId, string[]>> = {
  m1: [TEAM[0].code],
};

/**
 * Test-Ereignisse je Mission bis zum ersten Rätsel. Eine neue auswählbare Mission ohne Eintrag lässt den Test
 * fehlschlagen, damit ihr Direkteinstieg mitgeprüft wird.
 */
const TO_FIRST_PUZZLE: Partial<Record<MissionId, string[]>> = {
  prolog: ['browser.visit:neon-home'],
  m1: ['mail.action:auftrag'],
};

describe('6.2 Direkteinstieg bis zum ersten Rätsel', () => {
  const selectable = selectableMissions(MISSIONS, BEATS);

  it('Prolog und Mission 1 sind auswählbar', () => {
    expect(selectable.map((m) => m.id)).toEqual(expect.arrayContaining(['prolog', 'm1']));
  });

  it.each(selectable.map((m) => [m.id, m] as const))('%s: ohne Hänger bis zum ersten Rätsel', (id, m) => {
    const events = TO_FIRST_PUZZLE[id];
    expect(events, `Test-Ereignisse für ${id} fehlen`).toBeDefined();
    let s = reducer(initialState(), { type: 'startMission', mission: id, settings: DEFAULT_SETTINGS, name: 'Nova-Fuchs', now: T });
    expect(BEATS[s.beat].id).toBe(m.firstBeat);
    // Elemente des Startprofils gelten nicht als neu.
    if (m.start) {
      expect(s.newApps.filter((a) => m.start!.apps.includes(a))).toEqual([]);
      expect(s.newHandbook.filter((h) => m.start!.handbook.includes(h))).toEqual([]);
      expect(s.rank).toBe(m.start.rank);
      expect(s.name).toBe('Nova-Fuchs');
    }
    const firstBeat = s.beat;
    s = events!.reduce<GameState>((acc, event) => reducer(acc, { type: 'emit', event, now: T } as Action), s);
    expect(s.beat).toBeGreaterThan(firstBeat);
    expect(s.puzzle, `${id}: erstes Rätsel`).not.toBeNull();
    expect(s.overlay).toBeNull();
  });

  it('Mission 1: Der Prüfweg aus dem Einstieg ist machbar (Teamseite im Browser, sobald Nyx schreibt)', () => {
    let s = reducer(initialState(), { type: 'startMission', mission: 'm1', settings: DEFAULT_SETTINGS, name: 'Nova', now: T });
    s = reducer(s, { type: 'emit', event: 'mail.action:auftrag', now: T });
    expect(s.pages).toContain('neon-team');
    expect(s.apps).toContain('browser');
  });

  it('Mission 1: Startzustand mit Rang Signal, Desktop und Kodex im Handbuch', () => {
    const s = reducer(initialState(), { type: 'startMission', mission: 'm1', settings: DEFAULT_SETTINGS, name: 'Nova', now: T });
    expect(s.rank).toBe(0);
    expect(s.scene).toBe('desktop');
    expect(s.handbook).toContain('kodex');
  });
});

describe('6.3 Abdeckung: jede Mission in BEATS hat einen Eintrag in MISSIONS', () => {
  it('auf dem aktuellen Stand fehlt nichts', () => {
    expect(missingMissionEntries(BEATS, MISSIONS)).toEqual([]);
  });

  it('eine Test-Story mit m2-x ohne Eintrag schlägt an', () => {
    const story = [...BEATS, { id: 'm2-x', enter: [], until: [] } as Beat];
    expect(missingMissionEntries(story, MISSIONS)).toEqual(['m2']);
  });

  it('mit Eintrag für m2 (erster Beat m2-x, endet mit Rang Glow) ist die Test-Story abgedeckt', () => {
    const story = [
      ...BEATS,
      { id: 'm2-x', enter: [], until: ['a'] },
      { id: 'm2-glow', enter: [{ type: 'rank', rank: 2 }], until: [] },
    ] as Beat[];
    const m2: MissionDef = { ...MISSIONS[1], id: 'm2', firstBeat: 'm2-x' };
    expect(missingMissionEntries(story, [...MISSIONS, m2])).toEqual([]);
  });

  it('die Beats von Mission 1 (Storyboard-Nummern m3 … m13) gehören zu Mission 1', () => {
    expect(missingMissionEntries(BEATS, MISSIONS.filter((m) => m.id !== 'm1'))).toEqual(
      expect.arrayContaining(['m1', 'm3', 'm13']),
    );
  });
});
