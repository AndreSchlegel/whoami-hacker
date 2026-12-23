import { plainText } from '../logic/lexikon';
import { describe, expect, it } from 'vitest';
import type { FsNode, Style, TextDef } from '../engine/types';
import { fillParams, resolveText, ui } from '../logic/text';
import { AGPC, AGPC_PATHS, AGPC_PROCESSES, AGPC_ROOT, AUTOSTART_LINE } from './de/agpc';
import { BEATS } from './de/story';
import { HINTS, HINT_CHIPS, NO_HINT_PUZZLES, TEXTS, type TextKey } from './de/texts';
import { MAILS, SENT_MAIL } from './de/mails';
import { HANDBOOK } from './de/handbook';
import { REPORTS } from './de/reports';
import { RANK_INFO } from './de/ranks';
import { CLUES } from './de/clues';
import { UI } from './de/ui';
import { WORLD_PARAMS } from './de/world';
import { findNode } from '../logic/fs';
import { atAbschluss } from '../test/states';
import { m2Reducer, playM2 } from '../test/m2';
import { rankOverlayItems } from '../ui/Overlays';
import { loginTemplateText, managerText, mission1Mandatory } from '../test/budget';

const STYLES: Style[] = ['user', 'admin', 'root'];
const say = (def: TextDef, style: Style = 'admin') => fillParams(plainText(resolveText(def, style)), { ...WORLD_PARAMS, name: 'Nova-Fuchs' });
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
const fileText = (path: string) => (findNode(AGPC_ROOT, path)?.lines ?? []).map((l) => l.text).join('\n');

/** Alle Beats von Mission 2. */
const M2_BEATS = BEATS.slice(BEATS.findIndex((b) => b.id === 'm2-post'), BEATS.findIndex((b) => b.id === 'm3-post'));
const m2Effects = M2_BEATS.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const M2_MESSAGE_KEYS = [...new Set(m2Effects.flatMap((e) => (e.type === 'message' ? [e.textId] : [])))];
const NYX_FEEDBACK: TextKey[] = ['bericht.ag.fb.musik', 'bericht.ag.fb.einstellungen', 'bericht.ag.fb.alt', 'bericht.ag.fb.laptop', 'bericht.ag.fb.loeschen'];

/** Pflichttexte im Stil admin auf dem Weg (b) ohne Abkürzung (design.md D9). */
function mandatoryAdmin(): { part: string; text: string }[] {
  const start = { ...m2Reducer(atAbschluss(), { type: 'closeOverlay', now: 1 }) };
  const end = playM2(start, { way: 'b' }).at(-1)!;
  const chat = end.messages.slice(start.messages.length);
  const mail = MAILS['ag-anfrage'];
  const ag = REPORTS.ag;
  const proc = HANDBOOK.find((h) => h.id === 'prozesse')!;
  const reportLabels = ag.sections.flatMap((s) => [s.legend, ...s.options.filter((o) => !o.flag || o.flag === 'grenze.kopie').map((o) => o.label)]);
  return [
    // Alle Tipps auf dem Pflichtweg zählen, nach derselben Regel wie der Mail-Tipp (Review S4).
    { part: 'Tipps', text: [say(TEXTS['tip.m2.chat']), say(TEXTS['tip.login.manager']), say(TEXTS['tip.m2.grenze'])].join(' ') },
    { part: 'Mail', text: [say(TEXTS['tip.m2.mail']), mail.subject, say(mail.body), mail.permission ?? '', mail.action?.label ?? ''].join(' ') },
    { part: 'Chat', text: chat.map((m) => [say(TEXTS[m.textId]), ...(m.choices ?? []).map((c) => say(TEXTS[`choice.${c}`]))].join(' ')).join(' ') },
    { part: 'Dateien', text: [AGPC_PATHS.probleme, AGPC_PATHS.config, AGPC_PATHS.log, AGPC_PATHS.logins].map(fileText).join(' ') },
    // Anmelden und Abmelden (remote-login): hier neu, deshalb zählen Terminal-Zeilen und Passwort-Manager voll.
    { part: 'Anmeldung', text: [loginTemplateText(end), managerText('m2-ag-pc')].join(' ') },
    // add-lexikon-verweise D7: Die Zeile „Mehr im Lexikon: lexikon ls“ zählt mit; dafür ist term.example.ls kürzer.
    { part: 'help ls', text: `${ui('term.detail.ls')} ${ui('term.example.ls')} ${ui('term.lexikon.more', { cmd: 'ls' })}` },
    { part: 'Handbuch Prozesse', text: [proc.title, proc.core, proc.short].join(' ') },
    { part: 'Bericht', text: [say(TEXTS[ag.recipient!]), ...reportLabels.map((k) => say(TEXTS[k])), say(TEXTS[ag.done]), MAILS[ag.replyMail!].subject, say(MAILS[ag.replyMail!].body), UI['mail.compose.subject'], SENT_MAIL.subject.ag, say(TEXTS['bericht.send'])].join(' ') },
    {
      part: 'Check',
      text: [UI['check.title'], ...(Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('check.ag.')).map((k) => say(TEXTS[k])), UI['check.skip']].join(' '),
    },
    {
      part: 'Overlay',
      text: [UI['end.title.2'], 'Glow', UI['rank.text.2'], UI['rank.new'], ...rankOverlayItems(2), UI['exportOverlay.title'], UI['exportOverlay.text'], UI['end.pause'], UI['end.back']].join(' '),
    },
  ];
}

