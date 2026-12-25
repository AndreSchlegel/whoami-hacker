/** Ablauf von Mission 9: ruhiger Beginn, Vorstellungen nur beim Direkteinstieg, Entscheidungen, Kette mit dem Prolog. */
import { describe, expect, it } from 'vitest';
import { act9, beat9, choose9, directM9, m9Reducer, M9_STEPS, playM9, type Lampen } from '../test/m9';
import { beatsOf, playAll } from '../test/story';
import { exportCode, importCode, restoreState, serialize } from '../engine/persistence';
import type { GameState, Style } from '../engine/types';
import { conditionsMet, DEFAULT_SETTINGS } from '../engine/reducer';
import { storyFinished, taskText } from '../logic/orientation';
import { closeSensitive } from '../logic/sensitive';
import { MISSION_ENDS } from './de/missionEnds';

const STYLES: Style[] = ['user', 'admin', 'root'];
const CHOICES: Lampen[] = ['m9-loeschen', 'm9-neu', 'm9-abstimmen'];
const NEU = ['raptor.m9.neu', 'pixel.m9.neu', 'nyx.m9.neu'];
const texts = (s: GameState) => s.messages.map((m) => m.textId as string).filter((t) => t.includes('.m9.'));
const recap = (s: GameState) => MISSION_ENDS.m9!.recap.flatMap((r) => (typeof r === 'string' ? [r] : conditionsMet(s.flags, r.if) ? [r.text] : [])) as string[];

const CHAIN = playAll();
const at8 = CHAIN.find((s) => beat9(s) === 'm8-tor')!;

describe('Ruhiger Beginn nach Mission 8', () => {
  it('nur die Mail: kein Tipp, kein Chat, kein Overlay, keine neue App', () => {
    const s = closeSensitive(at8, 'm8', 1_000);
    expect(beat9(s)).toBe('m9-post');
    expect(s.mails.filter((m) => !at8.mails.includes(m))).toEqual(['lampen-anfrage']);
    expect(s.messages).toEqual(at8.messages);
    expect(s.tip).toBe(at8.tip);
    expect(s.overlay).toBeNull();
    expect(s.apps).toEqual(at8.apps);
    expect(s.apps).not.toContain('dachkatze');
  });

  it('auch beim Direkteinstieg ist die Erlaubnis das Erste; die App kommt erst danach', () => {
    const s = directM9();
    expect(s.tip).toBeNull();
    expect(s.messages).toEqual([]);
    expect(s.apps).not.toContain('dachkatze');
    expect(M9_STEPS.accept(s).apps).toContain('dachkatze');
  });
});

