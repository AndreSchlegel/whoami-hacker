/** Mission 7 „Der Gruppenchat“: Umfang, Haltung und gleiche Schutztexte (add-mission-7-gruppenchat 5.1, 5.6). */
import { describe, expect, it } from 'vitest';
import { HANDBOOK } from './de/handbook';
import { findArticle } from './de/encyclopedia';
import { MAILS } from './de/mails';
import { M7_HINTS, M7_TEXTS } from './de/texts/m7';
import type { TextKey } from './de/texts';
import { resolveText } from '../logic/text';
import { words } from '../test/budget';
import { BLAME, messageKeys, say, sentences, STYLES, sum } from '../test/heikel';
import type { Style } from '../engine/types';

const KEYS = Object.keys(M7_TEXTS) as TextKey[];
/** Erscheint nur, wenn das Kind genau diese Möglichkeit anklickt (`fachstelle.md`, „nur nach Klick“). */
const CLICK = KEYS.filter((k) =>
  /^gruppe\.kicken\.(streit|mobbing)$|^gruppe\.referat\.(spass|mobbing)$|^gruppe\.klasse\.(spass|streit)$|^room\.m7\.regel\.(fehlt|zuviel|leer)$|^sam\.(nicht|stopp|warten|jule|raus)$|^room\.m7\.zeile\.(petrovic|vertretung|sam|kopf)$|^room\.m7\.aus\.|^room\.m7\.(text\.b\.nie|offen\.anders)$/.test(k),
);
const FRAME = KEYS.filter((k) => /^(warn|schutzkarte|essentials|folder|task|hint)\./.test(k));
const MANDATORY = KEYS.filter((k) => !CLICK.includes(k) && !FRAME.includes(k));
const mails = (style: Style) => ['m7-anfrage', 'm7-antwort'].flatMap((id) => [resolveText(MAILS[id as 'm7-anfrage'].body, style), MAILS[id as 'm7-anfrage'].action!.label]);
const mandatory = (style: Style) => [MAILS['m7-anfrage'].subject, MAILS['m7-anfrage'].permission!, ...mails(style), ...MANDATORY.map((k) => say(k, style))];
const everything = STYLES.flatMap((s) => [...KEYS.map((k) => say(k, s)), ...mandatory(s)]);

describe('Umfang (D13)', () => {
  it('Pflichttext höchstens 950 Wörter in admin (900 plus Schutztexte aus dem Review), nur nach Klick höchstens 330', () => {
    const n = STYLES.map((s) => sum(mandatory(s)));
    console.info(`Lesebudget Mission 7: Pflicht user/admin/root ${n.join('/')}, nur nach Klick ${sum(CLICK.map((k) => say(k)))}`);
    expect(CLICK).toHaveLength(24);
    expect(n[1]).toBeLessThanOrEqual(950);
    expect(sum(CLICK.map((k) => say(k)))).toBeLessThanOrEqual(330);
  });

  it('Vorwarnkarte höchstens 60, Lesetext höchstens 150 Wörter', () => {
    expect(words(say('schutzkarte.m7'))).toBeLessThanOrEqual(60);
    expect(words(say('essentials.m7'))).toBeLessThanOrEqual(150);
  });

  it('Chat: höchstens 3 Sätze, in user höchstens 2; Aufgaben höchstens 70 Zeichen, root 50; Handbuch höchstens 5 Sätze', () => {
    const msgs = messageKeys('m7');
    expect(msgs.length).toBe(6);
    for (const k of msgs) for (const s of STYLES) expect(sentences(say(k, s)), `${k} (${s})`).toBeLessThanOrEqual(s === 'user' ? 2 : 3);
    for (const k of KEYS.filter((x) => x.startsWith('task.'))) {
      for (const s of STYLES) expect(say(k, s).length, `${k} (${s})`).toBeLessThanOrEqual(s === 'root' ? 50 : 70);
    }
    expect(sentences(HANDBOOK.find((h) => h.id === 'mobbing-gruppen')!.short)).toBeLessThanOrEqual(5);
  });
});

describe('Haltung', () => {
  it('Schutztexte haben in allen drei Stilen denselben Wortlaut', () => {
    // Die Anleitung zum Regelrätsel ist kein Schutztext: user bekommt einen Bedienhinweis, root eine schwerere Frage.
    for (const k of KEYS.filter((x) => /^(schutzkarte|essentials|room|gruppe|sam|end|folder|hint)\./.test(x) && x !== 'room.m7.regel.info')) expect(new Set(STYLES.map((s) => say(k, s))).size, k).toBe(1);
  });

  it('keine Beschämung, kein „richtig“ oder „falsch“, „Petzen“ nur in „kein Petzen“', () => {
    for (const t of everything) {
      for (const re of BLAME) expect(t).not.toMatch(re);
      expect(t).not.toMatch(/\b(Richtig|Falsch)[!.]/);
    }
    expect('Das ist Petzen.').toMatch(BLAME[4]);
    expect('Das ist kein Petzen.').not.toMatch(BLAME[4]);
  });

  it('keine Definition von Mobbing nur mit „viele“ oder „mehrere“: Auch eine einzelne Person zählt', () => {
    const entry = HANDBOOK.find((h) => h.id === 'mobbing-gruppen')!;
    const article = findArticle('cybermobbing')!;
    expect(say('gruppe.klasse.mobbing')).toContain('Auch eine einzelne Person kann mobben.');
    expect(say('schutzkarte.m7')).toContain('auch bei nur einer Person');
    expect(say('essentials.m7')).toContain('auch bei nur einer Person');
    expect(entry.short).toContain('eine Person oder eine Gruppe');
    expect(JSON.stringify(article)).toMatch(/[Ee]ine (einzelne )?Person/);
    for (const t of [...everything, JSON.stringify(entry), JSON.stringify(article)]) expect(t).not.toMatch(/Mobbing (ist|heißt)[^.]*\b(mehrere|viele)\b/);
  });

  it('Eltern sind nie die einzige Vertrauensperson, Hilfe endet nicht nach dem ersten Versuch', () => {
    for (const t of everything) expect(t).not.toMatch(/(sag|zeig)\S* (es )?deinen Eltern/i);
    for (const k of ['schutzkarte.m7', 'essentials.m7', 'sam.zeigen', 'room.m7.text.c'] as const) expect(say(k)).toMatch(/der nächsten/);
  });

  it('die Lösungen der Tipps passen zur Oberfläche', () => {
    expect(Object.keys(M7_HINTS)).toEqual(['m7-regel', 'm7-leck']);
    expect(resolveText(M7_HINTS['m7-regel'][2], 'user')).toContain('Lass „Schimpfwort“ weg und kreuz „nur in eine Richtung“ an.');
    for (const [, steps] of Object.entries(M7_HINTS)) expect(steps).toHaveLength(3);
  });
});