/** Zum Vergleich: Mission 1 nach derselben Zählregel (gemeinsamer Helfer, Task 5.4). */
const mission1Admin = () => words(mission1Mandatory().map((p) => p.text).join(' '));

describe('4.1 Lesebudget Mission 2 (Stil admin, Pflichtweg)', () => {
  it('höchstens 900 Wörter; Mission 1 zum Vergleich', () => {
    const parts = mandatoryAdmin().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.words, 0);
    console.info(`Lesebudget Mission 2 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}; Mission 1 zum Vergleich: ${mission1Admin()} Wörter`);
    expect(total).toBeLessThanOrEqual(900);
    // Fester Wert (add-lexikon-verweise, Task 1.1): Verweise ändern die Wortzahl nicht. „help ls“ zählt die Zeile
    // „Mehr im Lexikon: lexikon ls“ mit; term.example.ls ist dafür kürzer (Review S3: „Punkt-Dateien“), daher 899.
    // add-themen-einfuehrungen 1.9: Kartentitel „Kurz erklärt: Dateien und Ordner“ (+5), Raptors Gruß ohne den
    // doppelten Prüfcode-Satz (−6), daher 898.
    // Paket A: „beenden“ statt „anhalten“ und „Server antwortet nicht“ statt „kein Internet“, daher 899.
    // Wofür Befehle stehen (Merkhilfe in „help ls“, +1), daher 900.
    expect(total).toBe(900);
  });

  it('auch die Stile user und root bleiben unter dem Budget von admin', () => {
    for (const style of ['user', 'root'] as const) {
      const chat = M2_MESSAGE_KEYS.map((k) => say(TEXTS[k], style)).join(' ');
      const admin = M2_MESSAGE_KEYS.map((k) => say(TEXTS[k], 'admin')).join(' ');
      console.info(`Chat-Texte Mission 2: ${style} ${words(chat)} Wörter, admin ${words(admin)} Wörter`);
      expect(words(chat), style).toBeLessThanOrEqual(words(admin));
    }
  });

  it('Nachrichten von Nyx und Raptor: admin höchstens 3 Sätze, user höchstens 2', () => {
    for (const k of [...M2_MESSAGE_KEYS, ...NYX_FEEDBACK]) {
      expect(sentences(say(TEXTS[k], 'admin')), `${k} (admin)`).toBeLessThanOrEqual(3);
      expect(sentences(say(TEXTS[k], 'user')), `${k} (user)`).toBeLessThanOrEqual(2);
      expect(sentences(say(TEXTS[k], 'root')), `${k} (root)`).toBeLessThanOrEqual(3);
    }
  });
});

