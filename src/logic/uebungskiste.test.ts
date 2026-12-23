/** Übungskiste auf dem eigenen Laptop: wann sie offen ist, was darin geht und was unverändert bleibt. */
import { describe, expect, it } from 'vitest';
import { loadLocal, saveLocal } from '../engine/persistence';
import type { GameState } from '../engine/types';
import { ui } from './text';
import { completeInput, GAME_COMMANDS, promptText, renderTermLine, sanitizeTermLine } from './terminal';
import { ownStateOf, ownView } from './uebungskiste';
import { directM2, M2_STEPS, playM2, term } from '../test/m2';
import { directM3, M3_STEPS } from '../test/m3';
import { directM4, playM4 } from '../test/m4';
import { directM5 } from '../test/m5';
import { directM6 } from '../test/m6';
import { directM7, playM7 } from '../test/m7';
import { directM8, playM8 } from '../test/m8';

/** Zeilen der letzten Eingabe. */
const last = (s: GameState) => s.terminal.lines.slice(s.terminal.lines.map((l) => l.kind).lastIndexOf('in') + 1).map(renderTermLine);
const say = (s: GameState, ...cmds: string[]) => cmds.reduce(term, s);
const prompt = (s: GameState) => promptText(s.name, s.remote, ownView(ownStateOf(s))?.cwd);

const m2End = playM2(directM2()).at(-1)!;
const afterM2 = M2_STEPS.close(m2End);
const m4End = playM4(directM4()).at(-1)!;
const afterM4 = M2_STEPS.close(m4End);

describe('Wann die Kiste offen ist', () => {
  it('erst nach dem Abschluss von Mission 2, dann mit der Küche; Zettel und Waffeln erst nach Mission 4', () => {
    expect(ownView(ownStateOf(directM2()))).toBeNull();
    expect(ownView(ownStateOf(m2End))).toBeNull();
    expect(last(say(afterM2, 'ls'))).toEqual(['uebungskiste/']);
    expect(last(say(afterM2, 'ls uebungskiste'))).toEqual(['liesmich.txt', 'kueche/']);
    expect(last(say(afterM2, 'cd uebungskiste/zettel')).join()).toMatch(/gibt es hier nicht/);
    expect(last(say(m4End, 'ls uebungskiste'))).toEqual(['liesmich.txt', 'kueche/']);
    expect(last(say(afterM4, 'ls uebungskiste'))).toEqual(['liesmich.txt', 'kueche/', 'zettel/', 'waffeln/']);
  });

  it('gilt auch nach dem Direkteinstieg, aber nur mit freigeschalteten Befehlen', () => {
    expect(last(say(directM3(), 'ls uebungskiste'))).toEqual(['liesmich.txt', 'kueche/']);
    // Direkteinstieg in Mission 5: `caesar` fehlt, also gibt es auch keine Zettel.
    expect(last(say(directM5(), 'ls uebungskiste'))).toEqual(['liesmich.txt', 'kueche/']);
    expect(ownView({ ...ownStateOf(directM5()), commands: ['help', 'ls', 'cat'] })).toBeNull();
  });

  it('läuft ein Auftrag auf einem Gerät, bleibt der Weg zur Anmeldung wie bisher', () => {
    const inBox = say(directM3(), 'cd uebungskiste');
    const s = M3_STEPS.acceptOnly(inBox);
    expect(prompt(s)).toMatch(/@neon:~\$$/);
    for (const cmd of ['ls', 'pwd', 'cd uebungskiste', 'cat x', 'ping 10.0.0.1']) expect(last(say(s, cmd)), cmd).toEqual([ui('term.login.needed', { host: 'kiste-pc' })]);
  });

  it('in Mission 7 und 8 samt Tor bleibt sie zu und wird nicht erwähnt; danach ist sie wieder da', () => {
    for (const [direct, play] of [[directM7, playM7], [directM8, playM8]] as const) {
      const states = [direct(), ...play(direct())];
      for (const s of states) {
        if (s.flags.some((f) => f.startsWith('mission.closed:'))) continue;
        for (const cmd of ['ls', 'cd uebungskiste', 'ps']) {
          const text = last(say({ ...s, commands: [...GAME_COMMANDS] }, cmd)).join(' ');
          expect(text).toBe(ui('term.login.noTask'));
        }
        expect(last(say(s, 'witz')).join()).toMatch(/kenne ich nicht/);
      }
    }
    expect(ownView({ ...ownStateOf(afterM4), beat: 'm8-ende', flags: ['mission.closed:m8'] })).not.toBeNull();
    expect(ownView({ ...ownStateOf(afterM4), beat: 'm8-ende', flags: [] })).toBeNull();
  });
});

