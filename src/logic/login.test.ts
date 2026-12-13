import { describe, expect, it } from 'vitest';
import type { AccessState, RemoteState, Style } from '../engine/types';
import { decideConnect, maskLogin, MAX_CONNECT_ARG, type ConnectDecision } from './login';
import { currentDevice } from './device';
import { initialTerminal, promptText, renderTermLine, runCommand, type RunContext } from './terminal';

const AG_ACTIVE: AccessState[] = [{ id: 'm2-ag-pc', active: true }];
const AG_ENDED: AccessState[] = [{ id: 'm2-ag-pc', active: false }];
const KISTE: RemoteState = { host: 'kiste-pc', cwd: '/home/kiste', killed: [], granted: [] };
const AG: RemoteState = { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] };

describe('3.1 decideConnect (Tabellentest, design.md D8)', () => {
  const cases: [string, string | undefined, AccessState[], RemoteState | null, ConnectDecision][] = [
    ['ohne Argument, mit Auftrag', undefined, AG_ACTIVE, null, { kind: 'usage', host: 'ag-pc' }],
    ['ohne Argument, ohne Auftrag', '   ', [], null, { kind: 'usage', host: null }],
    ['Gerät mit aktivem Zugang', 'ag-pc', AG_ACTIVE, null, { kind: 'start', host: 'ag-pc', access: 'm2-ag-pc' }],
    ['Großschreibung', 'AG-PC', AG_ACTIVE, null, { kind: 'start', host: 'ag-pc', access: 'm2-ag-pc' }],
    ['Gerät ohne Zugang', 'kiste-pc', AG_ACTIVE, null, { kind: 'noAccess', host: 'kiste-pc' }],
    ['Gerät mit beendetem Zugang', 'ag-pc', AG_ENDED, null, { kind: 'ended', host: 'ag-pc', endedBy: expect.any(String) as unknown as string }],
    ['schon angemeldet', 'ag-pc', AG_ACTIVE, AG, { kind: 'already', host: 'ag-pc' }],
    ['anderes Gerät angemeldet', 'ag-pc', AG_ACTIVE, KISTE, { kind: 'other', host: 'kiste-pc' }],
    ['echte Adresse', '8.8.8.8', AG_ACTIVE, null, { kind: 'outside' }],
    ['echter Name', 'schule.de', AG_ACTIVE, null, { kind: 'outside' }],
    ['Adresse im Übungsnetz', '10.0.0.50', AG_ACTIVE, null, { kind: 'address' }],
    ['Dokumentationsnetz', '192.0.2.53', AG_ACTIVE, null, { kind: 'address' }],
    ['.example ohne Gerät', 'server.example', AG_ACTIVE, null, { kind: 'unknown', suggestion: null }],
    ['Tippfehler nah am Auftragsgerät', 'ag-cp', AG_ACTIVE, null, { kind: 'unknown', suggestion: 'ag-pc' }],
    ['Tippfehler ohne Auftrag: kein Vorschlag', 'ag-cp', [], null, { kind: 'unknown', suggestion: null }],
    ['weit weg: kein Vorschlag', 'drucker', AG_ACTIVE, null, { kind: 'unknown', suggestion: null }],
    ['__proto__', '__proto__', AG_ACTIVE, null, { kind: 'unknown', suggestion: null }],
    ['constructor', 'constructor', AG_ACTIVE, null, { kind: 'unknown', suggestion: null }],
    ['toString', 'toString', AG_ACTIVE, null, { kind: 'unknown', suggestion: null }],
  ];
  it.each(cases)('%s', (_n, arg, access, remote, expected) => {
    expect(decideConnect(arg, { access, remote })).toEqual(expected);
  });

  it(`kürzt auf ${MAX_CONNECT_ARG} Zeichen`, () => {
    expect(decideConnect('ag-pc' + ' '.repeat(80) + 'x', { access: AG_ACTIVE, remote: null })).toEqual({ kind: 'start', host: 'ag-pc', access: 'm2-ag-pc' });
  });
});

describe('3.7 currentDevice mit Zwischenzustand', () => {
  it('own, connecting, remote', () => {
    expect(currentDevice({ remote: null, login: null })).toEqual({ kind: 'own' });
    expect(currentDevice({ remote: null, login: 'kiste-pc' })).toEqual({ kind: 'connecting', host: 'kiste-pc' });
    expect(currentDevice({ remote: KISTE, login: null })).toEqual({ kind: 'remote', host: 'kiste-pc' });
  });
});