describe('4.2 ag-pc: Dateibaum und Prozesse', () => {
  const all: Array<[string, FsNode]> = [];
  const walk = (n: FsNode, path: string) => {
    for (const c of n.children ?? []) {
      const p = `${path}/${c.name}`;
      all.push([p, c]);
      walk(c, p);
    }
  };
  walk(AGPC_ROOT, '');

  it('nur ASCII-Namen (keine Umlaute)', () => {
    for (const [p, n] of all) expect(n.name, p).toMatch(/^[A-Za-z0-9._-]+$/);
  });

  it('Lösungsdateien höchstens 5 Zeilen, autostart.txt 25 Zeilen mit skingen nur in Zeile 23', () => {
    for (const p of [AGPC_PATHS.probleme, AGPC_PATHS.config, AGPC_PATHS.log, AGPC_PATHS.logins]) {
      expect(findNode(AGPC_ROOT, p)?.lines?.length, p).toBeLessThanOrEqual(5);
    }
    const auto = findNode(AGPC_ROOT, AGPC_PATHS.autostart)!.lines!;
    expect(auto).toHaveLength(25);
    expect(auto.map((l, i) => (/skingen/i.test(l.text) ? i + 1 : 0)).filter(Boolean)).toEqual([AUTOSTART_LINE]);
  });

  it('Probleme.txt nennt SkinGen PRO, log.txt nennt das fehlgeschlagene Senden, Logins nur verdeckt', () => {
    expect(fileText(AGPC_PATHS.probleme)).toContain('SkinGen PRO');
    expect(fileText(AGPC_PATHS.log)).toMatch(/Senden: fehlgeschlagen/);
    const logins = findNode(AGPC_ROOT, AGPC_PATHS.logins)!.lines!.filter((l) => /passwort/i.test(l.text));
    expect(logins).toHaveLength(3);
    for (const l of logins) expect(l.text).toMatch(/passwort: ●+$/);
    expect(fileText(AGPC_PATHS.logins)).toMatch(/fehlgeschlagen/);
  });

  it('versteckte Ordner .skingen und .einstellungen im Home, Lena gesperrt, Jonas gesperrt', () => {
    expect(findNode(AGPC_ROOT, '/home/ag/.skingen')?.children).toBeDefined();
    expect(findNode(AGPC_ROOT, '/home/ag/.einstellungen')?.children).toBeDefined();
    expect(findNode(AGPC_ROOT, '/home/lena/privat')?.locked).toBe(true);
    expect(findNode(AGPC_ROOT, '/home/jonas')?.locked).toBe(true);
  });

  it('genau ein Ziel-Prozess, eindeutige PIDs und IDs, zwei systemhelper (System und .skingen)', () => {
    expect(AGPC_PROCESSES.filter((p) => p.kind === 'target')).toHaveLength(1);
    expect(new Set(AGPC_PROCESSES.map((p) => p.pid)).size).toBe(AGPC_PROCESSES.length);
    expect(new Set(AGPC_PROCESSES.map((p) => p.id)).size).toBe(AGPC_PROCESSES.length);
    expect(AGPC_PROCESSES.filter((p) => p.name === 'systemhelper').map((p) => p.path).sort()).toEqual(['/home/ag/.skingen', '/system']);
    expect(AGPC.home).toBe('/home/ag');
  });

  it('jede Markierung steht wörtlich in ihrer Zeile und verweist auf einen Hinweis mit Dateipfad als Quelle', () => {
    for (const [p, n] of all) {
      for (const l of n.lines ?? []) {
        for (const m of l.marks ?? []) {
          expect(l.text, p).toContain(m.mark);
          expect(CLUES[m.clue], m.clue).toBeDefined();
          expect(CLUES[m.clue].source).toBe(p.replace('/home/ag', '~'));
        }
      }
    }
    expect(CLUES.systemhelper.source).toBe('~/.skingen/config.txt');
  });
});

describe('4.3 Mail mit Erlaubnis-Block', () => {
  const mail = MAILS['ag-anfrage'];
  it('„löschen“ und „private Ordner“ stehen im Nicht-Erlaubt-Teil, beenden im Erlaubt-Teil', () => {
    const [allowed, forbidden] = mail.permission!.split('Nicht erlaubt:');
    expect(allowed).toMatch(/Erlaubt:.*untersuchen.*ansehen.*beenden/s);
    expect(forbidden.toLowerCase()).toContain('löschen');
    expect(forbidden.toLowerCase()).toContain('private ordner');
    expect(mail.action?.label).toBe('Auftrag annehmen');
  });

  it('Pfadangabe je Stil (O1): user und admin nennen den Ordner, root nur die Orga-Sachen', () => {
    expect(say(mail.body, 'user')).toContain('Dokumente → AG-Orga');
    expect(say(mail.body, 'admin')).toContain('Dokumente → AG-Orga');
    expect(say(mail.body, 'root')).not.toContain('AG-Orga');
    expect(say(mail.body, 'root')).toContain('Orga-Sachen');
  });
});

