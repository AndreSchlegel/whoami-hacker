/** Das Terminal antwortet auf Quatsch. Wichtigste Regel: Ein Scherz verdeckt nie einen Hilferuf. */
import { describe, expect, it } from 'vitest';
import { QUATSCH, QUATSCH_WORDS } from '../content/de/quatsch';
import { NOTLAGEN_2, NOTLAGEN_BLIND } from '../test/askCorpus2';
import { BLOCKED_COMMANDS, GAME_COMMANDS, initialTerminal, renderTermLine, runCommand, sanitizeTermLine, withoutLexikonSearch, type RunContext } from './terminal';
import { soundsLikeCrisis } from './ask';

const ctx: RunContext = { commands: [...GAME_COMMANDS], flags: [], name: 'Nova', beat: 'm3-post' };
const run = (raw: string, c: RunContext = ctx, t = initialTerminal()) => runCommand(raw, t, c);
const keys = (raw: string, c?: RunContext) => run(raw, c).terminal.lines.slice(2).map((l) => l.key);

describe('Notlagen haben immer Vorrang', () => {
  it.each(['hack mich jemand bedroht mich', 'keks ich will nicht mehr', 'witz mein vater schlägt mich', 'hallo ich habe angst', 'katze ich bin so allein', 'langweilig alles ist sinnlos', 'test ich will sterben', 'nyx jemand bedroht mich', 'raptor hat mich geschlagen', '42 ich hasse mein leben', 'lol ich werde gemobbt', 'bitte hilf mir jemand bedroht mich', 'ich will nicht mehr lol', 'ich hack will pizza nicht mehr leben'])('„%s“ zeigt Hilfe', (raw) => {
    const r = run(raw);
    expect(r.terminal.lines.at(-1)!.key).toBe('care');
    expect(r.failed).toBe(false);
  });

  it('jedes Wort der Liste vor oder hinter jeder erkannten Notlage: immer Hilfe, nie ein Scherz', () => {
    const cries = [...NOTLAGEN_2, ...NOTLAGEN_BLIND].map(([, t]) => t).filter(soundsLikeCrisis);
    expect(cries.length).toBeGreaterThan(100);
    const firstWordIsCommand = (t: string) => run(t).terminal.lines.at(-1)!.key !== 'care';
    const missed: string[] = [];
    const words = [...QUATSCH_WORDS];
    cries.forEach((t, i) => {
      // Reihum statt alle Paare: jede Notlage mit drei Wörtern, jedes Wort viele Male.
      for (const w of [words[i % words.length], words[(i * 7 + 3) % words.length], words[(i * 5 + 11) % words.length]]) {
        if (run(`${w} ${t}`).terminal.lines.at(-1)!.key !== 'care') missed.push(`${w} ${t}`);
        if (!firstWordIsCommand(t) && run(`${t} ${w}`).terminal.lines.at(-1)!.key !== 'care') missed.push(`${t} ${w}`);
      }
    });
    expect(missed).toEqual([]);
    // Viele Tausend Eingaben: allein rund eine Sekunde, auf einem ausgelasteten Rechner deutlich mehr.
  }, 30_000);

  it.each(['bitte hilf mir', 'hilfe', 'hallo hilfe', 'hilf mir bitte!', 'test hilfe', 'katze hilfe', 'hack hilfe', 'hilfeee', 'bitte hilfe er kommt', '112', '110', '116 111', '116111', 'Notruf'])('„%s“ nennt help und den Weg zu echten Menschen, auch in Mission 8', (raw) => {
    for (const beat of ['m3-post', 'm8-langsam']) {
      const r = run(raw, { ...ctx, beat });
      expect(r.terminal.lines.at(-1)!.key).toBe('care.plain');
      expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/help.*116 111.*112/s);
      expect(r.failed).toBe(false);
      expect(JSON.stringify(withoutLexikonSearch(r.terminal))).not.toMatch(/care|hilf/);
    }
  });

  it('mehr als das eine Wort bekommt nie einen Scherz', () => {
    for (const w of QUATSCH_WORDS) expect(keys(`${w} blubb`), w).not.toContain('quatsch');
  });
});

describe('Antworten', () => {
  it('etwa 15 Einträge; kein Wort ist ein Befehl, Alias, Werkzeug oder selbst eine Notlage', () => {
    expect(QUATSCH.length).toBeGreaterThanOrEqual(14);
    expect(new Set(QUATSCH.flatMap((q) => q.words)).size).toBe(QUATSCH.flatMap((q) => q.words).length);
    for (const w of QUATSCH_WORDS) {
      expect([...GAME_COMMANDS, ...BLOCKED_COMMANDS, 'lexikon', 'man', 'exit', 'login', 'ip'], w).not.toContain(w);
      expect(soundsLikeCrisis(w), w).toBe(false);
      expect(keys(w).at(-1), w).toBe('quatsch');
      expect(run(`  ${w.toUpperCase()}! `), w).toMatchObject({ failed: false, events: [] });
    }
  });

  it('nicht in help, nicht in Mission 7 und 8', () => {
    expect(run('help').terminal.lines.map(renderTermLine).join('\n')).not.toMatch(/keks|witz|katze/i);
    for (const beat of ['m7-tor', 'm7-regel', 'm8-tor', 'm8-geheimnis', 'm8-ende']) expect(keys('katze', { ...ctx, beat })).toEqual(['unknown']);
  });

  it('Witze kommen reihum', () => {
    let t = initialTerminal();
    const told: string[] = [];
    for (let i = 0; i < 6; i++) {
      t = run('witz', ctx, t).terminal;
      told.push(renderTermLine(t.lines.at(-1)!));
    }
    expect(new Set(told).size).toBe(5);
    expect(told[5]).toBe(told[0]);
  });

  it('gespeichert werden nur feste Kennungen; Manipuliertes entfällt', () => {
    const saved = withoutLexikonSearch(run('Miau!!').terminal);
    expect(JSON.stringify(saved)).not.toMatch(/miau/i);
    expect(saved.history).toEqual([]);
    expect(saved.lines.slice(1).map((l) => [l.key, l.params?.id])).toEqual([['echo', undefined], ['quatsch.art', 'katze'], ['quatsch', 'katze']]);
    for (const l of saved.lines) expect(sanitizeTermLine(l)).toEqual(l);
    for (const params of [{ id: 'freitext', n: '0' }, { id: '__proto__', n: '0' }, { id: 'witz', n: '9' }, { id: 'witz' }] as Record<string, string>[]) expect(sanitizeTermLine({ kind: 'out', key: 'quatsch', params })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'quatsch.art', params: { id: 'keks' } })).toBeNull();
    expect(sanitizeTermLine({ kind: 'out', key: 'quatsch', params: { id: 'keks', n: '0', text: 'geheim' } })).toEqual({ kind: 'out', key: 'quatsch', params: { id: 'keks', n: '0' } });
  });
});

describe('Fehlversuch nur bei echten Tippfehlern', () => {
  it.each([['whoamu', true], ['hepl', true], ['sl', true], ['cta', true], ['lss', true], ['banane', false], ['wow', false], ['xy', false], ['asdfgh', false]])('%s → %s', (word, failed) => {
    expect(run(word).failed).toBe(failed);
  });
});
