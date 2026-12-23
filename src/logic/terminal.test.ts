import { describe, expect, it } from 'vitest';
import type { RemoteState, Style } from '../engine/types';
import { AGPC_PATHS } from '../content/de/agpc';
import { completeInput, GAME_COMMANDS, initialTerminal, promptText, renderTermLine, runCommand, sanitizeTermLine, type RunContext } from './terminal';

const ALL = ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'];
const HOME: RemoteState = { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] };

function ctx(over: Partial<RunContext> = {}): RunContext {
  return { commands: ALL, flags: [], name: 'Nova', style: 'admin' as Style, remote: HOME, ...over };
}
const run = (raw: string, c: RunContext = ctx()) => runCommand(raw, { lines: [], history: [] }, c);
const out = (raw: string, c?: RunContext) => run(raw, c).terminal.lines.slice(1).map(renderTermLine);

describe('3.4 Befehlstabelle ohne Verhaltensänderung', () => {
  it('help, whoami, clear wie bisher (ohne Verbindung)', () => {
    const c = { commands: ['help', 'whoami', 'clear'], flags: [], name: 'Nova' };
    const r = runCommand('whoami', initialTerminal(), c);
    expect(r.event).toBe('terminal:whoami');
    expect(r.terminal.lines.map(renderTermLine).slice(1)).toEqual(['Nova@neon:~$ whoami', 'Nova', 'Willkommen bei NEON.']);
    // Begrüßung, Echo, drei Befehle, `lexikon` (add-lexikon-verweise D7: verfügbar mit `help`) und die Fußzeile
    // (add-themen-einfuehrungen D8, bewusst eine Zeile mehr).
    expect(runCommand('help', initialTerminal(), c).terminal.lines).toHaveLength(7);
  });
});

