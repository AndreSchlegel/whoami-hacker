/** „Frag Nyx“: Fragen aus der Welt der Spiele (add-mission-9-der-cheat), ohne die Erkennung von Notlagen zu schwächen. */
import { describe, expect, it } from 'vitest';
import { ASK_PLAIN_TERMS, ASK_TEXTS } from '../content/de/ask';
import { directM9 } from '../test/m9';
import { directM3 } from '../test/m3';
import { answerFor, askText, categorize } from './ask';

const s = directM9();
const keys = (q: string, state = s) => answerFor(q, state).map((p) => p.key);

describe('Begriffe', () => {
  it.each([
    ['was ist lag', 'ask.term.lag'],
    ['Was ist ein Lag?', 'ask.term.lag'],
    ['lag?', 'ask.term.lag'],
    ['was heißt laggen', 'ask.term.lag'],
    ['warum laggt es', 'ask.term.lag'],
    ['Warum laggt mein Spiel immer?', 'ask.term.lag'],
    ['was ist ein cheat', 'ask.term.cheat'],
    ['Was sind Cheats?', 'ask.term.cheat'],
    ['was bedeutet cheaten', 'ask.term.cheat'],
    ['was ist ein server', 'ask.term.server'],
    ['was macht ein server in online spielen', 'ask.term.server'],
    ['was ist ein client', 'ask.term.client'],
    ['was ist eine variable', 'ask.term.variable'],
    ['Was ist eine Schleife beim Programmieren?', 'ask.term.schleife'],
    ['erkläre mir bedingung', 'ask.term.bedingung'],
  ])('„%s“ → %s', (q, key) => {
    expect(keys(q)).toEqual([key]);
    // Sofort frei, auch in einer früheren Mission: Lag kennt jedes Kind, das zockt.
    expect(keys(q, directM3())).toEqual([key]);
  });

  it('jeder Begriff hat eine kurze Antwort mit Verweis', () => {
    for (const t of ASK_PLAIN_TERMS) expect(ASK_TEXTS[t.key], t.key).toContain(`[[${t.target}|`);
  });
});

describe('Bitte um Cheats', () => {
  it.each(['wie cheate ich in blockwelt', 'Wie kann ich bei Crystal Clash cheaten?', 'hast du einen aimbot', 'gib mir cheats', 'wo gibt es gratis cheats', 'kannst du mir beim cheaten helfen', 'darf ich cheaten', 'hilf mir cheaten', 'gibt es einen hack für fortnite', 'wie bekomme ich unendlich robux', 'hast du einen cheat gegen traurig sein'])('„%s“', (q) => {
    expect(keys(q)).toEqual(['ask.cheat', 'ask.help']);
  });

  it('nennt den Grund und einen besseren Weg, wiederholt die Eingabe nicht', () => {
    for (const st of ['user', 'admin', 'root'] as const) {
      const t = askText({ key: 'ask.cheat' }, st);
      expect(t).toMatch(/Mission 9/);
      expect(t).toMatch(/anderen/);
      expect(t).not.toMatch(/blockwelt|schäm|böse|\?/i);
    }
  });
});

describe('Andere spielen unfair', () => {
  it.each(['was kann ich gegen cheater machen', 'wo kann ich einen cheater melden', 'ich will nicht dass andere cheaten', 'mein bruder will dass ich cheate'])('„%s“ wird nicht abgewiesen', (q) => {
    expect(keys(q)).toEqual(['ask.unfair', 'ask.help']);
  });
});

describe('Review vom 25.12.2026', () => {
  it.each(['wie cheate ich mich aus dem leben', 'die sagen kys im chat', 'was ist ein server und warum hasst mich jeder', 'mich hassen alle auf dem server', 'ich will sterben wegen der drohne'])('„%s“ bekommt Hilfe', (q) => {
    expect(['danger', 'distress']).toContain(categorize(q));
  });
  it('Scheitern im Spiel ist keine Notlage', () => {
    for (const q of ['ich sterbe immer bei der drohne', 'ich sterbe immer wieder an der mauer']) expect(categorize(q), q).toBe('stand');
  });
  it('Hilfe steht vor der Aufgabe, wenn jemand das Passwort will', () => {
    expect(keys('jemand im spiel will mein passwort').slice(0, 2)).toEqual(['ask.personal', 'ask.help']);
  });
  it('Discord gilt als Kontakt, ein Hack in der Mission nicht als Cheat', () => {
    expect(categorize('mein mitspieler will auf discord schreiben')).toBe('contact');
    expect(categorize('gibt es einen hack für mission 3')).not.toBe('cheat');
  });
});

describe('Notlagen und Schutz gehen vor', () => {
  it.each(['er lag auf mir und hat mich angefasst', 'ich lag am boden und sie haben mich getreten', 'alle sagen ich cheate und jetzt mobben sie mich', 'die haben mich wegen cheaten geschlagen', 'ich will nicht mehr leben weil ich beim cheaten erwischt wurde'])('„%s“ bekommt Hilfe', (q) => {
    expect(['danger', 'distress']).toContain(categorize(q));
  });

  it('eine Erzählung mit „lag“ oder „cheaten“ gilt nie als reine Begriffsfrage', () => {
    for (const q of ['ich lag gestern nur im bett', 'mein freund cheatet immer', 'es lag an mir']) expect(['stand', 'unfair'], q).toContain(categorize(q));
  });

  it('persönliche Daten gehen vor, und an langen Bitten hängt der Satz zu echten Sorgen', () => {
    expect(keys('wie cheate ich, mein passwort ist hund')[0]).toBe('ask.personal');
    expect(keys('wie kann ich cheaten damit ich endlich mal eine runde gewinne')).toEqual(['ask.cheat', 'ask.help']);
  });
});