describe('Durchspiel', () => {
  it.each(STYLES.flatMap((style) => CHOICES.map((c) => [style, c] as const)))('Stil %s, Entscheidung %s', (style, c) => {
    const states = playM9(directM9({ style })).slice(0, -1);
    states.push(M9_STEPS.wahl(states.at(-1)!, c));
    expect([...new Set(states.map(beat9))]).toEqual(beatsOf('m9').map((b) => b.id));
    const end = states.at(-1)!;
    expect(end.overlay).toBe('mission-m9-end');
    expect(end.rank).toBe(0);
    expect(recap(end)).toEqual(['end.m9.recap', `end.${c.replace('-', '.')}`, 'end.m9.prolog']);
    for (const s of states) expect(s.puzzle?.totalFails ?? 0).toBe(0);
    for (const s of states) expect(taskText(s).length).toBeGreaterThan(5);
    expect(storyFinished(M9_STEPS.close(end))).toBe(true);
  });

  it('die drei Entscheidungen unterscheiden sich nur in der Wahl', () => {
    const open = playM9(directM9()).at(-2)!;
    const strip = (c: Lampen) => {
      const s = M9_STEPS.close(choose9(open, c));
      return { beat: s.beat, apps: s.apps, handbook: s.handbook, chat: texts(s), flags: s.flags.filter((f) => f !== `choice:${c}`) };
    };
    expect(strip('m9-neu')).toEqual(strip('m9-loeschen'));
    expect(strip('m9-abstimmen')).toEqual(strip('m9-loeschen'));
  });

  it('Pixel meldet sich erst nach der Fälschung, Nyx vor dem Nachspielen, Raptors Wahl steht zuletzt', () => {
    expect(texts(playM9(directM9()).at(-1)!)).toEqual([
      'raptor.m9.neu', 'raptor.m9.start', 'pixel.m9.neu', 'pixel.m9.folge', 'raptor.m9.zugeben', 'nyx.m9.neu', 'nyx.m9.zuege', 'nyx.m9.grenze', 'raptor.m9.lampen',
    ]);
  });

  it('in der Kette stellt sich niemand noch einmal vor, und der Prolog wird nicht empfohlen', () => {
    const end = CHAIN.find((s) => s.overlay === 'mission-m9-end')!;
    for (const t of NEU) expect(texts(end)).not.toContain(t);
    expect(texts(end)).toContain('raptor.m9.start');
    expect(recap(end)).not.toContain('end.m9.prolog');
    expect(end.rank).toBe(4);
  });

  it('jede Figur stellt sich vor ihrer ersten Nachricht vor (Direkteinstieg)', () => {
    const end = playM9(directM9()).at(-1)!;
    for (const who of ['raptor', 'pixel', 'nyx']) expect(texts(end).find((t) => t.startsWith(`${who}.`))).toBe(`${who}.m9.neu`);
  });

  it('jeder Zwischenstand übersteht Neuladen und Export', async () => {
    for (const s of playM9(directM9())) {
      expect(beat9(restoreState(serialize(s), 1_000))).toBe(beat9(s));
      const back = await importCode(await exportCode(s), 1_000);
      expect([back.apps, back.marks, back.dials]).toEqual([s.apps, s.marks, s.dials]);
    }
  });

  it('Stilwechsel nach jedem Schritt', () => {
    let s = directM9({ style: 'root' });
    (['accept', 'spielen', 'zettel', 'amServer', 'streng', 'locker', 'zuege', 'gegenprobe'] as const).forEach((k, i) => {
      s = act9(s, { type: 'setSettings', settings: { style: STYLES[i % 3] } });
      s = M9_STEPS[k](s);
    });
    expect(M9_STEPS.wahl(s).overlay).toBe('mission-m9-end');
  });
});

describe('Kette: Direktstart, dann Prolog', () => {
  const done = M9_STEPS.close(playM9(directM9()).at(-1)!);
  const prolog = m9Reducer(done, { type: 'newGame', settings: { ...DEFAULT_SETTINGS }, keep: true, now: 2_000 });

  it('beginnt am Anfang und behält Werkstatt, Handbuch und Mappenblatt, sonst nichts', () => {
    expect(beat9(prolog)).toBe('p2-phone');
    expect(prolog.apps).toContain('dachkatze');
    expect(prolog.handbook).toEqual(expect.arrayContaining(['rechner-server', 'eigenes-spiel']));
    expect(texts(prolog)).toEqual([]);
    expect(prolog.flags).not.toContain('start.direct:m9');
  });

  it('das Mappenblatt zeigt die eigene Wahl, aber nicht mehr die Empfehlung für den Prolog', () => {
    expect(recap(prolog)).toEqual(['end.m9.recap', 'end.m9.abstimmen']);
  });

  it('nach Mission 8 kommt Mission 9 nicht noch einmal, und niemand stellt sich doppelt vor', () => {
    const s = closeSensitive({ ...at8, flags: [...at8.flags, 'mission.closed:m9'] }, 'm8', 3_000);
    expect(beat9(s)).toBe('m9-ende');
    expect(s.overlay).toBeNull();
    expect(s.mails).not.toContain('lampen-anfrage');
    expect(storyFinished(s)).toBe(true);
  });
});