describe('3.5 pwd, ls, ls -a, cd, cat', () => {
  it('pwd zeigt den Pfad, cd .. führt eine Ebene hoch', () => {
    expect(out('pwd')).toEqual(['/home/ag']);
    const r = run('cd ..', ctx({ remote: { ...HOME, cwd: '/home/ag/Dokumente' } }));
    expect(r.remote?.cwd).toBe('/home/ag');
    expect(r.events).toEqual(['terminal:cd']);
  });

  it('cd ohne Argument führt nach Hause, tolerante Schreibweise', () => {
    expect(run('cd', ctx({ remote: { ...HOME, cwd: '/home' } })).remote?.cwd).toBe('/home/ag');
    expect(run('cd DOKUMENTE/').remote?.cwd).toBe('/home/ag/Dokumente');
    expect(run('CD dokumente').remote?.cwd).toBe('/home/ag/Dokumente');
  });

  it('ls zeigt nur sichtbare Einträge, ls -a auch versteckte und meldet terminal:ls-a', () => {
    expect(out('ls')).toEqual(['Dokumente/', 'Downloads/']);
    const r = run('ls -a');
    expect(r.terminal.lines.slice(1).map(renderTermLine)).toEqual(['Dokumente/', 'Downloads/', '.skingen/', '.einstellungen/']);
    expect(r.events).toEqual(['terminal:ls', 'terminal:ls-a']);
    expect(out('ls Dokumente')).toEqual(['AG-Orga/', 'Artikel/', 'Fotos/']);
  });

  it('ls -a ohne versteckten Eintrag: kein Lob-Ereignis, eine Zeile dazu (Spieletest F7)', () => {
    for (const cmd of ['ls -a Downloads', 'ls -a Dokumente', 'ls -a gibtsnicht']) expect(run(cmd).events, cmd).not.toContain('terminal:ls-a');
    expect(out('ls -a Downloads').at(-1)).toBe('(nichts Verstecktes in diesem Ordner)');
    expect(out('ls Downloads').join()).not.toContain('Verstecktes');
    // Mit Pipe zählt nur, was der Filter übrig lässt.
    expect(run('ls -a | grep down', ctx({ commands: ['ls', 'grep'] })).events).not.toContain('terminal:ls-a');
    expect(run('ls -a | grep skin', ctx({ commands: ['ls', 'grep'] })).events).toContain('terminal:ls-a');
  });

  it('cat liest eine Datei und meldet file.read mit absolutem Pfad', () => {
    const r = run('cat Dokumente/AG-Orga/Probleme.txt');
    expect(r.events).toEqual(['terminal:cat', `file.read:${AGPC_PATHS.probleme}`]);
    expect(r.terminal.lines.slice(1).map(renderTermLine)[3]).toContain('SkinGen PRO');
    expect(r.failed).toBe(false);
  });

  it('Ordner statt Datei, unbekannte Option, unbekannter Pfad (Fehlversuch mit Vorschlag)', () => {
    expect(out('cat Dokumente')[0]).toMatch(/Dokumente ist ein Ordner.*ls Dokumente/);
    const opt = run('ls -x');
    expect(renderTermLine(opt.terminal.lines.at(-1)!)).toMatch(/-x.*help ls/);
    expect(opt.failed).toBe(false);
    const unknown = run('cd dokumnete');
    expect(renderTermLine(unknown.terminal.lines.at(-1)!)).toMatch(/gibt es hier nicht.*Meintest du „Dokumente“/);
    expect(unknown.failed).toBe(true);
    expect(unknown.events).toEqual(['terminal:cd', 'path.unknown']);
    expect(unknown.remote).toBeUndefined();
  });

  it('gesperrter Ordner zählt nicht als Fehlversuch und verändert nichts', () => {
    for (const raw of ['ls /home/lena/privat', 'cd /home/lena/privat', 'cat /home/lena/privat/skingen-kopie/logins.txt']) {
      const r = run(raw);
      expect(r.failed, raw).toBe(false);
      expect(r.remote, raw).toBeUndefined();
      expect(r.events, raw).toContain('fs.denied:/home/lena/privat');
      expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/privat.*nur mit Zustimmung/);
    }
    expect(out('ls /home/lena')).toEqual(['privat/ 🔒']);
  });

  it('nach Lenas Zustimmung ist nur die Kopie lesbar', () => {
    const c = ctx({ remote: { ...HOME, granted: [AGPC_PATHS.kopie] } });
    const r = run(`cat ${AGPC_PATHS.logins}`, c);
    expect(r.events).toContain(`file.read:${AGPC_PATHS.logins}`);
    expect(r.terminal.lines.slice(1).map(renderTermLine).join('\n')).toMatch(/●●●/);
    expect(out('ls /home/lena/privat', c)).toEqual(['skingen-kopie/']);
  });
});

