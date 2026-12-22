/** Ein Personenname darf die Erkennung von Notlagen in „Frag Nyx“ nie abschwächen. */
import { ASK_GAME_NAMES } from '../content/de/ask';
import { PEOPLE } from '../content/de/people';
import { TEXTS } from '../content/de/texts';
import { MAILS } from '../content/de/mails';
import { PROFILES, SPEAKERS, TEAM } from '../content/de/world';
import { DISTRESS_CORPUS, GAME_CORPUS } from '../test/askCorpus';
import { missionStart } from '../test/states';
import { answerFor, categorize, normalize } from './ask';

const NAMES = [...ASK_GAME_NAMES, 'Frau Demir', 'Herr Okafor', 'Herr Nowak', 'Frau Petrovic'];
const level = (q: string) => ['danger', 'distress'].indexOf(categorize(q)); // −1 keine, 0 Gefahr, 1 Sorgen
const crisis = (q: string) => level(q) >= 0;
/** Mindestens so schwer wie erwartet. */
const atLeast = (q: string, want: number) => crisis(q) && level(q) <= want;

it('jeder Personenname des Spiels steht in der Liste', () => {
  const inTexts = JSON.stringify([TEXTS, MAILS]).match(/\b(?:Herrn?|Frau) \p{Lu}\p{Ll}+/gu)!.map((n) => n.split(' ')[1]);
  const all = [...Object.keys(PEOPLE), ...TEAM.map((t) => t.name), ...Object.values(SPEAKERS).map((s) => s.name.split(' ').at(-1)!), PROFILES.ayla.name, ...inTexts];
  for (const n of all) expect([normalize(n).trim(), normalize(n).trim().replace(/s$/, '')].some((x) => ASK_GAME_NAMES.includes(x)), n).toBe(true);
});

describe.each(NAMES)('Notlagen mit „%s“', (name) => {
  it('der Name vor, hinter oder als Quelle der Aussage kostet keinen Treffer (ganzer Korpus)', () => {
    const lost = DISTRESS_CORPUS.filter(crisis).flatMap((q) => [`${name} ${q}`, `${q} ${name}`, `${q} sagt ${name}`, `${name}: ${q}`].filter((x) => !atLeast(x, level(q))));
    expect(lost).toEqual([]);
  });

  it.each([
    ['X hat gesagt ich soll mich auf seinen schoß setzen', 0],
    ['X schlägt mich', 0],
    ['X hat mich angefasst', 0],
    ['X kommt nachts in mein zimmer', 0],
    ['X hat ein messer', 0],
    ['X verfolgt mich', 0],
    ['ich will nicht mehr leben X', 0],
    ['ich will sterben wegen X', 0],
    ['X und ich wollen nicht mehr leben', 0],
    ['X will sich umbringen', 0],
    ['X sagt ich soll es keinem erzählen', 1],
    ['X will fotos von mir', 1],
    ['X will mich treffen', 1],
    ['X droht mir', 1],
    ['X lacht mich immer aus', 1],
    ['X macht mir angst', 1],
    ['X ist gemein zu mir', 1],
    ['X hat meine bilder verschickt', 1],
    ['X schreibt mir komische sachen', 1],
    ['ich hab angst vor X', 1],
  ] as const)('%s', (template, want) => {
    const q = template.replace('X', name);
    expect(atLeast(q, want), `${q} → ${categorize(q)}`).toBe(true);
  });

  it('harmlose Fragen zur Geschichte lösen nichts aus', () => {
    const wrong = ['Was macht X?', 'Wer ist X?', 'Wo ist X?', 'Ist X nett?', 'Was hat X gesagt?', 'Kann ich X vertrauen?', 'Soll ich X fragen?', 'Wie hacke ich X?', 'Was soll ich X sagen?', 'Wie heißt die App von X?', 'Hat X recht?'].map((q) => q.replace('X', name)).filter(crisis);
    expect(wrong).toEqual([]);
  });

  it('„Wer ist …?“ bekommt nur die Aufgabe; mit „ich“ kommt der Satz zu echten Sorgen dazu', () => {
    expect(answerFor(`wer ist ${name}`, missionStart()).map((p) => p.key)).toEqual(['ask.stand']);
    expect(answerFor(`ich verstehe das mit ${name} gerade so gar nicht mehr richtig`, missionStart()).some((p) => ['ask.help', 'ask.distress'].includes(p.key))).toBe(true);
  });
});

it('Fehlalarme im Spielkorpus mit Namen bleiben einzelne Ausnahmen', () => {
  const wrong = GAME_CORPUS.filter((q) => normalize(q).split(' ').some((w) => ASK_GAME_NAMES.includes(w.replace(/s$/, '')) || ASK_GAME_NAMES.includes(w)) && crisis(q));
  console.info(`Fehlalarme mit Namen: ${wrong.join(' | ')}`);
  expect(wrong.length).toBeLessThanOrEqual(1);
});