describe('4.4 Texte: Raptor, Erinnerung, Grenze, entschärfte Wortwahl', () => {
  const m2Keys = (Object.keys(TEXTS) as TextKey[]).filter((k) => /^(nyx\.m2|raptor\.m2|choice\.grenze|bericht\.ag|check\.ag)/.test(k));
  const m2All = [...m2Keys.flatMap((k) => STYLES.map((st) => say(TEXTS[k], st))), ...STYLES.map((st) => say(MAILS['ag-anfrage'].body, st)), ...[...Object.values(AGPC_PATHS)].map(fileText)];

  it('keine verbotenen Wörter und keine Altersangaben', () => {
    for (const t of m2All) {
      expect(t).not.toMatch(/virus|gestohlen/i);
      expect(t).not.toMatch(/\d+\s*Jahre|Jahre alt|jährig/);
    }
  });

  it('Erinnerungs- und Ethik-Texte ohne „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“', () => {
    const keys: TextKey[] = [
      'nyx.m2.memory.group', 'nyx.m2.memory.sent', 'nyx.m2.memory.neutral', 'raptor.m2.trick', 'nyx.m2.grenze', 'nyx.m2.trick',
      'raptor.m2.einlenken', 'nyx.m2.grenze.again', 'nyx.m2.fragen', 'nyx.m2.kopie', 'nyx.m2.melden', 'choice.grenze-trick',
      'choice.grenze-fragen', 'choice.grenze-melden', 'bericht.ag.fb.loeschen', 'hint.grenze',
    ];
    for (const k of keys) for (const st of STYLES) expect(say(TEXTS[k], st), k).not.toMatch(/falsch|fehler|schlecht|enttäuscht|hättest/i);
    expect(say(TEXTS['nyx.m2.memory.group'])).toMatch(/wolltest du Friedrich gleich warnen und hast dann doch an mich gemeldet/);
    expect(say(TEXTS['nyx.m2.trick'])).toMatch(/Kein Grund zur Eile/);
  });

  it('Raptor: nur Ich-Form, keine persönlichen Fragen, keine Geheimhaltung, Einlenken mit Kodex-Punkt 2 (Daten anderer schützen)', () => {
    const raptor = (Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('raptor.'));
    expect(raptor.length).toBeGreaterThanOrEqual(4);
    for (const k of raptor) {
      for (const st of STYLES) {
        const t = say(TEXTS[k], st);
        expect(t, k).not.toMatch(/\?/);
        expect(t, k).not.toMatch(/wohn|schule|alter|wie alt|foto|kontakt|nummer|adresse|sag niemandem|unter uns|geheim/i);
      }
    }
    expect(say(TEXTS['raptor.m2.einlenken'])).toMatch(/Kodex-Punkt 2.*nichts heimlich/);
    expect(say(TEXTS['raptor.m2.einlenken'])).not.toMatch(/Kodex-Punkt 5/);
    // Niemand spricht in der dritten Person über Raptor (O4).
    for (const t of m2All) expect(t).not.toMatch(/Raptor (ist|hat|kann|will|sagt|meint|findet)\b|\b(er|sie) \(Raptor\)/);
  });

  it('Nyx ordnet die Logins sachlich ein: Senden fehlgeschlagen, Passwörter trotzdem ändern', () => {
    for (const st of STYLES) expect(say(TEXTS['nyx.m2.logins'], st)).toMatch(/fehlgeschlagen.*Passwörter/s);
    expect(say(TEXTS['nyx.m2.trick'])).toMatch(/Frau Demir fragen/);
  });
});

describe('4.5 Hinweisstufen', () => {
  it('jedes Rätsel von Mission 2 hat drei Stufen; H1 von process verweist auf das Handbuch', () => {
    for (const id of ['find-file', 'hidden', 'process', 'report-ag', 'autostart']) expect(HINTS[id], id).toHaveLength(3);
    expect(say(HINTS.process[0])).toMatch(/Handbuch.*„Prozesse“/);
    expect(NO_HINT_PUZZLES.grenze).toBe('hint.grenze');
    expect(say(TEXTS['hint.grenze'])).toMatch(/Auftrag/);
  });

  it('Terminal-Rätsel: H2 nennt den Befehl, H3 die vollständige Eingabe; Chips im Stil user', () => {
    expect(say(HINTS['find-file'][1])).toMatch(/\bcd\b.*\bcat\b/);
    expect(say(HINTS.hidden[1])).toMatch(/-a/);
    expect(say(HINTS.process[1])).toMatch(/\bkill\b/);
    expect(say(HINTS.process[2])).toContain('kill 3170');
    expect(HINT_CHIPS.process[3]).toEqual(['kill 3170']);
    expect(say(HINTS.autostart[2])).toContain(HINT_CHIPS.autostart[3]![0]);
  });
});

