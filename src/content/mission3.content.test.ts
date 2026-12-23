import { plainText } from '../logic/lexikon';
import { describe, expect, it } from 'vitest';
import type { FsNode, Style, TextDef } from '../engine/types';
import { fillParams, resolveText, ui } from '../logic/text';
import { findNode } from '../logic/fs';
import { BEATS } from './de/story';
import { HINTS, HINT_CHIPS, NO_HINT_PUZZLES, TEXTS, type TextKey } from './de/texts';
import { MAILS, SENT_MAIL } from './de/mails';
import { HANDBOOK } from './de/handbook';
import { REPORTS } from './de/reports';
import { RANK_INFO } from './de/ranks';
import { CLUES } from './de/clues';
import { UI, type UiKey } from './de/ui';
import { PAGE_URLS, SPEAKERS, TEAM, WORLD_PARAMS } from './de/world';
import { KISTE, KISTE_DEVICES, KISTE_NET, KISTE_PATHS, KISTE_ROOT } from './de/kiste';
import { HOSTS } from './de/agpc';
import { ALLOWED_HOSTS } from './de/encyclopedia/links';
import { directM3, playM3 } from '../test/m3';
import { rankOverlayTexts } from '../ui/Overlays';
import { managerText, terminalOutputs } from '../test/budget';

const STYLES: Style[] = ['user', 'admin', 'root'];
const say = (def: TextDef, style: Style = 'admin') => fillParams(plainText(resolveText(def, style)), { ...WORLD_PARAMS, name: 'Nova-Fuchs' });
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;

/** Alle Beats von Mission 3 und ihre Chat-Texte. */
const M3_BEATS = BEATS.slice(BEATS.findIndex((b) => b.id === 'm3-post'), BEATS.findIndex((b) => b.id === 'm4-post'));
const m3Effects = M3_BEATS.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const M3_MESSAGE_KEYS = [...new Set(m3Effects.flatMap((e) => (e.type === 'message' ? [e.textId] : [])))];
const GUEST_NAMES = KISTE_DEVICES.filter((d) => d.kind === 'guest').map((d) => d.name);

/**
 * Pflichttexte von Mission 3 im Stil admin auf dem Weg (c) ohne Challenge (design.md D12): Mail, Chat, Ausgaben auf dem
 * Lösungsweg, Handbuch „Ports“, Bericht, Check, Overlay.
 */
function mandatoryM3(): { part: string; text: string }[] {
  const states = playM3(directM3({ style: 'admin' }), { way: 'c' });
  const end = states.at(-1)!;
  const mail = MAILS['kiste-anfrage'];
  const kiste = REPORTS.kiste;
  const ports = HANDBOOK.find((h) => h.id === 'ports')!;
  // Anmelde-Vorlage zählt hier nicht (bekannt aus Mission 2, höchstens 60 Wörter, `test/budget.ts`).
  const outputs = terminalOutputs(end, { withLoginTemplate: false });
  const reportLabels = kiste.sections.flatMap((s) => [s.legend, ...s.options.filter((o) => !o.flag).map((o) => o.label)]);
  return [
    // Alle Tipps auf dem Pflichtweg zählen, nach derselben Regel wie der Mail-Tipp (Review S4).
    { part: 'Tipps', text: [say(TEXTS['tip.m3.chat']), say(TEXTS['tip.login.manager']), say(TEXTS['tip.m3.grenze'])].join(' ') },
    { part: 'Mail', text: [say(TEXTS['tip.m3.mail']), mail.subject, say(mail.body), mail.permission ?? '', mail.action?.label ?? ''].join(' ') },
    { part: 'Chat', text: end.messages.map((m) => [say(TEXTS[m.textId]), ...(m.choices ?? []).map((c) => say(TEXTS[`choice.${c}`]))].join(' ')).join(' ') },
    { part: 'Ausgaben', text: outputs.join(' ') },
    { part: 'Passwort-Manager', text: managerText('m3-kiste-netz', { known: true }) },
    { part: 'Handbuch Ports', text: [ports.title, ports.core, ports.short, ...ports.table!.head, ...ports.table!.rows.flat()].join(' ') },
    { part: 'Bericht', text: [say(TEXTS[kiste.recipient!]), ...reportLabels.map((k) => say(TEXTS[k])), say(TEXTS[kiste.done]), MAILS[kiste.replyMail!].subject, say(MAILS[kiste.replyMail!].body), UI['mail.compose.subject'], SENT_MAIL.subject.kiste, say(TEXTS['bericht.send'])].join(' ') },
    { part: 'Check', text: [UI['check.title'], ...kiste.checkTexts!.map((k) => say(TEXTS[k])), say(TEXTS[kiste.checkDone!]), UI['check.skip']].join(' ') },
    {
      part: 'Overlay',
      text: rankOverlayTexts(3).join(' '),
    },
  ];
}

