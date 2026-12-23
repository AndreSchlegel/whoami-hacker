import { describe, expect, it } from 'vitest';
import { caesarShift, fileChecksum, frequencies, isPhishingDone, judgeSigns, practiceChecksum, spotParts, visibleInbox } from './crypto';
import { completeInput, renderTermLine, runCommand, sanitizeTermLine, initialTerminal, type RunContext } from './terminal';
import { caesarFileLine, maskSecret } from './cryptoCommands';
import { listDir, readFile, resolvePath } from './fs';
import { KISTE_ROOT } from '../content/de/kiste';
import { BACKUP_CONTENTS, BACKUP_KEY, CLUE_CHECKSUM, CLUE_KEY, NOTE_CHECKSUM, UEBERGABE_PATHS } from '../content/de/uebergabe';
import { CRYPTO_LINE_KEYS, type CryptoState, type RemoteState, type Style } from '../engine/types';

const BASE_CMDS = ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'];
const remote: RemoteState = { host: 'kiste-pc', cwd: '/home/kiste', killed: [], granted: [] };
const EMPTY: CryptoState = { verified: [], decrypted: [], marked: [] };
const DEMO = 'Die Kiste ist super';

/** Kontext je Beat: Flags und Befehle wie in der Story (ohne Spielzustand). */
function ctx(stage: 'auftrag' | 'pruefsumme' | 'schluessel' | 'bericht' | 'gesendet', extra: Partial<RunContext> = {}): RunContext {
  const flags = ['m4.uebergabe'];
  const commands = [...BASE_CMDS, 'caesar', 'haeufigkeit'];
  if (stage !== 'auftrag') flags.push('m4.hash.open'), commands.push('pruefsumme');
  if (stage === 'schluessel' || stage === 'bericht' || stage === 'gesendet') flags.push('m4.key.open'), commands.push('entschluessele');
  if (stage === 'bericht' || stage === 'gesendet') flags.push('m4.challenge');
  if (stage === 'gesendet') flags.push('report.sent:botschaften');
  return { commands, flags, name: 'Nova', style: 'admin', remote, net: null, crypto: EMPTY, clues: [], ...extra };
}
const run = (raw: string, c: RunContext) => runCommand(raw, initialTerminal(), c);
const outText = (r: ReturnType<typeof run>) => r.terminal.lines.slice(2).map(renderTermLine);

