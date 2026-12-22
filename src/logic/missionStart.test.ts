import { describe, expect, it } from 'vitest';
import { buildStartState, findSolutionLeaks } from './missionStart';
import { missionPrefix, selectableMissions } from './missions';
import { rankOverview } from './ranks';
import { DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import type { Beat, GameState, MissionDef, Settings, StartProfile } from '../engine/types';
import { initialTerminal } from './terminal';

const SETTINGS: Settings = { style: 'root', fontSize: 'gross', effects: false, frame: false, background: 'strom', avatar: 'mond', color: 'oliv' };

const PROFILE: StartProfile = {
  rank: 1,
  scene: 'desktop',
  apps: ['mail', 'handbook', 'terminal'],
  commands: ['help', 'whoami', 'clear'],
  handbook: ['kodex', 'osint'],
  pages: ['neon-home'],
  flags: ['start.direct:m9'],
};

describe('buildStartState', () => {
  const s = buildStartState(PROFILE, SETTINGS, 'Nova-Fuchs');

  it('übernimmt Rang, Szene, Apps, Befehle, Handbuch, Seiten, Einstellungen und Name', () => {
    expect(s.rank).toBe(1);
    expect(s.scene).toBe('desktop');
    expect(s.apps).toEqual(['mail', 'handbook', 'terminal']);
    expect(s.commands).toEqual(['help', 'whoami', 'clear']);
    expect(s.handbook).toEqual(['kodex', 'osint']);
    expect(s.pages).toEqual(['neon-home']);
    expect(s.settings).toEqual(SETTINGS);
    expect(s.name).toBe('Nova-Fuchs');
  });

  it('setzt start.direct und start.direct:<id>', () => {
    expect(s.flags).toEqual(['start.direct', 'start.direct:m9']);
  });

  it('nichts gilt als neu', () => {
    expect(s.newApps).toEqual([]);
    expect(s.newHandbook).toEqual([]);
  });

  it('enthält keine Funde, Versuche, Nachrichten, Mails, Antworten, Rätsel oder Terminal-Verlauf', () => {
    expect(s.clues).toEqual([]);
    expect(s.attempts).toEqual([]);
    expect(s.messages).toEqual([]);
    expect(s.readUpTo).toEqual({});
    expect(s.readMails).toEqual([]);
    expect(s.blocked).toEqual([]);
    expect(s.mails).toEqual([]);
    expect(s.chosen).toEqual({});
    expect(s.puzzle).toBeNull();
    expect(s.overlay).toBeNull();
    expect(s.tip).toBeNull();
    expect(s.terminal).toEqual(initialTerminal());
    expect(s.beat).toBe(-1);
    expect(s.counter).toBe(0);
  });

  it('kürzt zu lange Namen auf das Speicherlimit', () => {
    expect(buildStartState(PROFILE, SETTINGS, 'x'.repeat(40)).name).toHaveLength(16);
  });
});

describe('findSolutionLeaks', () => {
  const clean = buildStartState(PROFILE, DEFAULT_SETTINGS, 'Nova');
  const MARKERS = ['GEHEIM-42', 'Schnuffel'];

  it('liefert für einen sauberen Zustand eine leere Liste', () => {
    expect(findSolutionLeaks(clean, MARKERS)).toEqual([]);
  });

  it('findet eingeschleuste Marker in Flag, Nachricht und Handbuch (ohne Groß-/Kleinschreibung)', () => {
    const inFlag: GameState = { ...clean, flags: [...clean.flags, 'note:geheim-42'] };
    expect(findSolutionLeaks(inFlag, MARKERS)).toEqual(['GEHEIM-42']);
    // Nachricht: Nyx' Prüfcode steht im Chatprofil, sobald die Unterhaltung existiert.
    const inMessage: GameState = { ...clean, messages: [{ id: 'm0', conv: 'nyx', textId: 'nyx.hello' }] };
    expect(findSolutionLeaks(inMessage, ['nx-7-lux'])).toEqual(['nx-7-lux']);
    // Handbuch: „Passwörter“ nennt Haustiernamen; ein Marker daraus wird gefunden.
    const inHandbook: GameState = { ...clean, handbook: [...clean.handbook, 'passwoerter'] };
    expect(findSolutionLeaks(inHandbook, ['HAUSTIERNAME'])).toEqual(['HAUSTIERNAME']);
  });

  it('findet Lösungsdaten in einer App (Werkstatt zeigt Friedrichs Passwort) und auf Seiten (Teamseite zeigt Codes)', () => {
    expect(findSolutionLeaks({ ...clean, apps: [...clean.apps, 'werkstatt'] }, ['2014'])).toEqual(['2014']);
    expect(findSolutionLeaks({ ...clean, pages: ['neon-team'] }, ['NX-7-LUX'])).toEqual(['NX-7-LUX']);
  });

  it('ignoriert Zahlen im Spielstand (Zeitstempel sind keine Texte)', () => {
    const s: GameState = { ...clean, counter: 2014, puzzle: null };
    expect(findSolutionLeaks(s, ['2014'])).toEqual([]);
  });
});

const beat = (id: string): Beat => ({ id, enter: [], until: ['x'] });
const mission = (id: MissionDef['id'], firstBeat: string): MissionDef => ({
  id,
  title: 'mission.m1.title',
  teaser: 'mission.m1.teaser',
  firstBeat,
  start: null,
  solutionMarkers: ['x'],
});

describe('selectableMissions', () => {
  const missions = [mission('m2', 'm2-start'), mission('prolog', 'p1'), mission('m1', 'm1-a')];

  it('ohne m2-Beats: nur Prolog und Mission 1, in Story-Reihenfolge', () => {
    const beats = [beat('p1'), beat('m1-a')];
    expect(selectableMissions(missions, beats).map((m) => m.id)).toEqual(['prolog', 'm1']);
  });

  it('mit m2-Beats: Mission 2 erscheint nach Mission 1', () => {
    const beats = [beat('p1'), beat('m1-a'), beat('m2-start')];
    expect(selectableMissions(missions, beats).map((m) => m.id)).toEqual(['prolog', 'm1', 'm2']);
  });

  it('missionPrefix erkennt m<n>-Beats', () => {
    expect(missionPrefix('m2-start')).toBe('m2');
    expect(missionPrefix('m13-spark')).toBe('m13');
    expect(missionPrefix('p2-phone')).toBeNull();
  });
});

describe('rankOverview', () => {
  it('Rang Signal: Signal aktuell und erreicht, alle anderen ohne Freischaltungen', () => {
    const r = rankOverview(0);
    expect(r.map((x) => x.name)).toEqual(['Signal', 'Spark', 'Glow', 'Flare', 'Neon']);
    expect(r[0]).toMatchObject({ current: true, reached: true });
    expect(r[0].unlocks.length).toBeGreaterThan(0);
    expect(r.slice(1).every((x) => !x.current && !x.reached && x.unlocks.length === 0)).toBe(true);
  });

  it('Rang Spark: Spark mit „nach Mission 1“ und dem Terminal', () => {
    const spark = rankOverview(1)[1];
    expect(spark.current).toBe(true);
    expect(spark.milestone).toMatch(/nach Mission 1/);
    expect(spark.unlocks.join(' ')).toMatch(/Terminal.*help, whoami und clear/);
  });

  it('Rang Glow: Signal bis Glow erreicht', () => {
    const r = rankOverview(2);
    expect(r.filter((x) => x.reached).map((x) => x.name)).toEqual(['Signal', 'Spark', 'Glow']);
    expect(r[2].current).toBe(true);
  });

  it('Glow nennt „nach Mission 2“, obwohl es noch keine Mission-2-Beats gibt', () => {
    expect(rankOverview(1)[2].milestone).toMatch(/nach Mission 2/);
  });

  it('künftige Ränge nennen keine Werkzeuge oder Befehle', () => {
    for (const x of rankOverview(1).filter((r) => !r.reached)) {
      expect(x.unlocks).toEqual([]);
      expect(x.milestone).not.toMatch(/Terminal|Befehl|Werkzeug|help|whoami/);
    }
    expect(rankOverview(1)[3].milestone).toMatch(/nach Mission 3/);
    expect(rankOverview(1)[4].milestone).toMatch(/nach Mission 4/);
  });

  it('ohne Rang (-1) ist keiner aktuell', () => {
    expect(rankOverview(-1).some((x) => x.current || x.reached)).toBe(false);
  });
});

it('initialState bleibt unverändert nutzbar (Re-Export aus reducer)', () => {
  expect(initialState().beat).toBe(-1);
});