describe('4.1 Lesebudget Mission 3 (Stil admin, Pflichtweg)', () => {
  it('höchstens 900 Wörter', () => {
    const parts = mandatoryM3().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.words, 0);
    console.info(`Lesebudget Mission 3 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
    // Fester Wert vor den Lexikon-Verweisen (add-lexikon-verweise, Task 1.1): Verweise ändern die Wortzahl nicht.
    // add-themen-einfuehrungen 1.9: Kartentitel „Kurz erklärt: Netzwerk“ (+3), Pixels Gruß ohne „Netze sind mein
    // Ding“ (−4, das sagt schon Nyx), daher 899. Gremium (Lernen 1): Banner „NAMEN WERDEN ÜBERSETZT“ (+1), dafür
    // DNS-Zeile ohne „Namen werden wieder übersetzt“ (−4), daher 896.
    // Gremium 23.12.2026: Missionsende mit Merkbildern statt Befehlsliste und Rückblick (−15), daher 881.
    // Paket Bilder: Die Portliste ist jetzt eine Tabelle und zählt mit, der Fließtext ist dafür kürzer (+1), daher 882.
    expect(total).toBe(882);
  });

  it('Nachrichten von Nyx, Pixel und Raptor: admin und root höchstens 3 Sätze, user höchstens 2', () => {
    for (const k of M3_MESSAGE_KEYS) {
      expect(sentences(say(TEXTS[k], 'admin')), `${k} (admin)`).toBeLessThanOrEqual(3);
      expect(sentences(say(TEXTS[k], 'user')), `${k} (user)`).toBeLessThanOrEqual(2);
      expect(sentences(say(TEXTS[k], 'root')), `${k} (root)`).toBeLessThanOrEqual(3);
    }
  });
});

describe('4.2 kiste.ts: Netz und Dateibaum', () => {
  it('eindeutige IDs, IPs und Namen; genau ein Ziel; genau ein antwortender DNS-Server neben dem eingetragenen', () => {
    expect(new Set(KISTE_DEVICES.map((d) => d.id)).size).toBe(KISTE_DEVICES.length);
    expect(new Set(KISTE_DEVICES.map((d) => d.ip)).size).toBe(KISTE_DEVICES.length);
    expect(new Set(KISTE_DEVICES.map((d) => d.name.toLowerCase())).size).toBe(KISTE_DEVICES.length);
    expect(KISTE_DEVICES.filter((d) => d.target).map((d) => d.id)).toEqual([KISTE.target]);
    const working = Object.entries(KISTE_NET.dnsServers).filter(([, v]) => v.works).map(([id]) => id);
    expect(working).toEqual([KISTE_NET.providerDns]);
    expect(KISTE_NET.dnsServers[KISTE_NET.initialDns].works).toBe(false);
  });

  it('nur ASCII-Namen, Ports eindeutig je Gerät, Eltern existieren, Positionen im Bild', () => {
    for (const d of KISTE_DEVICES) {
      expect(d.name, d.id).toMatch(/^[A-Za-z0-9.-]+$/);
      expect(new Set(d.ports.map((p) => p.port)).size, d.id).toBe(d.ports.length);
      if (d.parent) expect(KISTE_DEVICES.some((x) => x.id === d.parent), d.id).toBe(true);
      expect(d.pos.x).toBeGreaterThanOrEqual(0);
      expect(d.pos.x).toBeLessThanOrEqual(100);
      for (const p of d.ports) expect(TEXTS[p.meaning], `${d.id}:${p.port}`).toBeDefined();
      if (d.flagReason) expect(TEXTS[d.flagReason]).toBeDefined();
    }
  });

  it('Kartenlayout (Review S3): Positionen in 10–90 %, Knoten überlappen nicht (Breite ≤ 30 %, Zeilenabstand ≥ 9 %)', () => {
    for (const d of KISTE_DEVICES) {
      for (const v of [d.pos.x, d.pos.y]) {
        expect(v, d.id).toBeGreaterThanOrEqual(10);
        expect(v, d.id).toBeLessThanOrEqual(90);
      }
    }
    // Paarweise: entweder in verschiedenen Spalten (≥ 30 % auseinander, so breit ist ein Knoten höchstens) oder ≥ 9 % übereinander.
    for (const a of KISTE_DEVICES) {
      for (const b of KISTE_DEVICES) {
        if (a.id >= b.id) continue;
        const apart = Math.abs(a.pos.x - b.pos.x) >= 30 || Math.abs(a.pos.y - b.pos.y) >= 9;
        expect(apart, `${a.id} / ${b.id}`).toBe(true);
      }
    }
  });

  it('Dateibaum: ASCII, Lösungsdateien höchstens 5 Zeilen, Markierungen mit Quelle', () => {
    const walk = (n: FsNode, path: string, out: Array<[string, FsNode]>) => {
      for (const c of n.children ?? []) {
        out.push([`${path}/${c.name}`, c]);
        walk(c, `${path}/${c.name}`, out);
      }
      return out;
    };
    for (const [p, n] of walk(KISTE_ROOT, '', [])) {
      expect(n.name, p).toMatch(/^[A-Za-z0-9._-]+$/);
      if (n.lines) expect(n.lines.length, p).toBeLessThanOrEqual(5);
      for (const l of n.lines ?? []) {
        for (const m of l.marks ?? []) {
          expect(l.text).toContain(m.mark);
          expect(CLUES[m.clue].source).toBe(p.replace('/home/kiste', '~'));
        }
      }
    }
    expect(findNode(KISTE_ROOT, KISTE_PATHS.technik)).toBeDefined();
    expect(HOSTS['kiste-pc'].net).toBe(KISTE_NET);
  });
});

/** Alle Quelltexte in `src/content/de` ohne Tests. */
const CONTENT_SOURCES = import.meta.glob<string>(['/src/content/de/**/*.ts', '!/src/content/de/**/*.test.ts'], { query: '?raw', import: 'default', eager: true });

const RESERVED = [/^10\./, /^192\.0\.2\./, /^198\.51\.100\./, /^203\.0\.113\./];
/** Findet IPv4-Adressen und Namen mit Punkt, die nicht reserviert sind (design.md D10). */
function unreserved(text: string, checkNames: boolean): string[] {
  const bad: string[] = [];
  for (const ip of text.match(/(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.])/g) ?? []) if (!RESERVED.some((r) => r.test(ip))) bad.push(ip);
  if (checkNames) {
    // Objektschlüssel wie 'term.router.net': sind keine Namen.
    const values = text.replace(/'[^'\n]*'\s*:/g, '');
    for (const name of values.match(/(?<![\w.-])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|de|at|ch|io|info|eu)(?![\w.-])/g) ?? []) bad.push(name);
  }
  return bad;
}

describe('4.3 nur reservierte Adressen und Namen', () => {
  it('jede IPv4 reserviert; Namen enden auf .example oder .test (Lexikon-Links ausgenommen)', () => {
    const files = Object.entries(CONTENT_SOURCES);
    expect(files.length).toBeGreaterThan(20);
    for (const [file, src] of files) {
      // Lexikon und Elternseite: Nur die geprüften Link-Adressen (`url: '…'`) sind ausgenommen, nicht der Fließtext.
      const exempt = file.includes('/de/encyclopedia/') || file.endsWith('/de/adults.ts');
      const text = exempt ? src.replace(/url: '[^']*'/g, '').replace(/https:\/\/[^\s'"]+/g, '') : src;
      // Echte Beratungsstellen für Kinder dürfen überall stehen, weitere nur auf der Elternseite; Link-Whitelist: nur ihre eigenen Hosts.
      const help = ['nummergegenkummer.de', 'krisenchat.de'];
      const allowed = file.endsWith('/de/help.ts') ? [...help, 'juuuport.de'] : file.endsWith('/de/adults.ts') ? [...help, 'juuuport.de', 'jugendschutz.net', 'dejure.org', 'hilfe-portal-missbrauch.de', 'internet-beschwerdestelle.de'] : file.endsWith('/encyclopedia/links.ts') ? [...ALLOWED_HOSTS] : help;
      expect(unreserved(text, true).filter((n) => !allowed.includes(n)), file).toEqual([]);
    }
  });

  it('schlägt bei 8.8.8.8 oder example.com an', () => {
    expect(unreserved("const x = 'ping 8.8.8.8';", true)).toEqual(['8.8.8.8']);
    expect(unreserved("const x = 'example.com';", true)).toEqual(['example.com']);
    expect(unreserved("const x = 'kiste.example 10.0.0.1 192.0.2.53';", true)).toEqual([]);
  });

  it('alle Adressen der Kiste liegen in reservierten Bereichen, Namen mit Punkt sind Übungsnamen', () => {
    for (const d of KISTE_DEVICES) {
      expect(RESERVED.some((r) => r.test(d.ip)), d.ip).toBe(true);
      if (d.name.includes('.')) expect(d.name).toMatch(/\.(example|test)$/);
    }
    expect(PAGE_URLS['kiste-home']).toBe('kiste.example');
  });
});

describe('4.4 Mail kiste-anfrage', () => {
  const mail = MAILS['kiste-anfrage'];
  it('Gäste, andere Router-Einstellungen und Passwörter im Nicht-Erlaubt-Teil, DNS-Einstellung im Erlaubt-Teil', () => {
    const [allowed, forbidden] = mail.permission!.split('Nicht erlaubt:');
    expect(allowed).toContain('DNS-Einstellung');
    expect(forbidden).toContain('Geräte von Gästen');
    expect(forbidden).toContain('Andere Router-Einstellungen');
    expect(forbidden).toContain('Passwörter ausprobieren');
  });

  it('Wegangabe je Stil: user nennt Karte und kiste-pc, root nur den Scope', () => {
    expect(say(mail.body, 'user')).toMatch(/Netzwerkkarte/);
    expect(say(mail.body, 'user')).toMatch(/kiste-pc/);
    expect(say(mail.body, 'root')).not.toMatch(/Netzwerkkarte|kiste-pc/);
    expect(say(mail.body, 'root')).toMatch(/Scope/);
  });
});

describe('4.5 Texte: Pixel, Raptor, Erinnerung, Grenze', () => {
  const m3Keys = (Object.keys(TEXTS) as TextKey[]).filter((k) => /^(nyx\.m3|pixel\.m3|raptor\.m3|choice\.m3|bericht\.kiste|check\.kiste|port\.|map\.reason)/.test(k));
  const all = m3Keys.flatMap((k) => STYLES.map((st) => say(TEXTS[k], st)));

  it('keine Altersangaben', () => {
    for (const t of all) expect(t).not.toMatch(/\d+\s*Jahre|Jahre alt|jährig/);
  });

  it('Erinnerungs- und Ethik-Texte ohne „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“', () => {
    const keys = m3Keys.filter((k) => /memory|grenze|scan|einlenken|aushang|melden/.test(k));
    expect(keys.length).toBeGreaterThanOrEqual(8);
    for (const k of keys) for (const st of STYLES) expect(say(TEXTS[k], st), k).not.toMatch(/falsch|fehler|schlecht|enttäuscht|hättest/i);
  });

  it('Pixel und Raptor: Ich-Form, keine Fragen nach Wohnort, Schule, Alter, Fotos oder Kontakten, kein „sag niemandem“', () => {
    const keys = m3Keys.filter((k) => k.startsWith('pixel.') || k.startsWith('raptor.'));
    expect(keys.length).toBeGreaterThanOrEqual(5);
    for (const k of keys) {
      for (const st of STYLES) {
        const t = say(TEXTS[k], st);
        expect(t, k).not.toMatch(/wo wohnst|welche schule|wie alt|foto|telefonnummer|nummer|adresse von dir|sag niemandem|geheim/i);
        expect(t, k).not.toMatch(/\bPixel (ist|hat|macht)\b|\bRaptor (ist|hat|macht)\b/);
      }
    }
    expect(say(TEXTS['raptor.m3.einlenken'])).toMatch(/Kodex-Punkt 1/);
    // Reflexion statt Frage nach einem persönlichen Datum (Review Kann 10).
    for (const k of ['nyx.m3.aushang', 'nyx.m3.melden'] as TextKey[]) for (const st of STYLES) expect(say(TEXTS[k], st), k).toMatch(/ohne ihn hier zu nennen/);
  });

  it('Pixel trägt den Code aus TEAM; Nyx stellt Pixel mit Verweis auf die Teamseite vor', () => {
    expect(SPEAKERS.pixel.code).toBe(TEAM.find((t) => t.name === 'Pixel')!.code);
    for (const st of STYLES) expect(say(TEXTS['nyx.m3.pixel'], st)).toMatch(/Teamseite/);
  });

  it('Kamera entschärft: keine Spur von Zuschauer:innen, kein Bild', () => {
    for (const st of STYLES) expect(say(TEXTS['nyx.m3.cam'], st)).toMatch(/keine Spur, dass jemand zugeschaut hat/);
    for (const t of all) expect(t).not.toMatch(/gefilmt|beobachtet|Aufnahmen gesehen|Livebild/i);
  });

  it('jeder Textschlüssel der Beats existiert in allen Stilen', () => {
    for (const k of M3_MESSAGE_KEYS) for (const st of STYLES) expect(say(TEXTS[k], st).length, k).toBeGreaterThan(5);
  });
});

describe('4.6 Hinweise', () => {
  it.each(['where', 'ports', 'dns', 'report-kiste', 'weg'])('%s hat drei Stufen', (id) => {
    expect(HINTS[id]).toHaveLength(3);
  });

  it('H1 von ports verweist auf das Handbuch „Ports“; Chips für Terminal-Rätsel; Grenze ohne Stufen', () => {
    expect(say(HINTS.ports[0])).toMatch(/Handbuch unter „Ports“/);
    for (const id of ['where', 'ports', 'dns', 'weg']) expect(HINT_CHIPS[id]?.[3]?.length, id).toBeGreaterThan(0);
    expect(NO_HINT_PUZZLES['grenze-m3']).toBe('hint.grenze.m3');
  });
});

describe('4.7 Handbuch', () => {
  const entry = (id: string) => HANDBOOK.find((h) => h.id === id)!;
  it.each(['ip-router', 'ports', 'dns', 'scannen'])('%s: Kernsatz, Kurzfassung höchstens 5 Sätze', (id) => {
    const h = entry(id);
    expect(h.core.length).toBeGreaterThan(10);
    expect(sentences(h.short), id).toBeLessThanOrEqual(5);
  });

  it('Ports nennt 22, 23, 53, 80, 443, 445, 631 und unterscheidet 22/23', () => {
    const h = entry('ports');
    const row = (nr: string) => h.table!.rows.find(([n]) => n === nr);
    for (const p of ['22', '23', '53', '80', '443', '445', '631']) expect(row(p), p).toHaveLength(h.table!.head.length);
    expect(row('22')).toEqual(['22', 'Fernzugang', 'ja']);
    expect(row('23')).toEqual(['23', 'alter Fernzugang, sollte aus sein', 'nein']);
    // Die Zahlen stehen nur noch in der Tabelle, nicht zusätzlich im Fließtext.
    expect(h.short).not.toMatch(/\d/);
  });

  it('Scannen nur mit Erlaubnis: § 202a, § 202c, Übungsumgebungen, „Im echten Leben“', () => {
    const h = entry('scannen');
    const text = [h.short, h.deep].join(' ');
    expect(text).toContain('§ 202a');
    expect(text).toContain('§ 202c');
    expect(text).toMatch(/Übungsumgebungen/);
    expect(h.realLife?.length).toBeGreaterThan(0);
  });
});

describe('4.8 Bericht kiste', () => {
  const kiste = REPORTS.kiste;
  const opts = kiste.sections.flatMap((s) => s.options);
  it('Pflichtfunde, Ablenker und die Haltungsfrage', () => {
    expect(opts.filter((o) => o.kind === 'required').map((o) => o.id).sort()).toEqual(['cam', 'dns', 'gaestewlan', 'gemeinsam', 'kamera'].sort());
    expect(opts.filter((o) => o.kind === 'distractor').map((o) => o.id).sort()).toEqual(['drucker', 'musikbox', 'router'].sort());
    expect(opts.find((o) => o.id === 'selbst')).toMatchObject({ kind: 'stance' });
  });

  it('Einträge abhängig von Grenz-Wahl und Challenge', () => {
    expect(opts.filter((o) => o.flag).map((o) => o.flag).sort()).toEqual(['challenge.weg', 'm3.grenze.aushang', 'm3.grenze.melden']);
  });

  it('kein Eintrag nennt einen Gerätenamen von Gästen', () => {
    const texts = (Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('bericht.kiste') || k.startsWith('check.kiste')).flatMap((k) => STYLES.map((st) => say(TEXTS[k], st)));
    for (const t of texts) for (const g of GUEST_NAMES) expect(t).not.toContain(g);
  });
});

describe('4.9 Rang Flare', () => {
  it('RANK_INFO[3] mit Meilenstein „nach Mission 3“ und Freischaltungen', () => {
    expect(UI[RANK_INFO[3].milestone]).toMatch(/nach Mission 3/);
    expect(RANK_INFO[3].unlocks.join(' ')).toMatch(/Netzwerkkarte/);
  });
});

describe('4.10 Check für dich', () => {
  it('Brücke, Gerätename, WLAN-Liste nur ansehen, keine Scan-Apps mit Verweis aufs Handbuch', () => {
    const [bridge, name, wlan, apps] = REPORTS.kiste.checkTexts!.map((k) => say(TEXTS[k]));
    expect(bridge).toMatch(/Auftrag/);
    expect(name).toMatch(/Wie heißt dein Gerät/);
    expect(wlan).toMatch(/Nur ansehen/);
    expect(apps).toMatch(/Handbuch/);
  });
});

describe('4.13 Seite der Kiste', () => {
  it('Texte vorhanden, Adresse auf .example', () => {
    for (const k of ['site.kiste.title', 'site.kiste.text', 'site.kiste.notFound'] as UiKey[]) expect(ui(k).length).toBeGreaterThan(5);
    expect(PAGE_URLS['kiste-home']).toMatch(/\.example$/);
  });
});