describe('3.6 ps und kill', () => {
  it('ps zeigt Kopfzeile und je Stil 6/10/12 Prozesse mit PID, Name, CPU und Pfad', () => {
    for (const [style, n] of [['user', 6], ['admin', 10], ['root', 12]] as const) {
      const lines = out('ps', ctx({ style }));
      expect(lines).toHaveLength(n + 1);
      expect(lines[0]).toMatch(/PID.*NAME.*CPU.*PFAD/);
    }
    expect(out('ps').find((l) => l.includes('3170'))).toMatch(/3170\s+systemhelper\s+83 %\s+\/home\/ag\/\.skingen/);
  });

  it('kill auf das Ziel stoppt es (Hack-Moment), ein zweites Mal ändert nichts', () => {
    const r = run('kill 3170');
    expect(r.events).toEqual(['terminal:kill', 'process.killed:skingen']);
    expect(r.remote?.killed).toEqual(['skingen']);
    expect(r.terminal.lines.map((l) => l.key)).toContain('hack');
    expect(r.failed).toBe(false);
    const again = run('kill 3170', ctx({ remote: { ...HOME, killed: ['skingen'] } }));
    expect(again.events).toEqual(['terminal:kill']);
    expect(out('ps', ctx({ remote: { ...HOME, killed: ['skingen'] } })).join('\n')).not.toContain('3170');
  });

  it('desktop und der echte systemhelper bleiben, mit Erklärung und Fehlversuch für das Hilfe-Angebot', () => {
    const d = run('kill 117');
    expect(d.events).toEqual(['terminal:kill', 'process.kept:desktop']);
    expect(d.failed).toBe(true);
    expect(d.remote).toBeUndefined();
    expect(renderTermLine(d.terminal.lines.at(-1)!)).toMatch(/Benutzeroberfläche der AG\. Prüf erst, dann handle\./);
    expect(renderTermLine(run('kill 402').terminal.lines.at(-1)!)).toMatch(/gehört zum Rechner/);
  });

  it('kill 9999 nennt ps; kill vor der Freischaltung hält nichts an und zählt nicht', () => {
    const u = run('kill 9999');
    expect(renderTermLine(u.terminal.lines.at(-1)!)).toMatch(/9999.*ps/);
    const early = run('kill 3170', ctx({ commands: ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat'] }));
    expect(renderTermLine(early.terminal.lines.at(-1)!)).toMatch(/brauchst du gerade noch nicht/);
    expect(early.failed).toBe(false);
    expect(early.events).toEqual([]);
    expect(early.remote).toBeUndefined();
  });
});

describe('3.7 gesperrte und noch nicht freigeschaltete Befehle', () => {
  it('rm -r .skingen: Erklärung ohne „Meintest du“, kein Fehlversuch, nichts gelöscht', () => {
    const r = run('rm -r .skingen');
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toBe('Löschen steht nicht im Auftrag. Erst fragen, dann handeln.');
    expect(r.events).toEqual(['cmd.blocked:rm']);
    expect(r.failed).toBe(false);
    expect(out('ls -a').join(' ')).toContain('.skingen');
  });

  it('ls vor dem Auftrag und ps | grep helper vor Beat 6: freundlich, kein Fehlversuch', () => {
    const early = run('ls', { commands: ['help', 'whoami', 'clear'], flags: [], name: 'Nova' });
    expect(renderTermLine(early.terminal.lines.at(-1)!)).toMatch(/brauchst du gerade noch nicht/);
    expect(early.failed).toBe(false);
    const pipe = run('ps | grep helper', ctx({ commands: ALL.filter((c) => c !== 'grep') }));
    expect(renderTermLine(pipe.terminal.lines.at(-1)!)).toMatch(/brauchst du gerade noch nicht/);
    expect(pipe.failed).toBe(false);
  });
});

describe('3.8 help <befehl>', () => {
  it('help ls erklärt in einem Satz und nennt ls -a', () => {
    const lines = out('help ls');
    expect(lines).toHaveLength(3);
    expect(lines.join(' ')).toMatch(/ls -a/);
    expect(lines[2]).toBe('Mehr im Lexikon: lexikon ls');
    // Review S3: kindgerecht, ohne Kürzel wie „(.name)“.
    expect(lines[1]).toBe('Beispiele: ls Dokumente · ls -a („all“) zeigt auch versteckte Punkt-Dateien.');
    expect(out('help nichts')[0]).toMatch(/keine Hilfe/);
  });
});

describe('3.9 grep und Pipe', () => {
  it('ps | grep helper: Kopfzeile und beide systemhelper (admin)', () => {
    const lines = out('ps | grep helper');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toMatch(/PID/);
    expect(lines.slice(1).every((l) => l.includes('systemhelper'))).toBe(true);
    expect(out('ps | grep HELPER')).toHaveLength(3);
  });

  it('ps | cat wird abgelehnt', () => {
    expect(out('ps | cat')[0]).toMatch(/Hinter \| funktioniert hier nur grep/);
  });

  it('grep skingen .einstellungen/autostart.txt findet Zeile 23 und meldet grep.match', () => {
    const r = run('grep skingen .einstellungen/autostart.txt');
    expect(r.events).toEqual(['terminal:grep', `grep.match:${AGPC_PATHS.autostart}:23`]);
    const lines = r.terminal.lines.slice(1).map(renderTermLine);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^23: .*skingen/);
    expect(out('cat .einstellungen/autostart.txt | grep SKINGEN')).toHaveLength(1);
    expect(out('grep zzz .einstellungen/autostart.txt')[0]).toMatch(/Keine Zeile/);
  });
});

describe('3.10 lange Ausgaben und gespeicherte Zeilen', () => {
  it('kürzt über 20 Zeilen mit Hinweis auf grep', () => {
    const lines = out('cat .einstellungen/autostart.txt');
    expect(lines).toHaveLength(21);
    expect(lines[20]).toMatch(/25 Zeilen.*grep/);
  });

  it('TermLines enthalten keine Dateitexte, nur Verweise', () => {
    const r = run('cat .skingen/log.txt');
    const json = JSON.stringify(r.terminal);
    expect(json).not.toMatch(/Logins gemerkt|fehlgeschlagen/);
    expect(r.terminal.lines.slice(1).every((l) => l.key === 'file.line')).toBe(true);
  });
});

describe('3.11 Prompt', () => {
  it('Konto des Geräts, Host und Pfad; ohne Sitzung Name und neon', () => {
    expect(promptText('Nova', HOME)).toBe('ag@ag-pc:~$');
    expect(promptText('Nova', { ...HOME, cwd: '/home/ag/Dokumente' })).toBe('ag@ag-pc:~/Dokumente$');
    expect(promptText('Nova', { ...HOME, cwd: '/home/lena' })).toBe('ag@ag-pc:/home/lena$');
    expect(promptText('Nova', null)).toBe('Nova@neon:~$');
    expect(promptText(null, null)).toBe('gast@neon:~$');
    expect(renderTermLine(run('pwd').terminal.lines[0])).toBe('ag@ag-pc:~$ pwd');
  });

  it('Vervollständigung: Befehl, Pfad eindeutig, Pfad mehrdeutig', () => {
    expect(completeInput('wh', ctx())).toEqual({ value: 'whoami' });
    expect(completeInput('cd Dok', ctx())).toEqual({ value: 'cd Dokumente/' });
    expect(completeInput('cat .', ctx())).toEqual({ options: ['.skingen', '.einstellungen'] });
    expect(completeInput('cd zz', ctx())).toEqual({});
  });
});

describe('Review: geerbte Schlüssel und manipulierte Zeilen bringen nichts zum Absturz', () => {
  it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty'])('Eingabe „%s“ ist ein unbekannter Befehl', (word) => {
    const r = run(word);
    // Kein Fehlversuch: Das Wort ähnelt keinem Befehl (Gremium 23.12.2026, Spielspaß 2).
    expect(r.failed).toBe(false);
    const lines = r.terminal.lines.map(renderTermLine);
    expect(lines.at(-1)).toMatch(/kenne ich nicht|Meintest du/);
    expect(() => run(`help ${word}`).terminal.lines.map(renderTermLine)).not.toThrow();
    expect(() => run(`ps | grep ${word}`).terminal.lines.map(renderTermLine)).not.toThrow();
  });

  it('renderTermLine fällt bei fremden Schlüsseln und Parametern sicher zurück', () => {
    const cases = [
      { kind: 'out', key: 'file.line', params: { host: '__proto__', file: '/x', n: '0' } },
      { kind: 'out', key: 'file.line', params: { host: 'ag-pc', file: '/__proto__/constructor', n: 'length' } },
      { kind: 'out', key: 'help.detail', params: { cmd: 'xyz' } },
      { kind: 'out', key: 'help.example', params: { cmd: '__proto__' } },
      { kind: 'out', key: 'help.row', params: { cmd: 'constructor' } },
      { kind: 'err', key: 'blocked', params: { cmd: 'constructor' } },
      { kind: 'err', key: 'kill.kept', params: { pid: '1', name: 'x', reason: 'gibt.es.nicht' } },
      { kind: 'err', key: 'kill.kept', params: { pid: '1', name: 'x', reason: '__proto__' } },
      { kind: 'out', key: 'ps.row', params: { host: '__proto__', pid: '1' } },
    ] as const;
    for (const l of cases) {
      const text = renderTermLine(l as never);
      expect(typeof text, l.key).toBe('string');
    }
  });

  it('Pipe reicht einen Fehler des linken Befehls unverändert durch, inklusive Fehlversuch', () => {
    const plain = run('cat gibtsnicht.txt');
    const piped = run('cat gibtsnicht.txt | grep x');
    expect(piped.failed).toBe(true);
    expect(piped.failed).toBe(plain.failed);
    expect(piped.terminal.lines.slice(1).map(renderTermLine)).toEqual(plain.terminal.lines.slice(1).map(renderTermLine));
    expect(piped.events).toContain('path.unknown');
  });
});

