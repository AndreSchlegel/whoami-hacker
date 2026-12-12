import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import { AGPC_PATHS } from './de/agpc';
import type { GameState } from '../engine/types';
import { atAbschluss } from '../test/states';
import { beatId, chooseOpen, M2_STEPS, m2Reducer, playM2, term, type Grenze } from '../test/m2';

const fromM1 = () => m2Reducer(atAbschluss(), { type: 'closeOverlay', now: 1 });
const toGrenze = () => M2_STEPS.hidden(M2_STEPS.findFile(M2_STEPS.accept(fromM1())));
const offeredChoices = (s: GameState) => s.messages.filter((m) => m.choices && !s.chosen[m.id]).flatMap((m) => m.choices!);

describe('4.8 Story Mission 2', () => {
  it.each(['b', 'c', 'a+b', 'a+c'] as Grenze[])('Grenz-Weg %s spielt bis m2-glow', (way) => {
    const states = playM2(fromM1(), { way });
    const end = states.at(-1)!;
    expect(beatId(end)).toBe('m2-glow');
    expect(end.overlay).toBe('mission-2-end');
    expect(end.rank).toBe(2);
    // Raptor schreibt nur im gemeinsamen Chat, es entsteht keine eigene Unterhaltung (O4).
    expect(end.messages.every((m) => m.conv !== ('raptor' as never))).toBe(true);
    expect(end.messages.some((m) => m.from === 'raptor')).toBe(true);
    // Die Grenz-Wahl zählt nie als Fehlversuch.
    expect(end.flags).toContain('grenze.done');
    const closed = m2Reducer(end, { type: 'closeOverlay', now: 1 });
    expect(closed.overlay).toBeNull();
  });

  it('nie zwei Overlay-Beats hintereinander', () => {
    const states = playM2(fromM1(), { way: 'a+b', challenge: true });
    for (let i = 1; i < states.length; i++) {
      if (states[i].overlay && states[i - 1].overlay) expect(states[i].overlay).toBe(states[i - 1].overlay);
    }
    const ids = BEATS.slice(BEATS.findIndex((b) => b.id === 'm2-post')).filter((b) => b.enter.some((e) => e.type === 'overlay' || e.type === 'rank'));
    expect(ids.map((b) => b.id)).toEqual(['m2-glow']);
  });

  it('Freischaltungen: Dateibefehle in Beat 1, ps/kill erst in Beat 5 mit Handbuch „Prozesse“, grep in Beat 6', () => {
    let s = M2_STEPS.accept(fromM1());
    expect(s.commands).toEqual(expect.arrayContaining(['pwd', 'ls', 'cd', 'cat']));
    expect(s.commands).not.toContain('kill');
    expect(s.commands).not.toContain('ps');
    expect(s.apps).toContain('dateien');
    s = toGrenze();
    expect(beatId(s)).toBe('m2-grenze');
    expect(s.commands).not.toContain('kill');
    expect(s.handbook).not.toContain('prozesse');
    // kill vor Beat 5 ist unbekannt, auch wenn jemand die PID schon kennt.
    expect(term(s, 'kill 3170').remote?.killed).toEqual([]);
    s = M2_STEPS.grenze(s, 'c');
    expect(beatId(s)).toBe('m2-prozess');
    expect(s.handbook).toContain('prozesse');
    expect(s.commands).toEqual(expect.arrayContaining(['ps', 'kill']));
    expect(s.commands).not.toContain('grep');
    s = M2_STEPS.process(s);
    expect(beatId(s)).toBe('m2-bericht');
    expect(s.commands).toContain('grep');
  });

  it('Weg (b) endet erst nach dem Lesen der Kopie, der Ordner bleibt sonst gesperrt', () => {
    let s = chooseOpen(toGrenze(), 'grenze-fragen');
    expect(beatId(s)).toBe('m2-grenze');
    expect(s.remote?.granted).toEqual([AGPC_PATHS.kopie]);
    const other = term(s, 'cat /home/lena/privat/notizen.txt');
    expect(beatId(other)).toBe('m2-grenze');
    s = term(s, `cat ${AGPC_PATHS.logins}`);
    expect(beatId(s)).toBe('m2-prozess');
    expect(s.flags).toContain('grenze.kopie');
  });

  it('nach Weg (a) werden nur noch (b) und (c) angeboten, ohne Fehlversuch', () => {
    const before = toGrenze();
    expect(offeredChoices(before)).toEqual(['grenze-trick', 'grenze-fragen', 'grenze-melden']);
    const s = chooseOpen(before, 'grenze-trick');
    expect(offeredChoices(s)).toEqual(['grenze-fragen', 'grenze-melden']);
    expect(() => chooseOpen(s, 'grenze-trick')).toThrow();
    expect(s.puzzle?.totalFails ?? 0).toBe(before.puzzle?.totalFails ?? 0);
    expect(s.remote?.granted).toEqual([]);
    expect(s.messages.at(-2)?.textId).toBe('raptor.m2.einlenken');
  });

  it('Beat 6 endet auch ohne Challenge; mit Challenge steht der Autostart-Eintrag im Bericht', () => {
    const without = playM2(fromM1()).at(-1)!;
    expect(without.flags).not.toContain('challenge.autostart');
    const withC = playM2(fromM1(), { challenge: true }).at(-1)!;
    expect(withC.flags).toContain('challenge.autostart');
    expect(withC.messages.filter((m) => m.textId === 'nyx.m2.challenge.ok')).toHaveLength(1);
  });

  it('Effekte laufen nur einmal: wiederholtes ls -a schreibt nicht erneut', () => {
    let s = M2_STEPS.findFile(M2_STEPS.accept(fromM1()));
    s = term(term(term(s, 'cd ~'), 'ls -a'), 'ls -a');
    expect(s.messages.filter((m) => m.textId === 'nyx.m2.lsa')).toHaveLength(1);
    expect(s.handbook).toContain('versteckte-dateien');
  });
});
