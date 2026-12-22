/** Missionen 7 und 8 als Geschichte: jeder Beat in jedem Stil, Neuladen, Ende allein aus dem Tor, Ketten von Direktstarts. */
import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import { MISSIONS } from './de/missions';
import { createReducer, DEFAULT_SETTINGS } from '../engine/reducer';
import { restoreState, serialize } from '../engine/persistence';
import type { GameState, MissionId } from '../engine/types';
import { closeSensitive, openSensitive, waitingGate } from '../logic/sensitive';
import { taskText } from '../logic/orientation';
import { directSensitive, M7_WAY, playSensitive } from '../test/m7';
import { M8_WAY } from '../test/m8';
import { DIRECT_PLAYS } from '../test/plays';
import { beatOf, beatsOf } from '../test/story';
import { STYLES } from '../test/heikel';

const reducer = createReducer(BEATS);
const WAYS = [['m7', M7_WAY], ['m8', M8_WAY]] as const;
const NOW = 1_000;

describe.each(WAYS)('%s', (id, way) => {
  it.each(STYLES)('Durchspiel im Stil %s: jeder Beat, Aufgabe in jedem Beat, keine Fehlversuche, Abschluss ohne Rang', (style) => {
    const gate = directSensitive(id, { style });
    expect([beatOf(gate), waitingGate(gate)?.id, gate.rank]).toEqual([`${id}-tor`, id, 4]);
    const states = playSensitive(gate, id, way);
    expect([...new Set(states.map(beatOf))]).toEqual(beatsOf(id).map((b) => b.id));
    const end = states.at(-1)!;
    // Das Abschlussfenster kommt aus dem Schutzrahmen (`ended`), nicht aus dem Spielstand.
    expect([beatOf(end), end.overlay, end.rank]).toEqual([`${id}-ende`, null, 4]);
    for (const s of states.slice(0, -1)) expect(taskText(s), beatOf(s)).not.toBe('');
    for (const s of states) expect([s.puzzle?.totalFails ?? 0, s.clues.length, Object.keys(s.chosen).length, s.attempts.length], beatOf(s)).toEqual([0, 0, 0, 0]);
  });

  it('Direkteinstieg: Teamseite und Übungsraum kommen dazu, keine Spur der gewählten Mission', () => {
    const gate = directSensitive(id);
    expect(gate.flags).not.toContain(`start.direct:${id}`);
    expect(JSON.stringify(serialize(gate))).not.toMatch(new RegExp(`start\\.direct:${id}|gate\\.play`));
    const states = playSensitive(gate, id, way);
    expect(states[1].pages).toContain('neon-team');
    expect(states[1].apps).not.toContain('uebungsraum');
    expect(states[2].apps).toContain('uebungsraum');
    if (id === 'm7') expect(states[1].apps).toContain('chat');
  });

  it('Neuladen setzt an jeder Stelle denselben Stand fort', () => {
    for (const s of playSensitive(directSensitive(id), id, way).slice(1)) {
      const back = restoreState(JSON.parse(JSON.stringify(serialize(s))), NOW);
      expect([beatOf(back), back.marks, back.dials, back.apps, back.mails]).toEqual([beatOf(s), s.marks, s.dials, s.apps, s.mails]);
    }
  });

  it('ein Ereignis eines späteren Schritts beendet den laufenden nicht', () => {
    const states = playSensitive(directSensitive(id), id, way);
    way.forEach(([beat], i) => {
      const s = states.find((x) => beatOf(x) === beat)!;
      for (const [, later] of way.slice(i + 1)) {
        const last = later.at(-1)!;
        expect(beatOf(reducer(s, last)), beat).toBe(beat);
      }
    });
  });

  it('der Endstand hängt nur vom Tor ab und enthält nichts aus der Mission', () => {
    const gate = directSensitive(id);
    const end = closeSensitive(gate, id, NOW);
    expect(end.flags).toContain(`mission.closed:${id}`);
    expect([end.marks, end.dials]).toEqual([gate.marks, gate.dials]);
    const text = JSON.stringify(serialize(end)).replace(`mission.closed:${id}`, '').replace(/"beatId":"[^"]*"/, '');
    // Außer dem aktuellen Beat (Ende oder nächstes Tor) kommt keine Kennung einer heiklen Mission vor.
    expect(text.match(/.{0,20}(gate\.play|uebungsraum|m7-|m8-|m7\.|m8\.).{0,20}/)?.[0]).toBeUndefined();
    for (const h of MISSIONS.find((m) => m.id === id)!.sensitive!.handbook) expect(end.handbook).toContain(h);
  });
});

describe('Ketten von Direktstarts', () => {
  const chain = (gate: GameState, id: MissionId, way: typeof M7_WAY) => {
    expect([beatOf(gate), waitingGate(gate)?.id]).toEqual([`${id}-tor`, id]);
    // Ohne „Spielen“ beginnt nichts von selbst.
    expect(gate.apps).not.toContain('uebungsraum');
    expect(beatOf(openSensitive(gate, id, NOW))).toBe(way[0][0]);
    const run = playSensitive(gate, id, way);
    expect(beatOf(run.at(-1)!)).toBe(`${id}-ende`);
    return closeSensitive(gate, id, NOW);
  };

  it('Direktstart Mission 7, dann 8', () => {
    const after7 = chain(directSensitive('m7'), 'm7', M7_WAY);
    const after8 = chain(after7, 'm8', M8_WAY);
    expect(after8.flags).toEqual(expect.arrayContaining(['mission.closed:m7', 'mission.closed:m8']));
    expect(after8.handbook).toEqual(expect.arrayContaining(['mobbing-gruppen', 'vertrauen']));
  });

  // Läuft von selbst, sobald Mission 6 im Spiel und in `test/plays.ts` eingetragen ist.
  const m6 = (DIRECT_PLAYS as Partial<Record<string, (typeof DIRECT_PLAYS)['m4']>>).m6;
  it.skipIf(!m6)('Direktstart Mission 6, dann 7: Chat, Teamseite und Übungsraum sind da', () => {
    let s = m6!({ ...DEFAULT_SETTINGS }).at(-1)!;
    if (s.overlay) s = reducer(s, { type: 'closeOverlay', now: NOW });
    chain(s, 'm7', M7_WAY);
    const run = playSensitive(s, 'm7', M7_WAY);
    expect(run[2].apps).toEqual(expect.arrayContaining(['chat', 'browser', 'uebungsraum']));
    expect(run[1].pages).toContain('neon-team');
  });
});