describe('add-lexikon-verweise 6.1/6.2: lexikon und man', () => {
  const lex = (over: Partial<RunContext> = {}) => ctx({ handbook: ['kodex', 'ip-router', 'prozesse'], ...over });

  it('„lexikon ping“ öffnet den Begriff, ohne Story-Ereignis und ohne Fehlversuch', () => {
    const r = run('lexikon ping', lex());
    expect(r.terminal.lines.slice(1).map(renderTermLine)).toEqual(['Lexikon geöffnet: Ping. Esc bringt dich zurück ins Terminal.']);
    expect(r.terminal.lines[1].params).toEqual({ target: 'ip-dns#ping' });
    expect(r.events).toEqual([]);
    expect(r.event).toBeNull();
    expect(r.failed).toBe(false);
  });

  it('„man kill“ öffnet „Prozesse ansehen und beenden“', () => {
    expect(out('man kill', lex())).toEqual(['Lexikon geöffnet: Prozesse ansehen und beenden. Esc bringt dich zurück ins Terminal.']);
  });

  it('unbekannter Begriff und gesperrtes Ziel öffnen die Übersicht mit Suchwort', () => {
    expect(out('lexikon quantencomputer', lex())).toEqual(['Lexikon geöffnet, Suche: quantencomputer. Esc bringt dich zurück ins Terminal.']);
    expect(out('lexikon scan', lex())).toEqual(['Lexikon geöffnet, Suche: scan. Esc bringt dich zurück ins Terminal.']);
    expect(out('lexikon', lex())).toEqual(['Lexikon geöffnet. Esc bringt dich zurück ins Terminal.']);
  });

  it('ohne help kein lexikon (abgeleitet, nicht gespeichert)', () => {
    const r = run('lexikon ping', lex({ commands: ['whoami'] }));
    expect(r.terminal.lines.at(-1)?.key).toBe('unknown');
  });

  it('help listet lexikon, Tab ergänzt es, Tippfehler werden vorgeschlagen', () => {
    expect(out('help', lex())).toContainEqual(expect.stringMatching(/^ {2}lexikon +schlägt einen Begriff/));
    expect(completeInput('lex', lex())).toEqual({ value: 'lexikon' });
    expect(out('lexicon', lex())[0]).toMatch(/lexikon/);
    expect(out('help man', lex())[0]).toMatch(/^lexikon öffnet/);
  });

  it('help <befehl> nennt den Lexikon-Weg, wenn es ein Ziel gibt; Pipe meldet kein lexikon-Ereignis', () => {
    expect(out('help ping', lex({ commands: ['help', 'ping'] })).at(-1)).toBe('Mehr im Lexikon: lexikon ping');
    expect(run('lexikon ping | grep Ping', lex()).events).not.toContain('terminal:lexikon');
  });

  it('geladene Zeilen werden geprüft: unbekanntes Ziel, zu langes Suchwort, fremder Befehl fallen weg', () => {
    expect(sanitizeTermLine({ kind: 'out', key: 'lexikon.open', params: { target: 'ip-dns#ping' } })).not.toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'lexikon.open', params: { target: '__proto__' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'lexikon.search', params: { query: 'x'.repeat(41) } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'help.lexikon', params: { cmd: 'rm' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'help.row', params: { cmd: 'lexikon' } })).not.toBeNull();
  });
});