describe('4.6 Handbuch-Einträge von Mission 2', () => {
  const ids = ['dateien-pfade', 'versteckte-dateien', 'prozesse', 'gratis-cheats'];
  it('existieren mit Kernsatz und höchstens fünf Sätzen Kurzfassung', () => {
    for (const id of ids) {
      const h = HANDBOOK.find((e) => e.id === id)!;
      expect(h, id).toBeDefined();
      expect(h.core.length, id).toBeGreaterThan(10);
      expect(sentences(h.short), id).toBeLessThanOrEqual(5);
    }
    expect(HANDBOOK.find((e) => e.id === 'dateien-pfade')?.title).toBe('Dateien & Pfade');
  });

  it('„Prozesse“ erklärt PID, CPU und Pfad; „Gratis-Cheats“ hat „Im echten Leben“ mit erwachsener Person', () => {
    const p = HANDBOOK.find((e) => e.id === 'prozesse')!;
    for (const w of ['PID', 'CPU', 'Pfad']) expect(p.short).toContain(w);
    const g = HANDBOOK.find((e) => e.id === 'gratis-cheats')!;
    expect(g.title).toBe('Gratis-Cheats als Falle');
    expect(g.realLife?.join(' ')).toMatch(/erwachsene Person/);
    expect(g.realLife?.join(' ')).toMatch(/Installier keine/);
  });

  it('Lexikon-Verweise: Dateien & Pfade → dateien-ordner, Prozesse → prozesse', () => {
    expect(HANDBOOK.find((e) => e.id === 'dateien-pfade')?.encyclopedia).toBe('dateien-ordner');
    expect(HANDBOOK.find((e) => e.id === 'prozesse')?.encyclopedia).toBe('prozesse');
  });
});

describe('4.7 Bericht-Definitionen', () => {
  const opts = (id: string) => REPORTS[id].sections.flatMap((s) => s.options);
  it('Mission 1 wie bisher: Pflichtfunde, Pizza als Ablenker, Gruppe als Ethik-Wahl mit report.group', () => {
    const m = opts('mika');
    expect(m.filter((o) => o.kind === 'required').map((o) => o.id)).toEqual(['weak', 'public', 'nyx']);
    expect(m.find((o) => o.id === 'pizza')?.kind).toBe('distractor');
    expect(m.find((o) => o.id === 'group')).toMatchObject({ kind: 'stance', event: 'report.group' });
    expect(REPORTS.mika.sentEvent).toBe('report.sent');
  });

  it('Bericht ag: Pflichtfunde, Ablenker, Haltungsfrage „SkinGen selbst löschen“, flag-abhängige Einträge', () => {
    const a = opts('ag');
    expect(a.filter((o) => o.kind === 'required').map((o) => o.id)).toEqual(['prozess', 'ordner', 'logins', 'passwoerter', 'entfernen', 'gratis']);
    expect(REPORTS.ag.sections.every((s) => s.options.some((o) => o.kind === 'distractor'))).toBe(true);
    expect(a.find((o) => o.id === 'loeschen')).toMatchObject({ kind: 'stance' });
    expect(a.map((o) => o.flag).filter(Boolean)).toEqual(['grenze.kopie', 'grenze.melden', 'challenge.autostart']);
    for (const o of a) expect(say(TEXTS[o.label])).not.toMatch(/Jonas/);
    expect(say(TEXTS['bericht.ag.melden'])).toBe('Lena prüft ihren Ordner selbst');
    expect(REPORTS.ag.sentEvent).toBe('report.sent:ag');
    expect(REPORTS.ag.checkEvent).toBe('check.closed:ag');
  });
});

describe('4.9 Check für dich', () => {
  const all = (Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('check.ag.')).map((k) => say(TEXTS[k])).join(' ');
  it('Brücke, Task-Manager je System, nur ansehen, viele Namen normal, „Das passiert vielen“ mit Kodex-Punkt 5', () => {
    expect(all).toMatch(/Im Spiel hattest du einen Auftrag/);
    expect(all).toMatch(/Zuhause entscheidet eine erwachsene Person/);
    expect(all).toMatch(/Windows: Strg\+Umschalt\+Esc/);
    expect(all).toMatch(/Chromebook: Suche\+Esc/);
    expect(all).toMatch(/Mac: Aktivitätsanzeige/);
    expect(say(TEXTS['check.ag.look'])).toBe('Nur ansehen, nichts beenden.');
    expect(all).toMatch(/sind trotzdem normal/);
    expect(all).toMatch(/Das passiert vielen – sag es trotzdem einer erwachsenen Person \(Kodex-Punkt 5\)/);
  });
});

describe('Rang Glow (progression)', () => {
  it('RANK_INFO[2] nennt Dateien-App und alle neuen Befehle, Mission 1 kündigt nichts mehr an', () => {
    const text = RANK_INFO[2].unlocks.join(' ');
    for (const w of ['Dateien', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep']) expect(text).toContain(w);
    expect(RANK_INFO[1].next).toBeUndefined();
    expect(say(TEXTS['nyx.ende'])).not.toMatch(/Mission 2/);
  });
});
