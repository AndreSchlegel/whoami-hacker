import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  SAVE_VERSION,
  TERMINAL_EVENTS,
  type AppId,
  type Effect,
  type FsNode,
  type GameState,
  type ProcessDef,
  type RemoteState,
  type ReportDef,
} from './types';

/** Verträge von Mission 2 (Tasks 1.1/1.2): Beispielobjekte müssen sich gegen die Typen kompilieren lassen. */
describe('Verträge Mission 2', () => {
  it('Effekte mit Bedingung, Flag, Verbindung, Zustimmung, Bericht, Abschluss-Rang und Absender:in', () => {
    const effects: Effect[] = [
      { type: 'message', conv: 'nyx', textId: 'nyx.ende', from: 'raptor', if: { flag: 'report.group' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.ende', if: [{ flag: 'report.sent' }, { flag: 'report.group', not: true }] },
      { type: 'flag', flag: 'grenze.done' },
      { type: 'connect', host: 'ag-pc' },
      { type: 'grant', path: '/home/lena/privat/skingen-kopie' },
      { type: 'report', id: 'ag' },
      { type: 'rank', rank: 2, final: true },
    ];
    expect(effects).toHaveLength(7);
    expectTypeOf<'dateien'>().toMatchTypeOf<AppId>();
    expect(SAVE_VERSION).toBe(8);
  });

  it('Spielstand trägt den verbundenen Rechner', () => {
    const remote: RemoteState = { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] };
    expectTypeOf<GameState['remote']>().toEqualTypeOf<RemoteState | null>();
    expect(remote.cwd).toBe('/home/ag');
  });

  it('Inhaltsschemata: Dateibaum, Prozess, Bericht', () => {
    const tree: FsNode = {
      name: '',
      children: [{ name: 'home', children: [{ name: 'a.txt', lines: [{ text: 'x', marks: [{ clue: 'c', mark: 'x' }] }] }, { name: 'privat', locked: true, children: [] }] }],
    };
    const proc: ProcessDef = { id: 'skingen', pid: 3170, name: 'systemhelper', cpu: 87, path: '/home/ag/.skingen', minStyle: 'user', kind: 'target' };
    const report: ReportDef = {
      id: 'ag',
      recipient: null,
      sections: [{ id: 'f', legend: 'bericht.legend.findings', multiple: true, options: [{ id: 'a', label: 'bericht.finding.weak', kind: 'required' }] }],
      sentEvent: 'report.sent:ag',
      missing: 'bericht.fail.missing',
      done: 'bericht.done',
      checkEvent: 'check.closed:ag',
    };
    expect([tree.name, proc.kind, report.id]).toEqual(['', 'target', 'ag']);
  });

  it('Ereignisnamen nach design.md A5', () => {
    expect(TERMINAL_EVENTS.command('ls')).toBe('terminal:ls');
    expect(TERMINAL_EVENTS.lsAll).toBe('terminal:ls-a');
    expect(TERMINAL_EVENTS.fileRead('/home/ag/x.txt')).toBe('file.read:/home/ag/x.txt');
    expect(TERMINAL_EVENTS.denied('/home/lena/privat')).toBe('fs.denied:/home/lena/privat');
    expect(TERMINAL_EVENTS.blocked('rm')).toBe('cmd.blocked:rm');
    expect(TERMINAL_EVENTS.killed('skingen')).toBe('process.killed:skingen');
    expect(TERMINAL_EVENTS.kept('desktop')).toBe('process.kept:desktop');
    expect(TERMINAL_EVENTS.grepMatch('/home/ag/a.txt', 23)).toBe('grep.match:/home/ag/a.txt:23');
    expect(TERMINAL_EVENTS.pathUnknown).toBe('path.unknown');
  });
});