describe('Knobeln im Terminal', () => {
  it('pwd, cd, ls -a, cat, grep: der ganze Weg durch den Keks-Krimi', () => {
    let s = say(afterM2, 'cd uebungskiste/kueche');
    expect(prompt(s)).toMatch(/@neon:~\/uebungskiste\/kueche\$$/);
    expect(last(say(s, 'pwd'))).toEqual(['/home/neon/uebungskiste/kueche']);
    expect(last(say(s, 'ls'))).toEqual(['fall.txt', 'keks.log']);
    expect(last(say(s, 'cat keks.log')).at(-1)).toMatch(/gekürzt.*grep/);
    expect(last(say(s, 'grep dose keks.log')).at(-2)).toMatch(/16:45 dose {4}leer/);
    expect(last(say(s, 'grep 16:4 keks.log')).join('\n')).toMatch(/brumm .*Hindernis weg/);
    expect(last(say(s, 'cat keks.log | grep brumm')).length).toBeGreaterThan(5);
    expect(last(say(s, 'ls -a'))).toEqual(['fall.txt', 'keks.log', '.nicht-lesen.txt', '.verdacht/']);
    s = say(s, 'cd .verdacht', 'cat brumm.txt');
    expect(last(s)[0]).toMatch(/^Erwischt!/);
    expect(prompt(say(s, 'cd'))).toMatch(/:~\$$/);
  });

  it('caesar, haeufigkeit und pruefsumme lösen Zettel und Rezepte', () => {
    const z = say(afterM4, 'cd uebungskiste/zettel');
    expect(last(say(z, 'caesar 5 zettel-1.txt')).join()).toMatch(/BEINE EINER SPINNE/);
    expect(last(say(z, 'haeufigkeit zettel-3.txt'))[1]).toMatch(/^ {2}R /);
    expect(last(say(z, 'caesar 17 zettel-3.txt')).join()).toMatch(/KIWI MAMPFT KNACKBROT/);
    const w = say(z, 'cd ../waffeln');
    const sum = /([0-9A-F]{4}-[0-9A-F]{4})/.exec(last(say(w, 'cat original-gesucht.txt')).join())![1];
    expect(['1', '2', '3'].map((n) => last(say(w, `pruefsumme rezept-${n}.txt ${sum}`)).at(-1))).toEqual([ui('term.hash.diff'), ui('term.hash.match'), ui('term.hash.diff')]);
  });

  it('nichts zählt: kein Fehlversuch, kein neues Ereignis außer dem Befehl, nichts im Spielstand', () => {
    const cmds = ['cd nirgendwo', 'cat kueche', 'cat keks.lgo', 'grep zebra uebungskiste/liesmich.txt', 'ls -x', 'caesar 99 x', 'caesar 5 uebungskiste/zettel/zettel-1.txt', 'pruefsumme uebungskiste/waffeln/rezept-1.txt 1234-5678', 'cat uebungskiste/liesmich.txt', 'ls -a uebungskiste/kueche'];
    // Mission 5 läuft: Ein Rätsel ist offen, und doch zählt in der Kiste nichts.
    const s0: GameState = { ...afterM4, puzzle: { id: 'feed-protokoll', fails: 0, totalFails: 0, hintLevel: 0, startedAt: 1 } as unknown as GameState['puzzle'] };
    const s = say(s0, ...cmds);
    expect(s.puzzle).toEqual(s0.puzzle);
    expect(s.flags.filter((f) => !s0.flags.includes(f) && !f.startsWith('terminal:'))).toEqual([]);
    expect({ ...s, terminal: null, flags: null }).toEqual({ ...s0, terminal: null, flags: null });
  });

  it('andere Befehle bleiben ohne Auftrag gesperrt und zeigen den Weg zur Kiste, in ihr nicht noch einmal', () => {
    const s: GameState = { ...afterM4, commands: [...GAME_COMMANDS] };
    for (const cmd of ['ps', 'kill 42', 'ipconfig', 'ping 10.0.0.1', 'router', 'scan 10.0.0.1', 'nslookup kiste.example', 'traceroute kiste.example', 'entschluessele a b']) {
      expect(last(say(s, cmd)), cmd).toEqual([ui('term.box.hint', { cmd: 'cd uebungskiste' })]);
      expect(last(say(s, 'cd uebungskiste', cmd)), cmd).toEqual([ui('term.box.inside')]);
    }
  });

  it('Tab ergänzt Pfade in der Kiste', () => {
    const s = say(afterM2, 'cd uebungskiste');
    expect(completeInput('cd ../ueb', ownCtx(s))).toEqual({ value: 'cd ../uebungskiste/' });
    expect(completeInput('grep dose kueche/k', ownCtx(s))).toEqual({ value: 'grep dose kueche/keks.log' });
    expect(completeInput('cd zet', ownCtx(s))).toEqual({});
  });
});
const ownCtx = (s: GameState) => ({ ...ownStateOf(s), commands: s.commands, flags: s.flags, name: s.name });