describe('3.2–3.6 Terminal: verbinde, trennen, Prompt, Wächter', () => {
  const ALL = ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep', 'verbinde', 'trennen', 'ipconfig', 'ping', 'caesar'];
  const ctx = (over: Partial<RunContext> = {}): RunContext => ({ commands: ALL, flags: [], name: 'Nova', style: 'admin' as Style, remote: null, access: AG_ACTIVE, ...over });
  const run = (raw: string, c: RunContext = ctx()) => runCommand(raw, initialTerminal(), c);
  const lines = (raw: string, c?: RunContext) => run(raw, c).terminal.lines.slice(1).map(renderTermLine);

  it('verbinde ag-pc: wartet auf den Zugang, kein Fehlversuch', () => {
    const r = run('verbinde ag-pc');
    expect(r.login).toBe('ag-pc');
    expect(r.failed).toBeFalsy();
    expect(r.terminal.history).toEqual(['verbinde ag-pc']);
  });

  it('trennen und die Aliasse exit, logout, abmelden melden ab', () => {
    for (const cmd of ['trennen', 'exit', 'logout', 'abmelden']) {
      const r = run(cmd, ctx({ remote: AG }));
      expect(r.logout, cmd).toBe(true);
      expect(r.failed).toBeFalsy();
    }
    const none = run('trennen');
    expect(none.logout).toBeFalsy();
    expect(lines('trennen').join(' ')).toMatch(/deinem Laptop/);
  });

  it('help nennt verbinde und trennen; help verbinde erklärt', () => {
    expect(lines('help').join('\n')).toMatch(/verbinde/);
    expect(lines('help').join('\n')).toMatch(/trennen/);
    expect(lines('help verbinde').join(' ')).toMatch(/Passwort-Manager|Zugang/);
  });

  it('Prompt und whoami: Konto des Geräts auf dem kiste-pc, Hackername auf dem eigenen Laptop', () => {
    expect(promptText('Nova', KISTE)).toMatch(/^kiste@kiste-pc/);
    expect(promptText('Nova', null)).toMatch(/^Nova@neon/);
    const who = lines('whoami', ctx({ remote: KISTE, access: [{ id: 'm3-kiste-netz', active: true }] })).join(' ');
    expect(who).toMatch(/kiste/);
    expect(who).toMatch(/Auf deinem Laptop bist du Nova/);
    expect(lines('whoami').join(' ')).toMatch(/Nova/);
  });

  it.each(['ls', 'cat x.txt', 'ps', 'kill 1', 'ipconfig', 'ping 10.0.0.1', 'caesar 3 x.txt'])('%s ohne Sitzung: Anmelde-Hinweis, kein Fehlversuch', (cmd) => {
    const r = run(cmd);
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/Melde dich mit verbinde ag-pc an/);
    expect(r.failed).toBeFalsy();
  });

  it.each(['ssh ag@ag-pc', 'telnet ag-pc'])('%s: eigener Text mit Verweis auf verbinde, kein „Meintest du“', (cmd) => {
    const r = run(cmd);
    const text = renderTermLine(r.terminal.lines.at(-1)!);
    expect(text).toMatch(/verbinde/);
    expect(text).not.toMatch(/Meintest du/);
    expect(r.failed).toBeFalsy();
  });

  it('verbinde vor der Freischaltung: „brauchst du noch nicht“, nichts passiert', () => {
    const r = run('verbinde ag-pc', ctx({ commands: ['help', 'whoami', 'clear'] }));
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/brauchst du gerade noch nicht/);
    expect(r.login).toBeUndefined();
    expect(r.failed).toBeFalsy();
  });

  it('echte Adresse und Prototyp-Namen: kein Fehlversuch, keine Anmeldung', () => {
    for (const arg of ['8.8.8.8', '__proto__', 'schule.de', '10.0.0.50']) {
      const r = run(`verbinde ${arg}`);
      expect(r.login, arg).toBeUndefined();
      expect(r.failed).toBeFalsy();
    }
  });
});

describe('Review M2: maskLogin', () => {
  it.each([
    ['verbinde ag-pc geheim', 'verbinde ag-pc •••'],
    ['  verbinde ag-pc geheim | grep x', '  verbinde ag-pc •••'],
    ['ssh ag@ag-pc geheim', 'ssh ag@ag-pc •••'],
    ['trennen geheim', 'trennen •••'],
    ['sudo kill 1', 'sudo •••'],
    ['verbinde ag-pc', 'verbinde ag-pc'],
    ['trennen', 'trennen'],
    ['cat notiz.txt', 'cat notiz.txt'],
    ['grep geheim datei.txt', 'grep geheim datei.txt'],
  ])('%s → %s', (input, out) => {
    expect(maskLogin(input)).toBe(out);
  });

  it('decideConnect: mehr als ein Wort → typedArg mit Gerät', () => {
    expect(decideConnect('ag-pc geheim', { access: AG_ACTIVE, remote: null })).toEqual({ kind: 'typedArg', host: 'ag-pc' });
    expect(decideConnect('irgendwas geheim', { access: [], remote: null })).toEqual({ kind: 'typedArg', host: null });
  });
});

describe('Review Kann 12: Kein Zugang verweist auf den Kodex', () => {
  it('verbinde kiste-pc ohne Zugang', () => {
    const r = runCommand('verbinde kiste-pc', initialTerminal(), { commands: ['verbinde'], flags: [], name: 'Nova', remote: null, access: AG_ACTIVE });
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/Eindringen ohne Erlaubnis \(Kodex, Punkt 1\)/);
  });
});