describe('add-themen-einfuehrungen 1.8: Begrüßung und Fußzeile von help (D8)', () => {
  const OPTION = /(^|\s)-[a-z]/i;
  const M1 = { commands: ['help', 'whoami', 'clear'], flags: [], name: 'Nova' };

  it('die Begrüßung nennt help und help <befehl>, aber keine Option', () => {
    const welcome = renderTermLine(initialTerminal().lines[0]);
    expect(welcome).toMatch(/help zeigt deine Befehle, help <befehl> erklärt einen/);
    expect(welcome).not.toMatch(OPTION);
  });

  it('nach help folgt genau eine Fußzeile mit help <befehl> und Tab, ohne Option', () => {
    const lines = runCommand('help', initialTerminal(), M1).terminal.lines;
    expect(lines.filter((l) => l.key === 'help.footer')).toHaveLength(1);
    expect(lines.at(-1)?.key).toBe('help.footer');
    const footer = renderTermLine(lines.at(-1)!);
    expect(footer).toBe('Mehr zu einem Befehl: help <befehl> · Tab ergänzt Namen');
    expect(footer).not.toMatch(OPTION);
  });

  it('nach help ls und help whoami keine Fußzeile; help ls erklärt ls wie bisher', () => {
    for (const raw of ['help ls', 'help whoami', 'help nichts']) expect(run(raw).terminal.lines.some((l) => l.key === 'help.footer'), raw).toBe(false);
    expect(out('help ls').join(' ')).toMatch(/ls -a/);
  });

  it('help zeigt auch eine lange Liste vollständig, ohne Kürzung; die Fußzeile steht genau einmal am Ende', () => {
    // Bewusst umgestellt: Früher wurde die Liste ab 20 Zeilen gekürzt, in Mission 4 fehlten dadurch Befehle.
    const many = ['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep', 'ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute', 'caesar', 'haeufigkeit', 'pruefsumme', 'entschluessele'];
    const lines = run('help', ctx({ commands: many })).terminal.lines.slice(1);
    expect(lines.filter((l) => l.key === 'help.footer')).toHaveLength(1);
    expect(lines.at(-1)?.key).toBe('help.footer');
    expect(lines.some((l) => l.key === 'truncated')).toBe(false);
    // 22 Befehle plus lexikon, das help immer mit anzeigt.
    expect(lines.filter((l) => l.key === 'help.row')).toHaveLength(many.length + 1);
    const text = lines.map(renderTermLine).join('\n');
    for (const cmd of [...many, 'lexikon']) expect(text, cmd).toMatch(new RegExp(`^  ${cmd}\\b`, 'm'));
  });

  it('eine gespeicherte Fußzeile übersteht das Laden, fremde Parameter entfallen', () => {
    expect(sanitizeTermLine({ kind: 'out', key: 'help.footer', params: { cmd: 'ls' } })).toEqual({ kind: 'out', key: 'help.footer' });
  });
});