describe('3.1 crypto.ts', () => {
  it('caesarShift: Hin- und Rückweg für jede Verschiebung 0–25, Umlaute, Ziffern und Satzzeichen bleiben', () => {
    const text = 'Hallo, Welt! ÄÖÜ ß 42 – Zz';
    for (let n = 0; n <= 25; n++) expect(caesarShift(caesarShift(text, n), -n)).toBe(text);
    expect(caesarShift('ABC xyz', 3)).toBe('DEF abc');
    expect(caesarShift('ÄÖÜ ß 42!', 5)).toBe('ÄÖÜ ß 42!');
    expect(caesarShift('A', 26)).toBe('A');
  });

  it('frequencies: häufigste zuerst, bei Gleichstand alphabetisch, ohne Beachtung der Schreibweise', () => {
    expect(frequencies('bbaA c')).toEqual([
      { letter: 'A', count: 2 },
      { letter: 'B', count: 2 },
      { letter: 'C', count: 1 },
    ]);
    expect(frequencies('123 äöü')).toEqual([]);
  });

  it('practiceChecksum: Format XXXX-XXXX, gleiche Eingabe gleicher Wert', () => {
    expect(practiceChecksum(DEMO)).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(practiceChecksum(DEMO)).toBe(practiceChecksum(DEMO));
    expect(practiceChecksum('')).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
  });

  it('Vorführung: Jede Änderung eines Buchstabens ändert mindestens 4 von 8 Stellen', () => {
    const base = practiceChecksum(DEMO).replace('-', '');
    for (let pos = 0; pos < DEMO.length; pos++) {
      if (DEMO[pos] === ' ') continue;
      for (let k = 1; k < 26; k++) {
        const changed = DEMO.slice(0, pos) + caesarShift(DEMO[pos], k) + DEMO.slice(pos + 1);
        const h = practiceChecksum(changed).replace('-', '');
        const diff = [...h].filter((c, i) => c !== base[i]).length;
        expect(diff, `${changed}`).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('fileChecksum: feste Übungs-Prüfsumme der .kiste-Dateien, sonst aus dem Text', () => {
    const backup = resolvePath(KISTE_ROOT, '/home/kiste', '/home/kiste', 'Uebergabe/webseite-backup.kiste', [], ['m4.uebergabe']);
    expect(backup.ok && fileChecksum(backup.node)).toBe(NOTE_CHECKSUM);
    const notiz = resolvePath(KISTE_ROOT, '/home/kiste', '/home/kiste', 'Uebergabe/notiz-technik-ag.txt', [], ['m4.uebergabe']);
    expect(notiz.ok && fileChecksum(notiz.node)).toBe(practiceChecksum(notiz.ok ? notiz.node.lines!.map((l) => l.text).join('\n') : ''));
  });

  it('keine Zeit-, Zufalls- oder Netzwerk-API im Quelltext', async () => {
    const src = (await import('./crypto.ts?raw')).default + (await import('./cryptoCommands.ts?raw')).default;
    expect(src).not.toMatch(/Date\.now|Math\.random|performance\.now|fetch\(|crypto\.subtle|XMLHttpRequest/);
  });
});

describe('3.2 Sichtbarkeit per Flag im Dateisystem', () => {
  const home = '/home/kiste';
  it('vor m4.uebergabe gibt es Uebergabe und Downloads nicht', () => {
    expect(listDir(KISTE_ROOT, home, [], false).map((e) => e.name)).not.toContain('Uebergabe');
    const r = resolvePath(KISTE_ROOT, home, home, 'Uebergabe', [], []);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toBe('unknown');
    expect(!r.ok && r.reason === 'unknown' && r.suggestion).toBeFalsy();
    expect(readFile(KISTE_ROOT, UEBERGABE_PATHS.notiz, [], [])).toBeNull();
    expect(listDir(KISTE_ROOT, UEBERGABE_PATHS.dir, [], false, [])).toEqual([]);
  });

  it('nach m4.uebergabe sichtbar, Kiwis Gruß erst mit m4.challenge', () => {
    const f = ['m4.uebergabe'];
    expect(listDir(KISTE_ROOT, home, [], false, f).map((e) => e.name)).toEqual(expect.arrayContaining(['Uebergabe', 'Downloads']));
    expect(listDir(KISTE_ROOT, UEBERGABE_PATHS.dir, [], false, f).map((e) => e.name)).not.toContain('gruss-von-kiwi.txt');
    expect(listDir(KISTE_ROOT, UEBERGABE_PATHS.dir, [], false, [...f, 'm4.challenge']).map((e) => e.name)).toContain('gruss-von-kiwi.txt');
  });

  it('cd Uebergabe vorher: unbekannter Pfad (Fehlversuch); Vervollständigung verrät nichts', () => {
    const before = run('cd Uebergabe', { ...ctx('auftrag'), flags: [] });
    expect(before.failed).toBe(true);
    expect(before.events).toContain('path.unknown');
    expect(completeInput('cd Ue', { ...ctx('auftrag'), flags: [] })).toEqual({});
    expect(completeInput('cd Ue', ctx('auftrag'))).toEqual({ value: 'cd Uebergabe/' });
    expect(completeInput('cat Uebergabe/gr', ctx('schluessel'))).toEqual({});
  });
});

describe('3.3 caesar', () => {
  it('caesar 7 liest die Notiz: caesar.read, Prüfsumme und Tresor sammelbar', () => {
    const r = run('caesar 7 Uebergabe/notiz-technik-ag.txt', ctx('auftrag'));
    expect(r.events).toEqual(['terminal:caesar', 'caesar.read:notiz']);
    expect(outText(r).join('\n')).toContain(`PRUEFSUMME ${NOTE_CHECKSUM}`);
    const lines = r.terminal.lines.filter((l) => l.key === 'caesar.line');
    const marks = lines.flatMap((l) => caesarFileLine(l.params!)?.marks ?? []).map((m) => m.clue);
    expect(marks).toEqual([CLUE_CHECKSUM, 'tresor']);
  });

  it('caesar 3: Versuch ohne Fehlversuch, ohne sammelbare Stellen', () => {
    const r = run('caesar 3 Uebergabe/notiz-technik-ag.txt', ctx('auftrag'));
    expect(r.events).toEqual(['terminal:caesar', 'caesar.try:notiz']);
    expect(r.failed).toBe(false);
    expect(r.terminal.lines.filter((l) => l.key === 'caesar.line').flatMap((l) => caesarFileLine(l.params!)?.marks ?? [])).toEqual([]);
  });

  it.each(['26', '07', '-1', '3.5', 'x'])('caesar %s: ungültige Verschiebung', (n) => {
    const r = run(`caesar ${n} Uebergabe/notiz-technik-ag.txt`, ctx('auftrag'));
    expect(r.events).toEqual(['terminal:caesar', 'crypto.invalid']);
    expect(r.failed).toBe(false);
  });

  it('caesar alle: höchstens 13 Ausgabezeilen plus Kopf, zwei Verschiebungen je Zeile', () => {
    const r = run('caesar alle Uebergabe/notiz-technik-ag.txt', ctx('auftrag'));
    const out = r.terminal.lines.slice(2);
    expect(out.filter((l) => l.key === 'caesar.all')).toHaveLength(13);
    expect(out.length).toBeLessThanOrEqual(14);
    expect(outText(r).join('\n')).toContain(' 7: HALLO NACHFOLGER:INNEN!');
    expect(r.events).toEqual(['terminal:caesar', 'caesar.try:notiz']);
  });

  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'prototype'])('caesar 7 %s: unbekannter Pfad', (name) => {
    const r = run(`caesar 7 ${name}`, ctx('auftrag'));
    expect(r.events).toEqual(['terminal:caesar', 'path.unknown']);
  });

  it('caesar 11 gruss-von-kiwi.txt: vor dem Bericht-Beat unbekannt, währenddessen gelesen, danach ohne Reaktion', () => {
    expect(run('caesar 11 Uebergabe/gruss-von-kiwi.txt', ctx('schluessel')).events).toContain('path.unknown');
    expect(run('caesar 11 Uebergabe/gruss-von-kiwi.txt', ctx('bericht')).events).toEqual(['terminal:caesar', 'caesar.read:gruss']);
    const after = run('caesar 11 Uebergabe/gruss-von-kiwi.txt', ctx('gesendet'));
    expect(after.events).toEqual(['terminal:caesar']);
    expect(outText(after).join(' ')).toContain('WER DAS LIEST');
  });

  it('ohne Datei oder Zahl: Erklärung', () => {
    expect(outText(run('caesar', ctx('auftrag')))[0]).toMatch(/So geht es: caesar/);
    expect(outText(run('caesar 7', ctx('auftrag')))[0]).toMatch(/So geht es: caesar/);
  });

  it('Ordner und Datei ohne Buchstaben', () => {
    expect(outText(run('caesar 3 Uebergabe', ctx('auftrag')))[0]).toMatch(/Ordner/);
  });
});

describe('3.4 haeufigkeit und pruefsumme', () => {
  it('haeufigkeit: Kopf und sechs Zeilen mit Balken, L vorne', () => {
    const r = run('haeufigkeit Uebergabe/notiz-technik-ag.txt', ctx('auftrag'));
    const out = outText(r);
    expect(out.length).toBeLessThanOrEqual(8);
    expect(out).toHaveLength(7);
    expect(out[1]).toMatch(/^\s+L\s+25\s+#{25}$/);
    expect(r.events).toEqual(['terminal:haeufigkeit', 'freq.shown:notiz']);
  });

  it('pruefsumme ohne Wert zeigt nur den Wert (auch vor Beat 3, wenn der Befehl bekannt ist)', () => {
    const r = run('pruefsumme Uebergabe/webseite-backup.kiste', ctx('pruefsumme'));
    expect(outText(r)).toEqual([`Prüfsumme (vereinfacht) von webseite-backup.kiste: ${NOTE_CHECKSUM}`]);
    expect(r.events).toEqual(['terminal:pruefsumme', 'hash.shown:backup']);
  });

  it('echtes Backup stimmt, gefälschte Datei und altes Backup weichen ab', () => {
    const real = run(`pruefsumme Uebergabe/webseite-backup.kiste ${NOTE_CHECKSUM.toLowerCase()}`, ctx('pruefsumme'));
    expect(real.events).toEqual(['terminal:pruefsumme', 'hash.match:backup']);
    expect(real.crypto?.verified).toEqual(['backup']);
    expect(outText(real)[1]).toBe('Stimmt überein.');
    const fake = run(`pruefsumme ~/Downloads/webseite-backup-neu.kiste ${NOTE_CHECKSUM}`, ctx('pruefsumme'));
    expect(fake.events).toEqual(['terminal:pruefsumme', 'hash.diff:backup-neu']);
    expect(fake.crypto).toBeUndefined();
    const alt = run(`pruefsumme Uebergabe/webseite-backup-alt.kiste ${NOTE_CHECKSUM}`, ctx('pruefsumme'));
    expect(alt.events).toEqual(['terminal:pruefsumme', 'hash.diff:backup-alt']);
    expect(alt.failed).toBe(false);
  });

  it('anderer Wert: hash.other; falsches Format: Erklärung', () => {
    expect(run('pruefsumme Uebergabe/webseite-backup.kiste 0000-0000', ctx('pruefsumme')).events).toEqual(['terminal:pruefsumme', 'hash.other']);
    const bad = run('pruefsumme Uebergabe/webseite-backup.kiste 4B7D2E90', ctx('pruefsumme'));
    expect(bad.events).toEqual(['terminal:pruefsumme', 'crypto.invalid']);
    expect(outText(bad)[0]).toMatch(/0000-0000/);
  });

  it('pruefsumme constructor: unbekannter Pfad', () => {
    expect(run('pruefsumme constructor', ctx('pruefsumme')).events).toEqual(['terminal:pruefsumme', 'path.unknown']);
  });

  it('Vergleich vor Beat 3 wirkt nicht (auch wenn ein Stand den Befehl schon kennt)', () => {
    const early = { ...ctx('auftrag'), commands: [...ctx('auftrag').commands, 'pruefsumme'] };
    const r = run(`pruefsumme Uebergabe/webseite-backup.kiste ${NOTE_CHECKSUM}`, early);
    expect(r.events).toEqual(['terminal:pruefsumme']);
    expect(r.crypto).toBeUndefined();
    expect(outText(r)[0]).toMatch(/noch nicht/);
  });
});

describe('3.5 entschluessele', () => {
  const verified = (extra: Partial<RunContext> = {}) => ctx('schluessel', { crypto: { ...EMPTY, verified: ['backup'] }, clues: [CLUE_KEY], ...extra });

  it('Lösungsfolge: Schlüssel von der Pinnwand (•••) und getippt, unabhängig von der Schreibweise', () => {
    const a = run('entschluessele Uebergabe/webseite-backup.kiste •••', verified());
    expect(a.events).toEqual(['terminal:entschluessele', 'decrypt.ok:backup']);
    expect(a.crypto?.decrypted).toEqual(['backup']);
    const out = outText(a);
    expect(out[0]).toBe('ENTSCHLÜSSELT');
    expect(out.slice(2).map((x) => x.trim())).toEqual(BACKUP_CONTENTS);
    const b = run(`entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY.toLowerCase()}`, verified());
    expect(b.events).toContain('decrypt.ok:backup');
  });

  it('falscher Schlüssel: decrypt.wrong und Fehlversuch', () => {
    const r = run('entschluessele Uebergabe/webseite-backup.kiste toString', verified());
    expect(r.events).toEqual(['terminal:entschluessele', 'decrypt.wrong']);
    expect(r.failed).toBe(true);
    expect(r.crypto).toBeUndefined();
  });

  it('gefälschte Datei und ungeprüftes Backup: „Prüf erst die Prüfsumme.“ ohne Fehlversuch', () => {
    const fake = run(`entschluessele Downloads/webseite-backup-neu.kiste ${BACKUP_KEY}`, verified());
    expect(fake.events).toEqual(['terminal:entschluessele', 'decrypt.unverified:backup-neu']);
    expect(fake.failed).toBe(false);
    const unverified = run(`entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`, ctx('schluessel'));
    expect(unverified.events).toEqual(['terminal:entschluessele', 'decrypt.unverified:backup']);
    expect(outText(unverified)[0]).toBe('Prüf erst die Prüfsumme.');
  });

  it('••• ohne Karte auf der Pinnwand: Hinweis, kein Fehlversuch', () => {
    const r = run('entschluessele Uebergabe/webseite-backup.kiste •••', verified({ clues: [] }));
    expect(r.failed).toBe(false);
    expect(outText(r)[0]).toMatch(/liegt noch bei Herrn Okafor/);
  });

  it('getippter Schlüssel ohne Karte (vor der Wahl „Telefon“): kein Entschlüsseln, kein Fehlversuch (Review S1)', () => {
    const r = run(`entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`, verified({ clues: [] }));
    expect(r.events).toEqual(['terminal:entschluessele']);
    expect(r.failed).toBe(false);
    expect(r.crypto).toBeUndefined();
    expect(outText(r)[0]).toMatch(/liegt noch bei Herrn Okafor/);
  });

  it('schon als abweichend geprüfte Datei: „passt nicht“ statt „Prüf erst“ (Review Kann 2)', () => {
    const r = run(`entschluessele Downloads/webseite-backup-neu.kiste ${BACKUP_KEY}`, verified({ flags: [...ctx('schluessel').flags, 'hash.diff:backup-neu'] }));
    expect(outText(r)[0]).toBe('Die Prüfsumme passt nicht. Diese Datei öffnen wir nicht.');
    expect(r.failed).toBe(false);
  });

  it('vor Beat 6 wirkungslos, auch wenn der Befehl bekannt ist', () => {
    const early = { ...ctx('pruefsumme'), commands: [...ctx('pruefsumme').commands, 'entschluessele'], crypto: { ...EMPTY, verified: ['backup'] } };
    const r = run(`entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`, early);
    expect(r.events).toEqual(['terminal:entschluessele']);
    expect(r.crypto).toBeUndefined();
  });

  it('Textdatei ist nicht verschlüsselt', () => {
    const r = run(`entschluessele Uebergabe/LIESMICH.txt ${BACKUP_KEY}`, verified());
    expect(r.events).toEqual(['terminal:entschluessele', 'crypto.invalid']);
  });
});

describe('3.6 Schlüssel maskieren und gespeicherte Zeilen', () => {
  it('Eingabezeile und Verlauf enthalten nur •••', () => {
    const r = run(`entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`, { ...ctx('schluessel'), crypto: { ...EMPTY, verified: ['backup'] } });
    expect(r.terminal.history).toEqual(['entschluessele Uebergabe/webseite-backup.kiste •••']);
    expect(JSON.stringify(r.terminal)).not.toContain(BACKUP_KEY);
    expect(r.terminal.lines[1].params?.text).toBe('entschluessele Uebergabe/webseite-backup.kiste •••');
  });

  it('maskSecret erkennt Schreibweisen und lässt andere Befehle in Ruhe', () => {
    expect(maskSecret('Entschlüssele a.kiste GEHEIM extra')).toBe('Entschlüssele a.kiste •••');
    expect(maskSecret('  entschluesele a.kiste GEHEIM')).toBe('  entschluesele a.kiste •••');
    expect(maskSecret('entschluessele a.kiste GEHEIM | grep x')).toBe('entschluessele a.kiste ••• | grep x');
    expect(maskSecret('entschluessele a.kiste')).toBe('entschluessele a.kiste');
    expect(maskSecret('caesar 7 notiz.txt')).toBe('caesar 7 notiz.txt');
  });

  it('jeder Krypto-Zeilenschlüssel wird dargestellt und übersteht das Laden', () => {
    const r = run('caesar 7 Uebergabe/notiz-technik-ag.txt', ctx('auftrag'));
    for (const l of r.terminal.lines) expect(sanitizeTermLine(l), l.key).toEqual(l);
    for (const key of CRYPTO_LINE_KEYS) {
      const params: Record<string, string> = { host: 'kiste-pc', file: UEBERGABE_PATHS.backup, n: '0', shift: '3', a: '1', b: '2', name: 'x.txt', cmd: 'caesar', letter: 'E', count: '3', sum: NOTE_CHECKSUM };
      expect(renderTermLine({ kind: 'out', key, params }), key).not.toBe(key);
    }
  });

  it.each([
    ['__proto__', { host: 'kiste-pc', file: '__proto__', n: '0', shift: '3' }],
    ['unbekannte Datei', { host: 'kiste-pc', file: '/home/kiste/gibtsnicht.txt', n: '0', shift: '3' }],
    ['Zeile gibt es nicht', { host: 'kiste-pc', file: UEBERGABE_PATHS.notiz, n: '9', shift: '3' }],
    ['Verschiebung 99', { host: 'kiste-pc', file: UEBERGABE_PATHS.notiz, n: '0', shift: '99' }],
    ['Ordner', { host: 'kiste-pc', file: UEBERGABE_PATHS.dir, n: '0', shift: '3' }],
    ['Host constructor', { host: 'constructor', file: UEBERGABE_PATHS.notiz, n: '0', shift: '3' }],
  ])('manipulierte caesar.line (%s) entfällt', (_n, params) => {
    expect(sanitizeTermLine({ kind: 'out', key: 'caesar.line', params })).toBeNull();
  });

  it('manipulierte Werte in anderen Krypto-Zeilen entfallen', () => {
    expect(sanitizeTermLine({ kind: 'out', key: 'hash.value', params: { name: 'a', sum: '<b>' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'freq.row', params: { letter: 'ä', count: '1' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'decrypt.item', params: { host: 'kiste-pc', file: UEBERGABE_PATHS.backup, n: '7' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'crypto.usage', params: { cmd: 'rm' } })).toBeNull();
  });
});

describe('3.7 Freischaltung, Sperren und Pipe', () => {
  it('vor der Freischaltung: „brauchst du gerade noch nicht“, kein Fehlversuch', () => {
    const r = run('pruefsumme Uebergabe/webseite-backup.kiste', ctx('auftrag'));
    expect(r.failed).toBe(false);
    expect(outText(r)[0]).toMatch(/noch nicht/);
    expect(r.events).toEqual([]);
  });

  it.each(['hashcat login-liste.txt', 'john', 'JOHN --wordlist x'])('„%s“ ist gesperrt, ohne Vorschlag und ohne Fehlversuch', (cmd) => {
    const r = run(cmd, ctx('auftrag'));
    expect(r.failed).toBe(false);
    expect(r.events[0]).toMatch(/^cmd\.blocked:(hashcat|john)$/);
    expect(outText(r)[0]).toMatch(/Hashes knackt man nicht/);
  });

  it('caesar alle notiz-technik-ag.txt | grep HALLO zeigt nur die passende Zeile', () => {
    const r = run('caesar alle Uebergabe/notiz-technik-ag.txt | grep HALLO', ctx('auftrag'));
    const out = outText(r);
    expect(out[0]).toMatch(/Erste Zeile/);
    expect(out).toHaveLength(2);
    expect(out[1]).toContain('HALLO');
  });

  it('| grep funktioniert mit allen vier Befehlen', () => {
    const c = ctx('schluessel', { crypto: { ...EMPTY, verified: ['backup'] }, clues: [CLUE_KEY] });
    expect(outText(run('caesar 7 Uebergabe/notiz-technik-ag.txt | grep TRESOR', c)).join(' ')).toContain('TRESOR');
    expect(outText(run('haeufigkeit Uebergabe/notiz-technik-ag.txt | grep L', c)).length).toBeGreaterThan(1);
    expect(outText(run('pruefsumme Uebergabe/webseite-backup.kiste | grep backup', c))).toHaveLength(1);
    const dec = run('entschluessele Uebergabe/webseite-backup.kiste ••• | grep fotos', c);
    expect(dec.events).toContain('decrypt.ok:backup');
    expect(outText(dec).join(' ')).toContain('fotos');
    expect(dec.terminal.history[0]).toBe('entschluessele Uebergabe/webseite-backup.kiste ••• | grep fotos');
  });
});

describe('3.8 Postfach je Stil', () => {
  const count = (style: Style) => [visibleInbox(style).length, visibleInbox(style).filter((m) => m.phishing).length];

  it('user 3 mit 2 Phishing, admin 6 mit 3, root 7 mit 4', () => {
    expect(count('user')).toEqual([3, 2]);
    expect(count('admin')).toEqual([6, 3]);
    expect(count('root')).toEqual([7, 4]);
  });

  it('IDs bleiben bei einem Stilwechsel gleich (user ⊂ admin ⊂ root)', () => {
    const ids = (s: Style) => visibleInbox(s).map((m) => m.id);
    expect(ids('admin')).toEqual(expect.arrayContaining(ids('user')));
    expect(ids('root')).toEqual(expect.arrayContaining(ids('admin')));
  });

  it('isPhishingDone je Stil', () => {
    expect(isPhishingDone('user', ['speicher', 'gewinn'])).toBe(true);
    expect(isPhishingDone('admin', ['speicher', 'gewinn'])).toBe(false);
    expect(isPhishingDone('root', ['speicher', 'gewinn', 'chef', 'doppel'])).toBe(true);
    expect(isPhishingDone('user', [])).toBe(false);
  });
});

describe('Review Kann 14: Zeilennummer streng', () => {
  it.each(['1e0', '0x1', '01', '-1', ' 1'])('n = „%s“ wird verworfen', (n) => {
    expect(sanitizeTermLine({ kind: 'out', key: 'caesar.line', params: { host: 'kiste-pc', file: UEBERGABE_PATHS.notiz, n, shift: '3' } })).toBeNull();
  });
});

describe('Warnzeichen im Postfach (mailbox-review)', () => {
  const mail = (id: string) => visibleInbox('root').find((m) => m.id === id)!;
  it('judgeSigns: ein zutreffendes starkes Zeichen genügt, Druck allein nicht', () => {
    expect(judgeSigns(mail('gewinn'), ['daten'])).toBe('found');
    expect(judgeSigns(mail('gewinn'), ['link', 'absender'])).toBe('found');
    expect(judgeSigns(mail('gewinn'), ['link', 'druck'])).toBe('pressure');
    expect(judgeSigns(mail('gewinn'), ['link'])).toBe('none');
    // In der Doppelgänger-Mail steckt kein Druck.
    expect(judgeSigns(mail('doppel'), ['druck'])).toBe('none');
    expect(judgeSigns(mail('doppel'), [])).toBe('none');
  });

  it('spotParts zerlegt verlustfrei und nur im passenden Teil der Mail', () => {
    const m = mail('doppel');
    expect(spotParts(m, 'address', `<${m.fromAddress}>`)).toEqual([{ text: '<info@' }, { text: 'klste.example', nr: 1 }, { text: '>' }]);
    expect(spotParts(m, 'link', m.link!.target)).toEqual([{ text: 'klste.example/passwort', nr: 2 }]);
    expect(spotParts(m, 'text', m.body).map((p) => p.text).join('')).toBe(m.body);
    expect(spotParts(mail('rechnung'), 'text', 'abc')).toEqual([{ text: 'abc' }]);
  });
});
