import { bauDial, KARTE_TASK, M9, RUNDE_DIAL } from '../content/de/arcade';
import { BEATS } from '../content/de/story';
import { closeSensitive } from '../logic/sensitive';
import { DACH_DEMO, STANDARD } from '../logic/arcade/levels';
import { act9, beat9, directM9, m9Reducer, M9_STEPS, playM9 } from '../test/m9';
import { restoreState, serialize } from './persistence';
import { DEFAULT_SETTINGS } from './reducer';
import type { GameState } from './types';

const finished = () => M9_STEPS.close(playM9(directM9()).at(-1)!);
const start = (s: GameState, mission: 'm2' | 'm9') => m9Reducer(s, { type: 'startMission', mission, settings: DEFAULT_SETTINGS, name: 'Nova', now: 1 });

describe('Mission 9: Reducer', () => {
  it('läuft vom Direktstart bis zum Ende, ohne Rang und ohne Fehlversuch', () => {
    const states = playM9(directM9());
    expect(states.map(beat9)).toEqual(['m9-post', 'm9-spielen', 'm9-zettel', 'm9-wohin', 'm9-wohin', 'm9-grenze', 'm9-grenze', 'm9-nachspielen', 'm9-nachspielen', 'm9-lampen', 'm9-ende']);
    expect(states.at(-1)!.overlay).toBe('mission-m9-end');
    expect(states.every((s) => s.rank === 0 && (s.puzzle?.totalFails ?? 0) === 0)).toBe(true);
    for (const s of states) expect(beat9(restoreState(JSON.parse(JSON.stringify(serialize(s)))))).toBe(beat9(s));
  });

  it('rechnet selbst nach: unfertige Runde, echte Zahl und Gegenprobe ohne Unterschied zählen nicht', () => {
    const [, spielen, zettel] = playM9(directM9());
    expect(act9(spielen, { type: 'arcadePlayed', moves: ['rechts'] })).toBe(spielen);
    expect(zettel.dials[RUNDE_DIAL]).toBe(6);
    expect(act9(zettel, { type: 'arcadeClaim', funken: 6 })).toBe(zettel);
    expect(act9(zettel, { type: 'arcadeClaim', funken: 1.5 })).toBe(zettel);
    const nach = playM9(directM9())[8];
    expect(act9(nach, { type: 'arcadeSend', rules: STANDARD, moves: DACH_DEMO }).flags).not.toContain(M9.gegenprobe);
  });

  it('Aktionen wirken nur in ihrem Schritt', () => {
    const post = directM9();
    for (const k of ['spielen', 'zettel', 'amServer', 'streng', 'zuege', 'gegenprobe'] as const) expect(M9_STEPS[k](post)).toBe(post);
  });
});

describe('Mission 9: Ergebnis mitnehmen', () => {
  const done = () => {
    let s = act9(finished(), { type: 'setDial', dial: bauDial('schwerkraft'), value: 0 });
    s = act9(s, { type: 'setMarks', task: KARTE_TASK, items: ['funke', 'sprung'] });
    return s;
  };

  it('Prolog mit `keep` und jeder Missionsstart behalten Werkstatt, Handbuch und Mappenblatt', () => {
    for (const s of [m9Reducer(done(), { type: 'newGame', settings: DEFAULT_SETTINGS, keep: true, now: 1 }), start(done(), 'm2')]) {
      expect(s.flags).toContain('mission.closed:m9');
      expect(s.apps).toContain('dachkatze');
      expect(s.handbook).toEqual(expect.arrayContaining(['rechner-server', 'eigenes-spiel']));
      expect(s.dials[bauDial('schwerkraft')]).toBe(0);
      expect(s.marks[KARTE_TASK]).toEqual(['funke', 'sprung']);
      expect(s.messages.some((m) => m.textId.includes('m9'))).toBe(false);
      expect(s.flags.some((f) => f.startsWith('m9.'))).toBe(false);
      expect(() => restoreState(JSON.parse(JSON.stringify(serialize(s))))).not.toThrow();
    }
  });

  it('„Neues Spiel“ beginnt leer, ein neuer Start von Mission 9 auch', () => {
    expect(m9Reducer(done(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: 1 }).flags).not.toContain('mission.closed:m9');
    expect(start(done(), 'm9').flags).not.toContain('mission.closed:m9');
  });

  it('nach Mission 8 kommt Mission 9 nur, wenn sie noch nicht gespielt ist', () => {
    const gate = (s: GameState): GameState => ({ ...s, beat: BEATS.findIndex((b) => b.id === 'm8-tor') });
    const fresh = closeSensitive(gate(start(directM9(), 'm2')), 'm8');
    expect(beat9(fresh)).toBe('m9-post');
    expect(fresh.overlay).toBeNull();
    const played = closeSensitive(gate(start(done(), 'm2')), 'm8');
    expect(beat9(played)).toBe('m9-ende');
    expect(played.overlay).toBeNull();
    expect(played.mails).not.toContain('lampen-anfrage');
  });
});
