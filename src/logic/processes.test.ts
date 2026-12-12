import { describe, expect, it } from 'vitest';
import { AGPC } from '../content/de/agpc';
import { cpuLoad, decideKill, visibleProcesses } from './processes';

describe('3.3 Prozesse', () => {
  it('sichtbare Prozesse je Stil: user 6 (ein systemhelper), admin 10 und root 12 (je zwei)', () => {
    const count = (st: 'user' | 'admin' | 'root') => visibleProcesses(AGPC.processes, st, []);
    expect(count('user')).toHaveLength(6);
    expect(count('admin')).toHaveLength(10);
    expect(count('root')).toHaveLength(12);
    expect(count('user').filter((p) => p.name === 'systemhelper')).toHaveLength(1);
    expect(count('admin').filter((p) => p.name === 'systemhelper')).toHaveLength(2);
  });

  it('Stilwechsel behält die PIDs, Reihenfolge nach PID, gestoppte verschwinden', () => {
    const pids = (st: 'user' | 'admin' | 'root') => new Map(visibleProcesses(AGPC.processes, st, []).map((p) => [p.id, p.pid]));
    for (const [id, pid] of pids('user')) expect(pids('root').get(id)).toBe(pid);
    const root = visibleProcesses(AGPC.processes, 'root', []).map((p) => p.pid);
    expect(root).toEqual([...root].sort((a, b) => a - b));
    expect(visibleProcesses(AGPC.processes, 'user', ['skingen']).map((p) => p.id)).not.toContain('skingen');
  });

  it('kill-Entscheidung: Ziel, schon gestoppt, geschützt, harmlos, unbekannt', () => {
    expect(decideKill(AGPC.processes, 3170, [])).toMatchObject({ kind: 'stopped', proc: { id: 'skingen' } });
    expect(decideKill(AGPC.processes, 3170, ['skingen'])).toMatchObject({ kind: 'already' });
    expect(decideKill(AGPC.processes, 117, [])).toMatchObject({ kind: 'kept', proc: { id: 'desktop', kind: 'protected' } });
    expect(decideKill(AGPC.processes, 402, [])).toMatchObject({ kind: 'kept', proc: { id: 'systemhelper' } });
    expect(decideKill(AGPC.processes, 311, [])).toMatchObject({ kind: 'kept', proc: { kind: 'harmless' } });
    expect(decideKill(AGPC.processes, 9999, [])).toEqual({ kind: 'unknown' });
  });

  it('CPU-Last aus gestoppten Prozessen: hoch (> 80 %) vorher, niedrig nachher', () => {
    expect(cpuLoad(AGPC, [])).toBeGreaterThan(80);
    expect(cpuLoad(AGPC, ['skingen'])).toBeLessThan(10);
  });
});

describe('Review: CPU-Werte (Teamentscheidung)', () => {
  it('Anzeige 91 % vorher und 8 % nachher, in jedem Stil gleich der Summe in ps', () => {
    expect(cpuLoad(AGPC, [])).toBe(91);
    expect(cpuLoad(AGPC, ['skingen'])).toBe(8);
    for (const st of ['user', 'admin', 'root'] as const) {
      for (const killed of [[], ['skingen']]) {
        const sum = visibleProcesses(AGPC.processes, st, killed).reduce((s, p) => s + p.cpu, 0);
        expect(sum, `${st} ${killed.join()}`).toBe(cpuLoad(AGPC, killed));
      }
    }
  });
});
