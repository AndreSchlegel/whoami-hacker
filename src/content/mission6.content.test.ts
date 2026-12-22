/** Inhalte von Mission 6: Daten, Satz- und Zeichengrenzen, Lesebudget, Handbuch und Lexikon (tasks.md 4.1 bis 4.6). */
import { describe, expect, it } from 'vitest';
import { beatsOf } from '../test/story';
import { managerText, say, terminalOutputs, words } from '../test/budget';
import { directM6, M6_INPUT, playM6 } from '../test/m6';
import type { Style, TextDef } from '../engine/types';
import { clueOf, EMPFEHLUNGEN, HERKUNFT, HERKUNFT_KARTEN, logText, MITSCHNITT, SAMMELBAR, SCHALTER_IDS, TEST_HANDY, VERMUTUNGEN, ZIELE } from './de/planino';
import { ENCYCLOPEDIA } from './de/encyclopedia';
import { CLUES } from './de/clues';
import { HANDBOOK } from './de/handbook';
import { HINTS, NO_HINT_PUZZLES, TEXTS } from './de/texts';
import { M6_HINTS, M6_TEXTS } from './de/texts/m6';
import { M6_UI } from './de/ui/m6';
import { MAILS } from './de/mails';
import { NET_COMMANDS } from '../logic/missionStart';
import { MISSIONS } from './de/missions';
import { UI } from './de/ui';

const STYLES: Style[] = ['user', 'admin', 'root'];
const TEXT = M6_TEXTS as Record<string, TextDef>;
const effects = beatsOf('m6').flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const MESSAGES = [...new Set(effects.flatMap((e) => (e.type === 'message' ? [e.textId as string] : [])))];
// Ein Satz endet auch vor dem schließenden Anführungszeichen; „Herr Nowak schreibt:“ zählt mit seinem ersten Satz.
const sentences = (s: string) => s.split(/(?<=[.!?][“‘]?)\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;

/** Alle Dateien auf dem test-handy mit Inhalt. */
interface Node {
  name: string;
  lines?: readonly { text: string }[];
  children?: readonly Node[];
}
const files = (n: Node): Node[] => [n, ...(n.children ?? []).flatMap(files)];
const FILES = files(TEST_HANDY.root as Node).filter((n) => n.lines);
const ALL = [
  ...STYLES.flatMap((st) => Object.values(TEXT).map((d) => say(d, st))),
  ...Object.values(M6_UI),
  ...FILES.flatMap((f) => f.lines!.map((l) => l.text)),
  ...Object.entries(MAILS).filter(([k]) => k.startsWith('planino')).flatMap(([, m]) => [m.from, m.subject, say(m.body), m.permission ?? '']),
].join('\n');

describe('4.2 Daten auf dem test-handy', () => {
  it('nur reservierte Adressen und Namen', () => {
    const ips = ALL.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g)!;
    expect(ips.length).toBeGreaterThan(0);
    for (const ip of ips) expect(ip).toMatch(/^203\.0\.113\.\d+$/);
    for (const host of ALL.match(/\b[a-z0-9-]+\.(?:example|de|com|org|net|io|app)\b/g) ?? []) expect(host).toMatch(/\.example$/);
    expect(ALL).not.toMatch(/https?:/);
  });

  it('der Mitschnitt hat 27 Zeilen, zwölf davon sind sammelbar und stehen als Karten in der Pinnwand-Gruppe von Mission 6', () => {
    expect(MITSCHNITT).toHaveLength(27);
    expect(SAMMELBAR).toHaveLength(12);
    for (const l of SAMMELBAR) expect(CLUES[clueOf(l.id)].mission, l.id).toBe('m6');
    expect(Object.values(CLUES).filter((c) => c.mission === 'm6')).toHaveLength(12);
  });

  it('jeder Filter hat höchstens 20 Treffer; der Ort geht nur an eine Adresse', () => {
    const hits = (q: string) => MITSCHNITT.filter((l) => logText(l).includes(q));
    const counts = Object.fromEntries(['203.0.113.66', '203.0.113.10', 'Ort', 'Lindenweg', 'Bildschirm', 'Kontakte', '03:12'].map((q) => [q, hits(q).length]));
    expect(counts).toEqual({ '203.0.113.66': 16, '203.0.113.10': 9, Ort: 11, Lindenweg: 2, Bildschirm: 5, Kontakte: 1, '03:12': 2 });
    expect(new Set(hits('Ort').map((l) => logText(l).match(/203[\d.]+/)![0]))).toEqual(new Set(['203.0.113.66']));
  });
});

