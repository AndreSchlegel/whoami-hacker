/** Engine zu Mission 6: Karten legen, Prüfen, Probelauf, Wahl und Spielstand (tasks.md 2.1 bis 2.3). */
import { describe, expect, it } from 'vitest';
import { BOGEN, EMPFEHLUNGEN, HERKUNFT_KARTEN, M6, wahlEvent, type M6Task } from '../content/de/planino';
import { settingsOf } from '../logic/pruefstand';
import { act6, choose6, directM6, fails6, M6_STEPS, PROFIL_LOESUNG, SCHALTER_LOESUNG, setSwitches, solve6 } from '../test/m6';
import { DIALS, MARK_TASKS } from '../content/de/registers';
import { exportCode, importCode, normalize, serialize } from './persistence';
import type { GameState, Style } from './types';

const NOW = 5;
const S = M6_STEPS;
const upTo = (n: number, style: Style = 'admin') => [S.accept, S.login, S.ort, S.profil, S.irrtum, S.herkunft, S.geldweg, S.schalter, S.bogen].slice(0, n).reduce<GameState>((s, f) => f(s), directM6({ style }));
const place = (s: GameState, task: string, slot: string, card: string | null) => act6(s, { type: 'pruefPlace', task: task as M6Task, slot, card });
const check = (s: GameState, task: M6Task) => act6(s, { type: 'pruefCheck', task });

describe('2.1 Belegen und Stellen', () => {
  const s = upTo(3);
  it('ersetzt den alten Eintrag desselben Platzes und leert ihn', () => {
    let x = place(place(place(s, 'm6-profil', 'wohnort1', 'z24'), 'm6-profil', 'hobby1', 'z04'), 'm6-profil', 'wohnort1', 'z07');
    expect(x.marks['m6-profil']).toEqual(['hobby1:z04', 'wohnort1:z07']);
    x = place(x, 'm6-profil', 'hobby1', null);
    expect(x.marks['m6-profil']).toEqual(['wohnort1:z07']);
  });

  it.each([
    ['unbekannte Karte', 'm6-profil', 'wohnort1', 'z99'],
    ['nicht sammelbare Zeile', 'm6-profil', 'wohnort1', 'z01'],
    ['unbekannter Platz', 'm6-profil', 'wohnort3', 'z07'],
    ['__proto__ als Platz', 'm6-profil', '__proto__', 'z07'],
    ['__proto__ als Aufgabe', '__proto__', 'wohnort1', 'z07'],
    ['noch nicht offene Aufgabe', 'm6-geldweg', 'kringel', '50'],
  ])('%s ändert nichts', (_n, task, slot, card) => expect(place(s, task, slot, card)).toBe(s));

  it('Schalter nur innerhalb der Grenzen', () => {
    const x = upTo(7);
    expect(act6(x, { type: 'setDial', dial: 'm6-kontakte', value: 2 })).toBe(x);
    expect(act6(x, { type: 'setDial', dial: 'm6-standort', value: -1 })).toBe(x);
    expect(act6(x, { type: 'setDial', dial: 'm6-standort', value: 1 }).dials).toEqual({ 'm6-standort': 1 });
  });

  it('Register nach D13', () => {
    expect(Object.entries(MARK_TASKS).filter(([k]) => k.startsWith('m6-')).map(([k, d]) => [k, d.max])).toEqual([['m6-profil', 6], ['m6-irrtum', 1], ['m6-herkunft', 4], ['m6-geldweg', 7], ['m6-bogen', 2]]);
    expect(Object.fromEntries(Object.entries(DIALS).filter(([k]) => k.startsWith('m6-')).map(([k, d]) => [k, d.start]))).toEqual({ 'm6-mitteilungen': 2, 'm6-standort': 2, 'm6-kontakte': 1, 'm6-hintergrund': 1, 'm6-teilen': 1, 'm6-mikrofon': 1 });
  });
});

