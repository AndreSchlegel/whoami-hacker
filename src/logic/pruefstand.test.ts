/** Prüfstand (Mission 6): Regeln, Geldweg, Probelauf und der Nachweis der Lösbarkeit aus design.md D18 auf den echten Daten. */
import { describe, expect, it } from 'vitest';
import {
  BETRAGSKARTEN,
  BETRAGSPLAETZE,
  GELD,
  HERKUNFT_KARTEN,
  LEISTUNGEN,
  lineById,
  MITSCHNITT,
  SAMMELBAR,
  UMFRAGE,
  VERMUTUNGEN,
  type LogKind,
  type LogLine,
  type Stellung,
  type Vermutung,
} from '../content/de/planino';
import { PROFIL_LOESUNG, SCHALTER_LOESUNG } from '../test/m6';
import { checkMoney, checkOrigin, checkPair, checkProfile, checkRefutation, checkSheet, checkTask, effectiveMarks, inWindow, lineShown, moneyPath, placeCard, runTest, slotsOf, triggerOf } from './pruefstand';

const items = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}:${v}`);
const START: Stellung = { mitteilungen: 2, standort: 2, kontakte: 1, hintergrund: 1, teilen: 1, mikrofon: 1 };
const L = (id: string) => lineById(id)!;
const nr = (ls: readonly LogLine[]) => ls.map((l) => Number(l.id.slice(1)));

describe('Plätze', () => {
  it('ein neuer Eintrag ersetzt den alten; bei zwei Einträgen gilt der letzte', () => {
    expect(placeCard(['a:1', 'b:2'], 'a', '3')).toEqual(['b:2', 'a:3']);
    expect(placeCard(['a:1', 'b:2'], 'a', null)).toEqual(['b:2']);
    expect(slotsOf(['a:1', 'a:2']).get('a')).toBe('2');
  });
});

describe('3.1 Profil, Irrtum, Herkunft, Prüfbogen', () => {
  it('Zeitfenster über Mitternacht', () => {
    expect(['21:00', '23:59', '00:00', '06:59'].every((t) => inWindow(t, 21, 7))).toBe(true);
    expect(['20:59', '07:39', '12:00'].some((t) => inWindow(t, 21, 7))).toBe(false);
  });

  it.each([
    ['wohnort', 'z07', 'z16', null],
    ['hobby', 'z04', 'z14', null],
    ['schlaf', 'z09', 'z18', null],
    ['hobby', 'z24', 'z27', 'pruef.fb.profil.zeit'], // Bahnhof 17:10 und 21:10
    ['wohnort', 'z24', 'z27', 'pruef.fb.profil.zeit'],
    ['hobby', 'z21', 'z25', 'pruef.fb.profil.zeit'], // Eisdiele 15:45 und 20:15
    ['wohnort', 'z21', 'z25', 'pruef.fb.profil.zeitKeine'],
    ['hobby', 'z07', 'z16', 'pruef.fb.profil.zeitKeine'],
    ['wohnort', 'z07', 'z27', 'pruef.fb.profil.ort'],
    ['wohnort', 'z07', 'z09', 'pruef.fb.profil.art'],
    ['schlaf', 'z08', 'z18', 'pruef.fb.profil.art'],
    ['schlaf', 'z07', 'z16', 'pruef.fb.profil.art'],
  ] as const)('%s mit %s und %s → %s, in beiden Reihenfolgen', (v, a, b, key) => {
    expect(checkPair(v, L(a), L(b))).toBe(key);
    expect(checkPair(v, L(b), L(a))).toBe(key);
  });

  it('Profil: leer, doppelte Zeile, vertauschte Belege, falsch', () => {
    expect(checkProfile([])).toMatchObject({ status: 'offen', notes: { length: 6 } });
    expect(checkProfile(items({ ...PROFIL_LOESUNG, hobby2: 'z04' }))).toEqual({ status: 'offen', notes: [{ key: 'pruef.fb.profil.doppelt', slot: 'hobby' }] });
    expect(checkProfile(items({ ...PROFIL_LOESUNG, hobby1: 'z14', hobby2: 'z04' })).status).toBe('ok');
    expect(checkProfile(items({ ...PROFIL_LOESUNG, hobby2: 'z24' }))).toEqual({ status: 'falsch', notes: [{ key: 'pruef.fb.profil.ort', slot: 'hobby' }] });
  });

  it('user: je Vermutung liegt ein Beleg vor, drei fehlen; admin und root legen sechs', () => {
    expect(checkTask('m6-profil', [], 'user').notes.map((n) => n.slot)).toEqual(['wohnort2', 'hobby2', 'schlaf2']);
    expect(checkTask('m6-profil', items({ wohnort2: 'z16', hobby2: 'z14', schlaf2: 'z18' }), 'user').status).toBe('ok');
    expect(effectiveMarks([], 'm6-profil', 'admin')).toEqual([]);
    // Ein falscher erster Beleg aus einem anderen Stil stört in user nicht.
    expect(checkTask('m6-profil', items({ wohnort1: 'z24', wohnort2: 'z16', hobby2: 'z14', schlaf2: 'z18' }), 'user').status).toBe('ok');
  });

  it('Irrtum: Zeile 8 oder 17 widerlegt „schläft schlecht“, sonst nichts', () => {
    const good = SAMMELBAR.filter((l) => checkRefutation([`schlaf:${l.id}`]).status === 'ok').map((l) => l.id);
    expect(good).toEqual(['z08', 'z17']);
    expect(checkRefutation(['schlaf:z09']).notes[0].key).toBe('pruef.fb.irrtum.zeile');
    expect(checkRefutation(['hobby:z08']).notes[0].key).toBe('pruef.fb.irrtum.vermutung');
    expect(checkRefutation([]).status).toBe('offen');
  });

  it('Herkunft und Prüfbogen', () => {
    expect(checkOrigin(items(HERKUNFT_KARTEN)).status).toBe('ok');
    expect(checkOrigin(items({ ...HERKUNFT_KARTEN, sport: 'nebenbei' }))).toEqual({ status: 'falsch', notes: [{ key: 'pruef.fb.herkunft', slot: 'sport' }] });
    expect(checkSheet(['aufhoeren:nacht', 'loeschen:mail']).status).toBe('ok');
    expect(checkSheet(['aufhoeren:mail', 'loeschen:nacht']).notes.map((n) => n.key)).toEqual(['pruef.fb.bogen.vertauscht', 'pruef.fb.bogen.vertauscht']);
    expect(checkSheet(['aufhoeren:sterne', 'loeschen:kostet']).notes.map((n) => n.key)).toEqual(['pruef.fb.bogen.sterne', 'pruef.fb.bogen.kostet']);
  });
});

describe('3.2 Geldweg', () => {
  const BETRAEGE = { kringel: '50', behaelt: '15', planino: '35', ohne: '14' };

  it('Beträge aus Menge, Preis und Anteil', () => {
    expect(moneyPath()).toEqual({ kringel: 50, behaelt: 15, planino: 35, ohne: 14 });
    const monat = moneyPath(GELD.monatAnzeigen);
    expect([monat.planino, monat.ohne]).toEqual([2_800, 1_120]);
    expect(monat.planino).toBeGreaterThan(GELD.monatKosten);
    expect(monat.ohne).toBeLessThan(GELD.monatKosten);
  });

  it('user nur Leistungen; admin und root auch Beträge; ein halb gefüllter Geldweg übersteht den Stilwechsel', () => {
    expect(checkMoney(items(LEISTUNGEN), 'user').status).toBe('ok');
    for (const st of ['admin', 'root'] as const) {
      expect(checkMoney(items(LEISTUNGEN), st)).toMatchObject({ status: 'offen', notes: { length: 4 } });
      expect(checkMoney(items({ ...BETRAEGE, ...LEISTUNGEN }), st).status).toBe('ok');
    }
    expect(checkMoney(items({ kringel: '20', ...LEISTUNGEN }), 'user').status).toBe('ok');
  });

  it('Rückmeldungen je Fehler', () => {
    const bad = (o: Record<string, string>) => checkMoney(items({ ...BETRAEGE, ...LEISTUNGEN, ...o }), 'admin').notes;
    expect(bad({ kringel: '20' })).toEqual([{ key: 'pruef.fb.geld.betrag', slot: 'kringel' }]);
    expect(bad({ ohne: '20' })).toEqual([{ key: 'pruef.fb.geld.ohne' }]);
    expect(bad({ 'kringel-wofuer': 'namen' })).toEqual([{ key: 'pruef.fb.geld.namen' }]);
    expect(bad({ 'planino-wofuer': 'aufmerksamkeit' })).toEqual([{ key: 'pruef.fb.geld.planino' }]);
    expect(bad({ 'kringel-wofuer': 'platz' })).toEqual([{ key: 'pruef.fb.geld.kringel' }]);
    expect(bad({ 'toni-gibt': 'platz' })).toEqual([{ key: 'pruef.fb.geld.toni' }]);
  });
});

/** Alle 144 Stellungen. */
const ALL: Stellung[] = [0, 1, 2].flatMap((mitteilungen) =>
  [0, 1, 2].flatMap((standort) =>
    [0, 1].flatMap((kontakte) => [0, 1].flatMap((hintergrund) => [0, 1].flatMap((teilen) => [0, 1].map((mikrofon) => ({ mitteilungen, standort, kontakte, hintergrund, teilen, mikrofon }))))),
  ),
);

describe('3.3 Probelauf', () => {
  // Bedingung je Tabellenzeile aus D7, unabhängig von der Umsetzung noch einmal aufgeschrieben.
  const ROWS: Array<[number[], (s: Stellung) => boolean]> = [
    [[1, 26, 2, 10, 19], () => true],
    [[5, 12, 22], (s) => !!s.hintergrund && s.mitteilungen !== 0],
    [[6, 13, 23], (s) => !!s.hintergrund && s.mitteilungen !== 0 && !!s.teilen],
    [[8, 17], (s) => !!s.hintergrund && s.mitteilungen === 2],
    [[9, 18], (s) => !!s.hintergrund && s.mitteilungen === 2 && !!s.teilen],
    [[3, 11, 20], (s) => s.standort !== 0],
    [[4, 7, 14, 16, 21, 24, 25, 27], (s) => s.standort === 2 && !!s.hintergrund],
    [[15], (s) => !!s.kontakte],
  ];
  it('die Tabelle deckt alle 27 Zeilen ab', () => expect(ROWS.flatMap((r) => r[0]).sort((a, b) => a - b)).toEqual(nr(MITSCHNITT)));
  it.each(ROWS)('Zeilen %j in allen 144 Stellungen', (lines, cond) => {
    for (const s of ALL) for (const n of lines) expect(lineShown(MITSCHNITT[n - 1], s), `${n} ${JSON.stringify(s)}`).toBe(cond(s));
  });

  const run = (patch: Partial<Stellung>, base = SCHALTER_LOESUNG) => {
    const r = runTest({ ...base, ...patch });
    return [r.met, r.leaking.length];
  };
  it('Start, alles aus, Standort beim Benutzen, nur Nutzung teilen, Lösung', () => {
    expect(run({}, START)).toEqual([2, 17]);
    expect(run({ mitteilungen: 0, hintergrund: 0 })).toEqual([5, 0]);
    expect(run({ standort: 1 })).toEqual([5, 3]);
    expect(run({ teilen: 1 })).toEqual([4, 3]);
    expect(run({})).toEqual([6, 0]);
    expect(nr(runTest(SCHALTER_LOESUNG).lines)).toEqual([1, 2, 5, 10, 12, 19, 22, 26]);
  });
});

describe('3.4 Nachweis aus D18', () => {
  it.each(VERMUTUNGEN)('%s: genau ein Paar von 351, beide Zeilen sammelbar', (v: Vermutung) => {
    const pairs: LogLine[][] = [];
    let n = 0;
    MITSCHNITT.forEach((a, i) => MITSCHNITT.slice(i + 1).forEach((b) => (n++, checkPair(v, a, b) === null && pairs.push([a, b]))));
    expect(n).toBe(351);
    expect(pairs.map(nr)).toEqual([{ wohnort: [7, 16], hobby: [4, 14], schlaf: [9, 18] }[v]]);
    expect(pairs[0].every((l) => l.card)).toBe(true);
  });

  it('genau eine von 120 Betragsbelegungen', () => {
    const perms = (xs: readonly string[], k: number): string[][] => (k === 0 ? [[]] : xs.flatMap((x) => perms(xs.filter((y) => y !== x), k - 1).map((r) => [x, ...r])));
    const all = perms(BETRAGSKARTEN, 4);
    expect(all).toHaveLength(120);
    const ok = all.filter((p) => checkMoney(items({ ...Object.fromEntries(BETRAGSPLAETZE.map((s, i) => [s, p[i]])), ...LEISTUNGEN }), 'admin').status === 'ok');
    expect(ok).toEqual([['50', '15', '35', '14']]);
  });

  it('genau eine von 144 Schalterstellungen', () => {
    expect(ALL).toHaveLength(144);
    expect(ALL.filter((s) => runTest(s).met === 6)).toEqual([SCHALTER_LOESUNG]);
  });

  it('jedes „Bildschirm an“ hat einen Auslöser in derselben Minute, auch im Probelauf', () => {
    const kinds: LogKind[] = ['schirm-abend', 'schirm-nacht'];
    const screens = MITSCHNITT.filter((l) => kinds.includes(l.kind));
    expect(nr(screens)).toEqual([6, 9, 13, 18, 23]);
    for (const l of screens) expect(triggerOf(l), l.id).toBeDefined();
    for (const s of ALL) for (const l of runTest(s).lines) if (kinds.includes(l.kind)) expect(lineShown(triggerOf(l)!, s)).toBe(true);
  });

  it('Umfrage: Straße und Tage treffen einzeln drei Zeilen, zusammen nur Zeile 3', () => {
    const home = L('z07').place;
    const days = `${L('z04').day}+${L('z14').day}`;
    expect(UMFRAGE.filter((r) => r.strasse === home)).toHaveLength(3);
    expect(UMFRAGE.filter((r) => r.tage === days)).toHaveLength(3);
    expect(UMFRAGE.flatMap((r, i) => (r.strasse === home && r.tage === days ? [i + 1] : []))).toEqual([3]);
  });
});