describe('4.3 Texte', () => {
  it.each(MESSAGES)('%s: user höchstens zwei, admin und root höchstens drei Sätze', (k) => {
    const def = TEXT[k];
    expect(def, k).toBeDefined();
    expect(sentences(say(def, 'user'))).toBeLessThanOrEqual(2);
    for (const st of ['admin', 'root'] as const) expect(sentences(say(def, st)), st).toBeLessThanOrEqual(3);
  });

  it('Aufgaben höchstens 70 Zeichen, in root 50', () => {
    const tasks = Object.keys(TEXT).filter((k) => k.startsWith('task.'));
    expect(tasks).toHaveLength(11);
    for (const k of tasks) for (const st of STYLES) expect(say(TEXT[k], st).length, `${k} ${st}`).toBeLessThanOrEqual(st === 'root' ? 50 : 70);
  });

  it('je drei Hinweisstufen; die Wahl hat keine und nennt keine App', () => {
    expect(Object.keys(M6_HINTS)).toEqual(['login-test-handy', 'm6-ort', 'm6-profil', 'm6-irrtum', 'm6-herkunft', 'm6-geldweg', 'm6-schalter', 'm6-bogen']);
    for (const h of Object.values(M6_HINTS)) expect(h).toHaveLength(3);
    expect(NO_HINT_PUZZLES['m6-wahl']).toBe('hint.wahl.m6');
    expect(HINTS['m6-wahl']).toBeUndefined();
    expect(say(TEXT['hint.wahl.m6'])).not.toMatch(/Planino|Stundenfix|Offenplan/);
  });

  it('Geldweg: Stufe 2 nennt „von je 10 gehen 7“ und nicht alle Beträge; user kommt ohne Rechnung aus', () => {
    const step = (i: number, st: Style) => say(M6_HINTS['m6-geldweg'][i], st);
    expect(step(1, 'admin')).toMatch(/Von je 10 gehen 7/);
    expect(step(1, 'admin')).not.toMatch(/15|35|14/);
    for (const i of [0, 1, 2]) expect(step(i, 'user')).not.toMatch(/\d/);
  });

  it('kein Löschversprechen, kein Geldwert für ein Kind, keine Altersgrenze im Chat', () => {
    const chat = MESSAGES.flatMap((k) => STYLES.map((st) => say(TEXT[k], st))).join(' ');
    expect(chat).not.toMatch(/\b1[36]\b Jahre|unter 1[36]/);
    expect(ALL).not.toMatch(/(wird|werden) (sofort |sicher |garantiert )?gelöscht\./);
    expect(ALL).not.toMatch(/(du bist|Toni ist|ein Kind ist) .{0,20}Euro wert/i);
  });
});

/** Pflichttexte im Stil admin (design.md D17). Freiwilliges zählt nicht: Steckbriefe, Aushang, „Ohne Namen“, Hinweise, Rückmeldungen, eigenes Handy. */
function mandatory(app: (typeof EMPFEHLUNGEN)[number]) {
  const end = playM6(directM6({ style: 'admin' }), { app }).at(-1)!;
  const T = (k: string) => say(TEXT[k]);
  const U = (...ks: (keyof typeof M6_UI)[]) => ks.map((k) => M6_UI[k]).join(' ');
  const mail = MAILS['planino-anfrage'];
  const folge = MAILS[`planino-folge-${app}`];
  const spuren = HANDBOOK.find((h) => h.id === 'datenspuren')!;
  return [
    { part: 'Tipps', text: [T('tip.m6.mail'), say(TEXTS['tip.login.manager']), T('tip.m6.pruefstand')].join(' ') },
    { part: 'Mail', text: [mail.subject, say(mail.body), mail.permission, mail.action!.label].join(' ') },
    {
      part: 'Chat',
      text: end.messages
        .filter((m) => !m.textId.startsWith('pixel.m6.umfrage'))
        .map((m) => [T(m.textId), ...(m.choices ?? []).map((c) => T(`choice.${c}`))].join(' '))
        .join(' '),
    },
    { part: 'Passwort-Manager', text: managerText('m6-test-handy', { known: true }) },
    { part: 'Dateien', text: terminalOutputs(end, { withLoginTemplate: false }).join(' ') },
    {
      part: 'Prüfstand',
      text: [
        U('pruef.profil.titel', 'pruef.profil.wohnort', 'pruef.profil.hobby', 'pruef.profil.schlaf', 'pruef.irrtum.titel', 'pruef.irrtum.sammeln', 'pruef.irrtum.weil', 'pruef.herkunft.titel'),
        ...HERKUNFT.map((h) => M6_UI[`pruef.herkunft.${h}`]),
        ...(Object.keys(HERKUNFT_KARTEN) as (keyof typeof HERKUNFT_KARTEN)[]).map((k) => M6_UI[`pruef.karte.${k}`]),
        U('pruef.geld.beispiel', 'pruef.geld.kringel', 'pruef.geld.behaelt', 'pruef.geld.planino', 'pruef.geld.toni', 'pruef.geld.ohne', 'pruef.geld.werbeplaetze', 'pruef.geld.platz', 'pruef.geld.aufmerksamkeit', 'pruef.geld.namen'),
        ...SCHALTER_IDS.map((s) => M6_UI[`pruef.schalter.${s}`]),
        ...ZIELE.map((z) => M6_UI[`pruef.ziel.${z}`]),
        U('pruef.probelauf', 'hack.m6', 'pruef.mikrofon'),
        U('pruef.bogen.geld', 'pruef.bogen.geld.antwort', 'pruef.bogen.wissen', 'pruef.bogen.wissen.antwort', 'pruef.bogen.aufhoeren', 'pruef.bogen.loeschen'),
        U('pruef.bogen.karte.nacht', 'pruef.bogen.karte.mail', 'pruef.bogen.karte.sterne', 'pruef.bogen.karte.kostet'),
      ].join(' '),
    },
    { part: 'Handbuch', text: [spuren.title, spuren.core, spuren.short].join(' ') },
    { part: 'Wahl', text: EMPFEHLUNGEN.map((e) => T(`choice.m6-wahl-${e}`)).join(' ') },
    { part: 'Folge', text: [folge.subject, say(folge.body), folge.action!.label].join(' ') },
    { part: 'Abschluss', text: [T('end.m6.title'), T('end.m6.recap'), UI['exportOverlay.title'], UI['exportOverlay.text'], UI['end.pause'], UI['end.back']].join(' ') },
  ];
}

