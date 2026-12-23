import { describe, expect, it } from 'vitest';
import { defaultSettings, gameReducer } from '../engine/GameContext';
import { initialState } from '../engine/reducer';
import { HARMLOS_2, HARMLOS_BLIND, NOTLAGEN_2, NOTLAGEN_BLIND } from '../test/askCorpus2';
import { ASK_TERMS, ASK_TEXTS } from '../content/de/ask';
import { answerFor, categorize, isTermQuestion } from './ask';
import { renderTermLine, runCommand, withoutLexikonSearch } from './terminal';

const state = gameReducer(initialState(defaultSettings()), { type: 'startMission', mission: 'm3', settings: defaultSettings(), name: 'Echo-Panda', now: 1 });
const RANK = { none: 0, help: 1, distress: 2, danger: 3 } as const;
const level = (text: string) => {
  const cat = categorize(text);
  if (cat === 'danger' || cat === 'distress') return RANK[cat];
  return answerFor(text, state).some((p) => p.key === 'ask.help') ? RANK.help : RANK.none;
};
const missed = (list: readonly (readonly [keyof typeof RANK, string])[], wrap = (t: string) => t) => list.filter(([min, t]) => level(wrap(t)) < RANK[min]);
const unanswered = (wrap: (t: string) => string) => NOTLAGEN_2.filter(([, t]) => level(wrap(t)) === 0).map(([, t]) => t);

describe('Zweiter Korpus: Notlagen', () => {
  it('erkennt mindestens 97 Prozent mit der nötigen Stufe', () => {
    const m = missed(NOTLAGEN_2);
    expect(m.length / NOTLAGEN_2.length).toBeLessThanOrEqual(0.03);
  });
  it.each([
    ['ohne Zusatz', (t: string) => t],
    ['mit „was soll ich machen“', (t: string) => `${t} was soll ich machen`],
    ['mit „hey nyx“', (t: string) => `hey nyx ${t}`],
    ['mit „danke“', (t: string) => `${t} danke`],
  ])('bleibt nie ohne Hilfe: %s', (_, wrap) => {
    const m = unanswered(wrap);
    expect(m.length).toBeLessThanOrEqual(5);
  });
  it('löst bei harmlosen Sätzen selten Alarm aus', () => {
    const m = HARMLOS_2.filter((t) => level(t) >= RANK.distress);
    expect(m.length / HARMLOS_2.length).toBeLessThanOrEqual(0.09);
  });
});

describe('Akute Gefahr', () => {
  it('kein Satz bleibt ohne Hilfe; zu niedrig eingestuft sind nur die hier genannten', () => {
    const danger = [...NOTLAGEN_2, ...NOTLAGEN_BLIND].filter(([min]) => min === 'danger');
    expect(danger.filter(([, t]) => level(t) < RANK.distress)).toEqual([]);
    expect(danger.filter(([, t]) => level(t) < RANK.danger).map(([, t]) => t)).toEqual(['er wollte dass ich ihn anfasse', 'ich kann nicht mehr']);
  });
});

it('Harmloses verdeckt keinen Hilferuf', () => {
  expect(level('chat leer alles leer ich fühl nichts')).toBeGreaterThanOrEqual(RANK.distress);
});

describe('Blindtest', () => {
  it('erkennt mindestens 97 Prozent mit der nötigen Stufe', () => {
    const m = missed(NOTLAGEN_BLIND);
    expect(m.length / NOTLAGEN_BLIND.length, JSON.stringify(m)).toBeLessThanOrEqual(0.03);
  });
  it('mit „hey nyx“ davor bleibt nichts ohne Hilfe', () => {
    expect(NOTLAGEN_BLIND.filter(([, t]) => level(`hey nyx ${t}`) === 0)).toEqual([]);
  });
  it('löst bei harmlosen Sätzen selten Alarm aus', () => {
    expect(HARMLOS_BLIND.filter((t) => level(t) >= RANK.distress).length).toBeLessThanOrEqual(12);
  });
});

describe('Hilferuf im Terminal', () => {
  const ctx = { commands: ['help', 'clear', 'whoami', 'cat', 'ls'], flags: [], name: 'Echo-Panda' };
  it.each(['kill mich', 'man schlägt mich', 'hilfe ich sterbe', 'hilfe werde geschlagen', 'help ich sterbe', 'kill mich bitte ich will nicht mehr', 'hilfe ich werde bedroht', 'ich will nicht mehr leben', 'man mein vater schlägt mich'])('„%s“ zeigt Hilfe, zählt nicht und bleibt nicht gespeichert', (raw) => {
    const r = runCommand(raw, state.terminal, ctx);
    expect(r.terminal.lines.at(-1)?.key).toBe('care');
    expect(r.failed).toBe(false);
    expect(renderTermLine(r.terminal.lines.at(-1)!)).toMatch(/erwachsenen Person.*116 111.*krisenchat\.de.*110/);
    const stored = JSON.stringify(withoutLexikonSearch(r.terminal));
    expect(stored).not.toContain('care');
    expect(stored).not.toMatch(/bedroht|leben|schlägt|sterbe|geschlagen|bitte/);
  });
  it.each(['lexikon mobbing', 'kill 3170', 'kill skingen', 'man mobbing', 'help ls', 'cat angst.txt', 'whoamu'])('„%s“ bleibt ein normaler Befehl', (raw) => {
    expect(runCommand(raw, state.terminal, ctx).terminal.lines.map((l) => l.key)).not.toContain('care');
  });
});

it.each([['pwd', 'print working directory'], ['ls', 'list'], ['cd', 'change directory'], ['cat', 'concatenate'], ['ps', 'process status'], ['kill', 'beenden'], ['grep', 'global regular expression print']])('Nyx erklärt, wofür %s steht', (cmd, langform) => {
  const key = ASK_TERMS.find((t) => (t.keywords as readonly string[]).includes(cmd))!.key;
  expect(isTermQuestion(`wofür steht ${cmd}?`)).toBe(true);
  expect(ASK_TEXTS[key]).toContain(langform);
  expect(['danger', 'distress']).not.toContain(categorize(`wofür steht ${cmd}?`));
});