describe('2.2 Prüfen, Probelauf, Wahl', () => {
  it('unvollständig zählt nie, vollständig falsch genau einmal, richtig meldet das Ereignis', () => {
    let s = upTo(3);
    expect(fails6(check(s, 'm6-profil'))).toBe(0);
    s = solve6(s, 'm6-profil', { ...PROFIL_LOESUNG, hobby2: 'z24' });
    expect(fails6(s)).toBe(1);
    expect(s.flags).not.toContain(M6.profil);
    s = solve6(s, 'm6-profil', { hobby2: 'z14' });
    expect(s.flags).toContain(M6.profil);
    // Gelöst bleibt gelöst: weder Umlegen noch noch einmal prüfen.
    expect(place(s, 'm6-profil', 'hobby2', 'z24')).toBe(s);
    expect(check(s, 'm6-profil')).toBe(s);
  });

  it('user: Die vorgelegten Belege werden mitgespeichert, der Stilwechsel danach zeigt ein volles Profil', () => {
    expect(solve6(upTo(3, 'user'), 'm6-profil', { wohnort2: 'z16', hobby2: 'z14', schlaf2: 'z18' }).marks['m6-profil']).toHaveLength(6);
  });

  it.each([
    ['m6-irrtum', 4, { hobby: 'z08' }, { schlaf: 'z17' }],
    ['m6-herkunft', 5, { ...HERKUNFT_KARTEN, klasse: 'vermutet' }, HERKUNFT_KARTEN],
    ['m6-bogen', 8, { aufhoeren: 'mail', loeschen: 'nacht' }, BOGEN],
  ] as Array<[M6Task, number, Record<string, string>, Record<string, string>]>)('%s: falsch zählt, richtig löst', (task, steps, wrong, right) => {
    const s = solve6(upTo(steps), task, wrong);
    expect(fails6(s)).toBe(1);
    expect(solve6(s, task, right).flags).toContain(`m6.${task.slice(3)}.ok`);
  });

  it('falsche Antwort auf Pixels Frage zählt; danach sind nur die übrigen Antworten offen', () => {
    let s = choose6(upTo(2), 'm6-ort-planino');
    expect(fails6(s)).toBe(1);
    expect(s.messages.at(-1)!.choices).toEqual(['m6-ort-glanzwerbung', 'm6-ort-zeit']);
    s = choose6(s, 'm6-ort-zeit');
    expect(fails6(s)).toBe(2);
    expect(s.messages.at(-1)!.choices).toEqual(['m6-ort-glanzwerbung']);
  });

  it('Probelauf zählt nie, braucht die Anmeldung und löst nur mit allen sechs Zielen', () => {
    let s = act6(upTo(7), { type: 'probelauf' });
    expect(fails6(s)).toBe(0);
    expect(s.flags).toContain(M6.probelauf);
    expect(s.flags).not.toContain(M6.abfluss);
    s = setSwitches(s, SCHALTER_LOESUNG);
    const out = S.logout(s);
    expect(act6(out, { type: 'probelauf' })).toBe(out);
    expect(act6(s, { type: 'probelauf' }).flags).toContain(M6.abfluss);
  });

  it('Wahl: erst nach dem Prüfbogen, nur eine, nie ein Fehlversuch', () => {
    const early = upTo(8);
    expect(act6(early, { type: 'pruefWahl', app: 'planino' })).toBe(early);
    const s = S.wahl(upTo(9), 'offenplan');
    expect(fails6(s)).toBe(0);
    expect(EMPFEHLUNGEN.filter((e) => s.flags.includes(wahlEvent(e)))).toEqual(['offenplan']);
    expect(S.wahl(s, 'planino')).toBe(s);
  });
});

describe('2.3 Speichern', () => {
  it('Rundlauf: Zuordnungen, Schalter und Ansicht nach dem Neuladen', async () => {
    const s = act6(place(place(upTo(6), 'm6-geldweg', 'kringel', '20'), 'm6-geldweg', 'kringel', '50'), { type: 'setDial', dial: 'm6-standort', value: 0 });
    const back = await importCode(await exportCode(s), NOW);
    expect(back.marks['m6-geldweg']).toEqual(['kringel:50']);
    expect(settingsOf(back)).toEqual({ mitteilungen: 2, standort: 0, kontakte: 1, hintergrund: 1, teilen: 1, mikrofon: 1 });
    expect(back.apps).toContain('pruefstand');
    expect(back.remote?.host).toBe('test-handy');
  });

  it('zwei Einträge für einen Platz: Der letzte gilt', () => {
    const s = normalize({ ...serialize(upTo(8)), marks: { 'm6-bogen': ['aufhoeren:sterne', 'aufhoeren:nacht'] } }, NOW);
    expect(place(s, 'm6-bogen', 'loeschen', 'mail').marks['m6-bogen']).toEqual(['aufhoeren:nacht', 'loeschen:mail']);
  });

  it('ein Stand der Version 12 ohne Einträge zu Mission 6 bleibt gültig', () => {
    expect(settingsOf(normalize({ ...serialize(directM6()), marks: {}, dials: {} }, NOW))).toMatchObject({ standort: 2 });
  });
});
