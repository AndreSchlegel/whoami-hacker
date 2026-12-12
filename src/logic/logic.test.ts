import { crc32, decodeSave, encodeSave, InvalidCodeError } from './saveCodec';
import { evaluatePassword } from './password';
import { completeCommand, parseCommand } from './terminal';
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
    expect(shouldSuggestStyle('admin', p)).toBe(false);
    expect(shouldSuggestStyle('root', { ...p, styleSuggested: true })).toBe(false);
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