describe('Labor-Datei aus Mission 5', () => {
  it('steht im Stil root neben der Kiste und lässt sich aus jedem Ordner unter ihrem Namen lesen', () => {
    const s = directM5({ style: 'root' });
    const lab: GameState = { ...s, flags: [...s.flags, 'm5.log.offen'] };
    expect(last(say(lab, 'ls'))).toEqual(['mo-freitag.log', 'uebungskiste/']);
    expect(last(say(lab, 'cd uebungskiste', 'grep getippt mo-freitag.log'))).toEqual(last(say(lab, 'grep getippt mo-freitag.log')));
    // Läuft in Mission 6 ein Auftrag auf einem Gerät, antwortet sie wie vor der Übungskiste.
    const m6: GameState = { ...directM6(), access: [{ id: 'm2-ag-pc', active: true }], flags: [...directM6().flags, 'm5.log.offen'] };
    expect(last(say(m6, 'ls'))).toEqual(['mo-freitag.log']);
  });
});

describe('Spielstand', () => {
  it('Zeilen überstehen das Laden, der Ordner nicht; manipulierte Zeilen entfallen', () => {
    const s = say(afterM4, 'cd uebungskiste', 'cat liesmich.txt', 'caesar 5 zettel/zettel-1.txt', 'caesar alle zettel/zettel-1.txt', 'ls', 'ps');
    saveLocal(s);
    expect(localStorage.getItem('whoami-hacker') ?? JSON.stringify(localStorage)).not.toContain('ownCwd');
    const back = loadLocal()!;
    expect(back.terminal.lines.map(renderTermLine)).toEqual(s.terminal.lines.map(renderTermLine));
    expect(back.ownCwd).toBeUndefined();
    expect(prompt(back)).toMatch(/:~\$$/);
    const bad: Array<[string, Record<string, string>]> = [
      ['own.line', { file: 'uebungskiste/../../etc', n: '0' }], ['own.line', { file: '__proto__', n: '0' }], ['own.line', { file: 'uebungskiste/liesmich.txt', n: '99' }],
      ['caesar.line', { file: 'uebungskiste/nix.txt', n: '0', shift: '5' }], ['decrypt.item', { file: 'uebungskiste/liesmich.txt', n: '0' }], ['box.hint', { cmd: 'freier Text' }],
    ];
    for (const [key, params] of bad) expect(sanitizeTermLine({ kind: 'out', key, params }), key).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'own.line', params: { file: 'mo-freitag.log', n: '3' } })).not.toBeNull();
  });
});
