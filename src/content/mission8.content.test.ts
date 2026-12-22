/** Mission 8 „Nur unter uns“: Umfang, Haltung und gleiche Schutztexte (add-mission-8-nur-unter-uns 4.1, 4.6). */
import { describe, expect, it } from 'vitest';
import { HANDBOOK } from './de/handbook';
import { ENCYCLOPEDIA, findArticle } from './de/encyclopedia';
import { MAILS } from './de/mails';
import { M8_TEXTS } from './de/texts/m8';
import type { TextKey } from './de/texts';
import { NOTE_ORDER } from './de/uebungsraum';
import { resolveText } from '../logic/text';
import { words } from '../test/budget';
import { beatsOf } from '../test/story';
import { BLAME, messageKeys, say, sentences, STYLES, sum } from '../test/heikel';
import type { Style } from '../engine/types';

const KEYS = Object.keys(M8_TEXTS) as TextKey[];
const CLICK = ['room.m8.anders', 'weg.2.oma', 'weg.2.schule', 'weg.2.telefon'] as TextKey[];
const FRAME = KEYS.filter((k) => /^(warn|schutzkarte|essentials|folder|task|hint)\./.test(k));
const mail = MAILS['m8-anfrage'];
const mandatory = (style: Style) => [mail.subject, resolveText(mail.body, style), mail.action!.label, ...KEYS.filter((k) => !CLICK.includes(k) && !FRAME.includes(k)).map((k) => say(k, style)), say('room.ausnahme', style)];
const everything = STYLES.flatMap((s) => [...KEYS.map((k) => say(k, s)), ...mandatory(s)]);

describe('Umfang (D9)', () => {
  it('Pflichttext höchstens 850 Wörter in jedem Stil', () => {
    const n = STYLES.map((s) => sum(mandatory(s)));
    console.info(`Lesebudget Mission 8: Pflicht user/admin/root ${n.join('/')}, nur nach Klick ${sum(CLICK.map((k) => say(k)))}`);
    for (const x of n) expect(x).toBeLessThanOrEqual(850);
  });

  it('Schutzkarte höchstens 60, Lesetext höchstens 190 Wörter; Aufgaben höchstens 50 Zeichen; Handbuch höchstens 5 Sätze', () => {
    expect(words(say('schutzkarte.m8'))).toBeLessThanOrEqual(60);
    expect(words(say('essentials.m8'))).toBeLessThanOrEqual(190);
    for (const k of KEYS.filter((x) => x.startsWith('task.'))) expect(say(k).length, k).toBeLessThanOrEqual(50);
    expect(sentences(HANDBOOK.find((h) => h.id === 'vertrauen')!.short)).toBeLessThanOrEqual(5);
  });

  it('alle Texte sind in jedem Stil gleich; nur die Mail ist in user kürzer', () => {
    for (const k of KEYS) expect(new Set(STYLES.map((s) => say(k, s))).size, k).toBe(1);
    expect(words(resolveText(mail.body, 'user'))).toBeLessThan(words(resolveText(mail.body, 'admin')));
  });
});

describe('Haltung', () => {
  it('kein Chat und keine Antwort-Wahl: Niemand schreibt dem Kind', () => {
    expect(messageKeys('m8')).toEqual([]);
    for (const b of beatsOf('m8')) for (const e of b.enter) expect(['unlockApp', 'unlockPage', 'addMail', 'puzzle', 'missionEnd'], b.id).toContain(e.type);
  });

  it('keine Beschämung; die Schuldfrage gilt ohne Bedingung', () => {
    for (const t of everything) for (const re of BLAME) expect(t).not.toMatch(re);
    const answer = say('weg.schuld');
    expect(answer).toContain('Nein. Du bist nie schuld, auch nicht, wenn du geantwortet, etwas angenommen, jemanden getroffen oder ein Bild von dir geschickt hast.');
    expect(answer).not.toMatch(/\baber\b|außer/);
  });

  it('„sexuell“ steht genau einmal im Pflichttext, und zwar in der Erklärung des Begriffs', () => {
    for (const s of STYLES) expect(mandatory(s).join('\n').match(/sexuell/gi)).toHaveLength(1);
    expect(say('room.m8.begriff')).toContain('sexuell auszunutzen');
    expect(say('warn.m8.topic')).toContain('auch sexuell');
  });

  it('die Zeichen stehen nirgends in der Reihenfolge eines Vorgehens', () => {
    const words = [/Lob|Schmeicheln|Niemand versteht dich/, /Geschenk|geschenkt/, /Kanal|woanders/, /Geheimnis|unter uns/, /Druck|Nach allem/, /Bild|Fotos/];
    const order = (t: string) => words.map((re) => t.search(re));
    const isPlan = (t: string) => {
      const o = order(t);
      return o.every((x) => x >= 0) && o.every((x, i) => i === 0 || x > o[i - 1]);
    };
    expect(isPlan('Lob, Geschenk, Kanal, Geheimnis, Druck, Bilder')).toBe(true);
    const table = NOTE_ORDER.map((n) => say(`zettel.${n}`)).join('\n');
    const texts = [...everything, table, ...HANDBOOK.map((h) => JSON.stringify(h)), ...ENCYCLOPEDIA.map((a) => JSON.stringify(a))];
    for (const t of texts) expect(isPlan(t), t.slice(0, 80)).toBe(false);
  });

  it('Nett ist kein Beweis, ein Gefühl reicht, Eltern sind nie die einzige Vertrauensperson', () => {
    expect(say('room.m8.langsam')).toContain('Nett sein ist kein Warnzeichen. Es beweist aber auch nicht, dass jemand es gut meint.');
    expect(say('room.m8.gefuehl')).toContain('Ein komisches Gefühl reicht');
    // Die Ausnahme nennt Eltern nur unter denen, die so ein Bild nicht geschickt bekommen sollen.
    for (const t of everything.filter((x) => x !== say('room.ausnahme'))) expect(t).not.toMatch(/\bEltern\b/);
  });

  it('Vertrauensperson als Problem, Drohung mit Bildern und die Reihenfolge der Schritte (Schutz-Review)', () => {
    for (const k of ['room.m8.regel', 'essentials.m8'] as const) expect(say(k), k).toContain('wenn du die Person magst oder sie zur Familie gehört');
    expect(say('essentials.m8')).toContain('Droht dir jemand mit Bildern?');
    const order = ['löschen den Chat nicht', 'Screenshots', 'Beratungsstelle', 'Polizei, melden', 'blockieren'].map((x) => say('weg.3').indexOf(x));
    expect(order.every((x, i) => x > (order[i - 1] ?? -1))).toBe(true);
    // Keine erfundene Fachherkunft: Keine Stelle hat an Karte oder Geschichte mitgewirkt.
    for (const t of everything) expect(t).not.toMatch(/Beratungsstelle (hat|nennt)/);
    expect(resolveText(mail.body, 'user')).toContain('haben wir uns dafür ausgedacht');
  });

  it('Handbuch: Drohung mit Bildern und „zu Hause nicht sicher“ stehen in „Im echten Leben“', () => {
    const life = HANDBOOK.find((h) => h.id === 'vertrauen')!.realLife!.join('\n');
    expect(life).toContain('Droht jemand mit Bildern?');
    expect(life).toMatch(/zu Hause/i);
    expect(findArticle('cybergrooming')).toBeDefined();
  });
});