describe('4.4 Lesebudget (Stil admin, Pflichtweg)', () => {
  it.each(EMPFEHLUNGEN)('Empfehlung %s: höchstens 900 Wörter', (app) => {
    const parts = mandatory(app).map((p) => ({ part: p.part, n: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.n, 0);
    console.info(`Lesebudget Mission 6 (admin, ${app}): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.n}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
  });

  it('der kurze Weg im Terminal nutzt drei Filter und fünf Dateien', () => {
    const inputs = Object.values(M6_INPUT).flat();
    expect(inputs.filter((i) => i.startsWith('grep'))).toHaveLength(3);
    expect(inputs.filter((i) => i.startsWith('cat'))).toHaveLength(5);
  });

  it.each(STYLES)('Herrn Nowaks Satz kommt im Stil %s auf jedem Weg und nennt die fehlende Zustimmung', (style) => {
    for (const app of EMPFEHLUNGEN) {
      const end = playM6(directM6({ style }), { app }).at(-1)!;
      expect(end.messages.map((m) => m.textId)).toContain('nyx.m6.nowak');
    }
    const t = say(TEXT['nyx.m6.nowak'], style);
    expect(t).toMatch(/strengere Regeln/);
    expect(t).toMatch(/meist/);
    expect(t).toMatch(/nicht danach gefragt/);
    expect(t).toMatch(/nicht in Ordnung/);
  });
});

describe('4.6 Handbuch und Lexikon', () => {
  const hb = (id: string) => {
    const h = HANDBOOK.find((x) => x.id === id)!;
    return JSON.stringify(h);
  };
  it('Geldfrage: Werbung, Spenden, öffentliche Mittel, Freiwillige; Altersgrenze nur mit Land, „meist“ und Prüfdatum', () => {
    for (const re of [/Werbeplätze/, /Spenden/, /Steuern/, /Freiwillige/, /Auskunft|fragen, was/, /Manches darf oder muss sie behalten/]) expect(hb('gratis-geld')).toMatch(re);
    expect(hb('gratis-geld')).toMatch(/In Deutschland müssen unter 16 meist .*Einwilligung.*geprüft am 22\.12\.2026/);
    for (const id of ['datenspuren', 'app-check']) expect(hb(id)).not.toMatch(/\b1[36]\b/);
  });

  it('App-Prüfung: Ablehnen ist erlaubt, Vertrauensperson, Verantwortung der Firmen', () => {
    expect(hb('app-check')).toMatch(/Alle akzeptieren/);
    expect(hb('app-check')).toMatch(/Ablehnen/);
    expect(hb('app-check')).toMatch(/erwachsenen Person, der du vertraust/);
    expect(hb('app-check')).toMatch(/Fair bauen müssen es die Firmen/);
  });

  it('Lexikon: ohne Planino, mit Datenhandel, Bezahlen schützt nicht allein, Wikipedia durch Spenden', () => {
    const a = JSON.stringify(ENCYCLOPEDIA.find((x) => x.id === 'daten-werbung'));
    expect(a).not.toMatch(/Planino|Glanzwerbung|Kringel|test-handy/);
    for (const re of [/Werbeplätze/, /mit Daten handeln/, /nicht automatisch geschützt/, /Wikipedia .*Spenden/]) expect(a).toMatch(re);
  });
});

describe('4.7 Mission 6 in der Auswahl', () => {
  it('Startprofil ohne Prüfstand, ohne Netz- und Krypto-Befehle', () => {
    const { start } = MISSIONS.find((m) => m.id === 'm6')!;
    expect(start!.rank).toBe(4);
    expect([...start!.apps].sort()).toEqual(['handbook', 'mail', 'pwmanager', 'terminal']);
    expect(start!.commands.filter((c) => [...NET_COMMANDS, 'pruefsumme'].includes(c))).toEqual([]);
  });
  it('jede Vermutung hat eine Beschriftung ohne echte Person', () => {
    expect(VERMUTUNGEN).toHaveLength(3);
    expect(say(MAILS['planino-anfrage'].body)).toMatch(/Toni Test gibt es nicht/);
  });
});