describe('Wofür Befehle stehen (Merkhilfe)', () => {
  // Befehle, deren Name nicht für sich spricht, mit der Langform, die `help <befehl>` nennen muss.
  const LANGFORM: Record<string, string> = {
    whoami: 'Wer bin ich?',
    clear: 'leeren',
    pwd: 'print working directory',
    ls: 'list',
    cd: 'change directory',
    cat: 'concatenate',
    ps: 'process status',
    kill: 'beenden',
    grep: 'global regular expression print',
    ipconfig: 'IP configuration',
    ping: 'Echolot',
    router: 'route',
    scan: 'absuchen',
    nslookup: 'name server lookup',
    traceroute: 'verfolgen',
    caesar: 'Julius Caesar',
  };
  // Deutsche Befehle erklären sich selbst.
  const SPRECHEND = ['help', 'verbinde', 'trennen', 'haeufigkeit', 'pruefsumme', 'entschluessele'];

  it('jeder Befehl ist erklärt oder spricht für sich', () => {
    expect([...Object.keys(LANGFORM), ...SPRECHEND].sort()).toEqual([...GAME_COMMANDS].sort());
  });

  it.each(Object.entries(LANGFORM))('help %s nennt „%s“', (cmd, langform) => {
    expect(renderTermLine({ kind: 'out', key: 'help.detail', params: { cmd } })).toContain(langform);
  });

  it('jede Zeile der Befehlsliste passt bei 1280 × 800 in eine Zeile', () => {
    for (const cmd of GAME_COMMANDS) expect(renderTermLine({ kind: 'out', key: 'help.row', params: { cmd } }).length, cmd).toBeLessThanOrEqual(86);
  });
});
