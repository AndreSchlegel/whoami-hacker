import { crc32, decodeCode, decodeSave, encodeCode, encodeSave, InvalidCodeError, MAX_INFLATED_BYTES } from './saveCodec';
import { evaluatePassword } from './password';
import { completeCommand, initialTerminal, parseCommand, renderTermLine, runCommand } from './terminal';
import { newPuzzle, registerFail, requestHint, shouldOfferHint, shouldSuggestStyle } from './hints';
import { crackSeconds, EXAMPLES, formatDuration, isCorrectOrder, passphraseGuesses, STRENGTH_ORDER } from './crack';
import { fillParams, resolveText } from './text';

describe('saveCodec', () => {
  it('kodiert und dekodiert verlustfrei, auch mit Umlauten', () => {
    const data = { name: 'Glitch-Fuchs', text: 'Krümel', n: [1, 2] };
    expect(decodeSave(encodeSave(data))).toEqual(data);
  });

  it('erkennt einen veränderten Code', () => {
    const code = encodeSave({ a: 1 });
    const tampered = (code[0] === 'A' ? 'B' : 'A') + code.slice(1);
    expect(() => decodeSave(tampered)).toThrow(InvalidCodeError);
  });

  it('erkennt einen abgeschnittenen Code', () => {
    const code = encodeSave({ a: 'hallo welt' });
    expect(() => decodeSave(code.slice(0, 10))).toThrow(InvalidCodeError);
  });

  it('lehnt Unsinn ab', () => {
    expect(() => decodeSave('hallo')).toThrow(InvalidCodeError);
    expect(() => decodeSave('')).toThrow(InvalidCodeError);
  });

  it('berechnet CRC32 korrekt', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
});

describe('evaluatePassword', () => {
  it.each([
    ['Krümel2014', 'success'],
    ['krümel2014', 'near-case'],
    ['Kruemel2014', 'success'],
    ['KRUEMEL2014', 'near-case'],
    ['krümel 2014', 'near-space'],
    ['Kru\u0308mel2014', 'success'],
    ['Krümel 2014', 'near-space'],
    ['Kruemel 2014', 'near-space'],
    ['Krümel2014!', 'near-extra'],
    ['Krümel-2014', 'near-extra'],
    ['2014Krümel', 'near-extra'],
    ['Krumel2014', 'near-ue'],
    ['Krümel', 'name-only'],
    ['Krümel2024', 'name-post-year'],
    ['Krümel10', 'name-wrong-number'],
    ['2014', 'year-only'],
    ['FCNeonstadt', 'distractor'],
    ['Pizza0209', 'distractor'],
    ['', 'empty'],
    ['Sonnenblume', 'generic'],
  ])('%s → %s', (input, code) => {
    expect(evaluatePassword(input).code).toBe(code);
  });
});

describe('Terminal-Logik', () => {
  const cmds = ['help', 'whoami', 'clear'];

  it('ignoriert Groß-/Kleinschreibung und Leerzeichen', () => {
    expect(parseCommand('  WhoAmI ', cmds)).toEqual({ kind: 'known', cmd: 'whoami', args: [] });
  });

  it('schlägt bei Tippfehlern den ähnlichsten Befehl vor', () => {
    expect(parseCommand('whoamu', cmds)).toEqual({ kind: 'unknown', input: 'whoamu', suggestion: 'whoami' });
  });

  it('schlägt bei völlig unbekannten Befehlen nichts vor', () => {
    expect(parseCommand('rm -rf', cmds)).toMatchObject({ kind: 'unknown', suggestion: null });
  });

  it('führt nur freigeschaltete Befehle aus', () => {
    expect(parseCommand('whoami', ['help']).kind).toBe('unknown');
  });

  it('vervollständigt nur eindeutige Präfixe', () => {
    expect(completeCommand('wh', cmds)).toBe('whoami');
    expect(completeCommand('', cmds)).toBeNull();
    expect(completeCommand('x', cmds)).toBeNull();
  });
});

describe('Hinweis-Logik', () => {
  const t0 = 1_000_000;

  it('bietet im Stil user nach 2 Fehlversuchen Hilfe an', () => {
    const p = registerFail(registerFail(newPuzzle('x', t0)));
    expect(shouldOfferHint('user', p, t0)).toBe(true);
    expect(shouldOfferHint('admin', p, t0)).toBe(false);
  });

  it('bietet im Stil admin nach 3 Fehlversuchen oder 120 s Hilfe an', () => {
    const p = newPuzzle('x', t0);
    expect(shouldOfferHint('admin', p, t0 + 119_000)).toBe(false);
    expect(shouldOfferHint('admin', p, t0 + 120_000)).toBe(true);
    expect(shouldOfferHint('admin', registerFail(registerFail(registerFail(p))), t0)).toBe(true);
  });

  it('bietet im Stil user nach 60 s Hilfe an', () => {
    expect(shouldOfferHint('user', newPuzzle('x', t0), t0 + 60_000)).toBe(true);
  });

  it('bietet im Stil root nie von sich aus Hilfe an', () => {
    let p = newPuzzle('x', t0);
    for (let i = 0; i < 10; i++) p = registerFail(p);
    expect(shouldOfferHint('root', p, t0 + 999_999)).toBe(false);
  });

  it('bietet dieselbe Stufe nicht zweimal an und gibt Hinweise der Reihe nach', () => {
    let p = registerFail(registerFail(newPuzzle('x', t0)));
    p = { ...p, offeredAtLevel: p.level };
    expect(shouldOfferHint('user', p, t0)).toBe(false);
    p = requestHint(p, t0);
    expect(p.level).toBe(1);
    p = requestHint(requestHint(requestHint(p, t0), t0), t0);
    expect(p.level).toBe(3);
    expect(shouldOfferHint('user', registerFail(registerFail(p)), t0)).toBe(false);
  });

  it('schlägt im Stil root nach 5 Fehlversuchen einmal einen Stilwechsel vor', () => {
    let p = newPuzzle('x', t0);
    for (let i = 0; i < 4; i++) p = registerFail(p);
    expect(shouldSuggestStyle('root', p)).toBe(false);
    p = registerFail(p);
    expect(shouldSuggestStyle('root', p)).toBe(true);
    expect(shouldSuggestStyle('root', { ...p, styleSuggested: true })).toBe(false);
    expect(shouldSuggestStyle('root', p, ['style.suggested:root'])).toBe(false);
  });

  it('schlägt im Stil admin nach 5 Fehlversuchen einmal den Wechsel zu user vor', () => {
    let p = newPuzzle('x', t0);
    for (let i = 0; i < 4; i++) p = registerFail(p);
    expect(shouldSuggestStyle('admin', p)).toBe(false);
    p = registerFail(p);
    expect(shouldSuggestStyle('admin', p)).toBe(true);
    expect(shouldSuggestStyle('admin', p, ['style.suggested:admin'])).toBe(false);
    // Ein früheres root-Angebot sperrt das admin-Angebot nicht.
    expect(shouldSuggestStyle('admin', p, ['style.suggested:root'])).toBe(true);
  });

  it('schlägt im Stil admin auch vor, wenn alle drei Hinweise genutzt wurden', () => {
    let p = newPuzzle('x', t0);
    p = requestHint(requestHint(p, t0), t0);
    expect(shouldSuggestStyle('admin', p)).toBe(false);
    p = requestHint(p, t0);
    expect(shouldSuggestStyle('admin', p)).toBe(true);
  });

  it('schlägt im Stil user nie einen Wechsel vor', () => {
    let p = newPuzzle('x', t0);
    for (let i = 0; i < 6; i++) p = registerFail(p);
    expect(shouldSuggestStyle('user', requestHint(requestHint(requestHint(p, t0), t0), t0))).toBe(false);
  });
});

describe('Ratezeiten', () => {
  it('rechnet die Beispiele in Größenordnungen', () => {
    expect(formatDuration(crackSeconds(1e4))).toBe('10 Sekunden');
    expect(formatDuration(crackSeconds(1e6))).toBe('17 Minuten');
    expect(formatDuration(crackSeconds(passphraseGuesses(4)))).toBe('507 Jahre');
    expect(formatDuration(0.2)).toBe('weniger als 1 Sekunde');
  });

  it('sortiert die Beispiele von schwach nach stark', () => {
    const sorted = [...EXAMPLES].sort((a, b) => a.guesses - b.guesses).map((e) => e.id);
    expect(sorted).toEqual(STRENGTH_ORDER);
    expect(isCorrectOrder(STRENGTH_ORDER)).toBe(true);
    expect(isCorrectOrder([...STRENGTH_ORDER].reverse())).toBe(false);
  });
});

describe('Textauflösung', () => {
  it('nimmt die Fassung des Stils', () => {
    expect(resolveText({ user: 'kurz', admin: 'mittel', root: 'lang' }, 'root')).toBe('lang');
  });
  it('fällt auf admin zurück, wenn die Fassung fehlt', () => {
    expect(resolveText({ admin: 'mittel' }, 'user')).toBe('mittel');
    expect(resolveText('immer', 'root')).toBe('immer');
  });
  it('ersetzt Platzhalter', () => {
    expect(fillParams('Hey {name}! {x}', { name: 'Nova' })).toBe('Hey Nova! {x}');
  });
});

describe('saveCodec Format 2 (komprimiert)', () => {
  const data = { name: 'Glitch-Fuchs', text: 'Krümel '.repeat(200), n: [1, 2] };

  it('kodiert mit Präfix „2.“ und ist deutlich kürzer als Format 1', async () => {
    const code = await encodeCode(data);
    expect(code.startsWith('2.')).toBe(true);
    expect(code.length).toBeLessThan(encodeSave(data).length / 3);
    expect(await decodeCode(code)).toEqual(data);
  });

  it('liest Codes im alten Format 1 weiter', async () => {
    expect(await decodeCode(encodeSave(data))).toEqual(data);
  });

  it('toleriert Leerzeichen und Zeilenumbrüche', async () => {
    const code = await encodeCode(data);
    expect(await decodeCode(`${code.slice(0, 20)}\n ${code.slice(20)}  `)).toEqual(data);
  });

  it('erkennt Tippfehler, abgeschnittene und kaputte Codes', async () => {
    const code = await encodeCode(data);
    const flipped = code.slice(0, 12) + (code[12] === 'A' ? 'B' : 'A') + code.slice(13);
    await expect(decodeCode(flipped)).rejects.toThrow(InvalidCodeError);
    await expect(decodeCode(code.slice(0, 20))).rejects.toThrow(InvalidCodeError);
    await expect(decodeCode('2.abc')).rejects.toThrow(InvalidCodeError);
    await expect(decodeCode('2.AAAA.12345678')).rejects.toThrow(InvalidCodeError);
  });

  it('lehnt Zip-Bomben ab (entpackte Größe begrenzt)', async () => {
    const bomb = await encodeCode({ x: 'a'.repeat(MAX_INFLATED_BYTES + 10) });
    expect(bomb.length).toBeLessThan(2_000);
    await expect(decodeCode(bomb)).rejects.toThrow(/zu groß/);
  });

  it('bricht eine große Bombe früh ab, nicht erst nach vollständigem Entpacken', async () => {
    // ~32 MB entpackt, wenige KB gepackt: darf nur einen Bruchteil davon erzeugen.
    const bomb = await encodeCode({ x: 'a'.repeat(32_000_000) });
    const t = performance.now();
    await expect(decodeCode(bomb)).rejects.toMatchObject({ userFacing: true });
    expect(performance.now() - t).toBeLessThan(2_000);
  });
});

describe('Terminal-Logik', () => {
  const ctx = { commands: ['help', 'whoami', 'clear'], flags: [] as string[], name: 'Nova' };

  it('erzeugt Echo und Ausgabe als strukturierte Zeilen', () => {
    const r = runCommand('whoami', initialTerminal(), ctx);
    expect(r.event).toBe('terminal:whoami');
    expect(r.failed).toBe(false);
    expect(r.terminal.lines.map(renderTermLine)).toEqual([
      expect.stringContaining('NEON-Terminal'),
      'Nova@neon:~$ whoami',
      'Nova',
      'Willkommen bei NEON.',
    ]);
    expect(r.terminal.history).toEqual(['whoami']);
  });

  it('meldet Fehlversuche und schlägt Befehle vor', () => {
    const r = runCommand('whoamu', initialTerminal(), ctx);
    expect(r.failed).toBe(true);
    expect(r.event).toBeNull();
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toContain('Meintest du „whoami“');
  });

  it('clear leert die Zeilen, aber nicht die Befehlshistorie', () => {
    const a = runCommand('help', initialTerminal(), ctx).terminal;
    const b = runCommand('clear', a, ctx).terminal;
    expect(b.lines).toEqual([]);
    expect(b.history).toEqual(['help', 'clear']);
  });

  it('begrenzt Zeilen und Historie', () => {
    let t = initialTerminal();
    for (let i = 0; i < 300; i++) t = runCommand('help', t, ctx).terminal;
    expect(t.lines.length).toBe(200);
    expect(t.history.length).toBe(50);
  });

  it('leere Eingaben landen nicht in der Historie', () => {
    const r = runCommand('   ', initialTerminal(), ctx);
    expect(r.terminal.history).toEqual([]);
    expect(r.event).toBeNull();
  });
});
