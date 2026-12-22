/** Übungsraum: Jede Textzeile gehört der Reihe nach zu einer Kennung, sonst stünde eine Beschriftung am falschen Knopf. */
import { describe, expect, it } from 'vitest';
import { ANSWERS, CARD_LINES, FEATURES, GREETING_A, GREETING_B, GROUPS, HELPERS, LOG_LINES, NOTE_ORDER, SAM_OPTIONS, SECRETS, SIGNS, SORT_GROUPS, SWITCHES } from './de/uebungsraum';
import { TEXTS, type TextKey } from './de/texts';
import { MARK_TASKS } from './de/registers';
import { say, STYLES } from '../test/heikel';

const lines = (key: TextKey) => say(key).split('\n');

describe('Zeilen und Kennungen', () => {
  it.each([
    ['room.m7.merkmale', [...FEATURES, 'testen'], ['Schimpfwort', 'viele', 'Richtung', 'immer', 'testen']],
    ['room.m7.optionen', SAM_OPTIONS, ['Robin', 'zeigen', 'Nicht', 'Stopp', 'Abwarten', 'Jule', 'verlassen']],
    ['room.m7.schalter', SWITCHES, ['Petrovic', 'Eingang', 'Gruppe', 'Vertretung']],
    ['room.m7.log1', LOG_LINES, ['Testmeldung', 'Petrovic', 'Vertretung', 'Sam', 'Gruppe']],
    ['room.m8.namen', SIGNS, ['Kanal', 'Bilder', 'Druck', 'Geheimnis', 'Geschenk', 'Schmeicheln']],
    ['room.m8.saetze', CARD_LINES, ['schuld', 'Gefühl', 'aufhören', 'Geheimnisse', 'Freund', 'nächste']],
  ] as const)('%s', (key, ids, marks) => {
    expect(lines(key)).toHaveLength(ids.length);
    lines(key).forEach((l, i) => expect(l, ids[i]).toContain(marks[i]));
  });

  it('Antworten, Begrüßungstext, Personen und Rückmeldungen sind vollständig', () => {
    expect(lines('room.m7.frage')[1].split(' · ')).toHaveLength(ANSWERS.length);
    expect([lines('room.m7.text.a').length, lines('room.m7.text.b').length]).toEqual([GREETING_A, GREETING_B]);
    expect(lines('weg.2')).toHaveLength(2);
    expect(lines('weg.2')[1].split(' · ')).toHaveLength(HELPERS.length);
    const keys = [
      ...GROUPS.map((g) => g.text),
      ...SORT_GROUPS.flatMap((g) => ANSWERS.map((a) => `gruppe.${g}.${a}`)),
      ...SAM_OPTIONS.map((o) => `sam.${o}`),
      ...LOG_LINES.map((l) => `room.m7.zeile.${l}`),
      ...SWITCHES.map((s) => `room.m7.aus.${s}`),
      ...HELPERS.map((h) => `weg.2.${h}`),
    ];
    for (const k of keys) expect(Object.hasOwn(TEXTS, k), k).toBe(true);
    for (const k of [...NOTE_ORDER.map((n) => `zettel.${n}`), ...SECRETS.map((x) => `geheimnis.${x}`)]) expect(lines(k as TextKey), k).toHaveLength(2);
    expect([...NOTE_ORDER].sort()).toEqual([...SIGNS].sort());
  });

  it('Mehrzeilige Texte haben in jedem Stil gleich viele Zeilen', () => {
    for (const k of Object.keys(TEXTS).filter((x) => /^(room|gruppe|sam|zettel|geheimnis|weg)\./.test(x)) as TextKey[])
      expect(new Set(STYLES.map((s) => say(k, s).split('\n').length)).size, k).toBe(1);
  });

  it('Register: kein Freitext, Kennungen nur aus den festen Listen', () => {
    const own = Object.keys(MARK_TASKS).filter((k) => /^m[78]-/.test(k));
    expect(own.sort()).toEqual(['m7-filter', 'm7-gruppen', 'm7-meldung', 'm7-merkmale', 'm7-regel', 'm7-sam', 'm7-zeilen', 'm8-geheimnis', 'm8-karte', 'm8-vergleich', 'm8-weg', 'm8-zettel']);
  });
});
