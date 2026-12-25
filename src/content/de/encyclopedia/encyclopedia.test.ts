import { describe, expect, it } from 'vitest';
import { HANDBOOK } from '../handbook';
import { ENCYCLOPEDIA, ENCYCLOPEDIA_BLOCKS, findArticle, normalize, searchArticles } from './index';
import { isAllowedLink } from './links';
import { findSpoilers, SPOILER_TOKENS, spoilerPattern } from './spoilers';
import type { EncyclopediaArticle } from './types';
import { BLOCKED_COMMANDS } from '../../../logic/terminal';
import { resolveTarget } from '../../../logic/lexikon';
import { KISTE_SOLUTION_MARKERS } from '../kiste';
import { UEBERGABE_SOLUTION_MARKERS } from '../uebergabe';

/** Alle Fließtexte eines Artikels (ohne Stichwörter und Linktitel). */
const prose = (a: EncyclopediaArticle) => [a.title, a.core, a.short, a.deep, ...a.realLife, ...(a.terms ?? []).flatMap((t) => [t.title, t.text])].join('\n');
/** Alles, was angezeigt wird. */
const allText = (a: EncyclopediaArticle) =>
  [prose(a), ...a.keywords, ...(a.terms ?? []).flatMap((t) => t.keywords), ...a.links.flatMap((l) => [l.label, l.source, l.url])].join('\n');

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);

describe('Lexikon: Typ und Liste', () => {
  it('ein Beispielartikel erfüllt den Typ', () => {
    const sample: EncyclopediaArticle = {
      id: 'beispiel',
      title: 'Beispiel',
      block: 'system',
      keywords: ['Test'],
      core: 'Kernsatz.',
      short: 'Kurz.',
      deep: 'Tief.',
      realLife: ['Tipp.'],
      links: [{ url: 'https://klexikon.zum.de/wiki/Computer', label: 'Computer', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-12' }],
    };
    expect(sample.block).toBe('system');
  });

  it('enthält die 11 Artikel aus dem Change, die 2 aus Mission 3, den aus Mission 4, den zur Anmeldung, je einen zu Mission 5 bis 8 und die 2 aus Mission 9', () => {
    expect(ENCYCLOPEDIA.map((a) => a.id).sort()).toEqual(
      [
        'osint',
        'terminal',
        'betriebssystem',
        'dateien-ordner',
        'prozesse',
        'netzwerk-internet',
        'ip-dns',
        'passwoerter',
        'verschluesselung',
        'phishing-social-engineering',
        'ethik-recht',
        'ports-dienste',
        'wlan-heimnetz',
        'hashes-pruefsummen',
        'passwort-manager-fernzugriff',
        'feeds-empfehlungen',
        'daten-werbung',
        'cybermobbing',
        'cybergrooming',
        'online-spiele',
        'programmieren',
      ].sort(),
    );
  });
});

describe('Lexikon: Aufbau der Artikel', () => {
  it('IDs sind eindeutig und kebab-case', () => {
    const ids = ENCYCLOPEDIA.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('jeder Themenblock hat mindestens einen Artikel', () => {
    for (const b of ENCYCLOPEDIA_BLOCKS) expect(ENCYCLOPEDIA.some((a) => a.block === b.id), b.id).toBe(true);
  });

  describe.each(ENCYCLOPEDIA.map((a) => [a.id, a] as const))('%s', (_, a) => {
    it('hat Titel, Kernsatz, Vertiefung und Stichwörter', () => {
      expect(a.title.trim()).not.toBe('');
      expect(a.core.trim()).not.toBe('');
      expect(a.deep.trim()).not.toBe('');
      expect(a.keywords.length).toBeGreaterThan(0);
      for (const k of a.keywords) expect(k.trim()).not.toBe('');
    });

    it('Kurzfassung hat 80–150 Wörter und keinen Satz über 20 Wörtern', () => {
      const n = words(a.short).length;
      expect(n).toBeGreaterThanOrEqual(80);
      expect(n).toBeLessThanOrEqual(150);
      for (const s of sentences(a.short)) expect(words(s).length, s).toBeLessThanOrEqual(20);
    });

    it('„Im echten Leben“ ist nicht leer', () => {
      expect(a.realLife.length).toBeGreaterThan(0);
    });

    it('hat 2–4 erlaubte Links mit Prüfdatum, Quelle und Zielgruppe', () => {
      expect(a.links.length).toBeGreaterThanOrEqual(2);
      expect(a.links.length).toBeLessThanOrEqual(4);
      for (const l of a.links) {
        expect(isAllowedLink(l.url), l.url).toBe(true);
        expect(l.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(Number.isNaN(Date.parse(l.checkedAt)), l.checkedAt).toBe(false);
        expect(l.label.trim()).not.toBe('');
        expect(l.source.trim()).not.toBe('');
        expect(['kinder', 'jugendliche', 'erwachsene']).toContain(l.audience);
      }
      expect(new Set(a.links.map((l) => l.url)).size).toBe(a.links.length);
    });

    it('verweist nur auf existierende Handbuch-Einträge', () => {
      for (const id of a.handbook ?? []) expect(HANDBOOK.map((e) => e.id), id).toContain(id);
    });
  });
});

describe('Lexikon: Handbuch-Verknüpfung', () => {
  it('Handbuch-Einträge verweisen nur auf existierende Artikel', () => {
    for (const e of HANDBOOK) if (e.encyclopedia) expect(resolveTarget(e.encyclopedia), e.id).toBeDefined();
  });

  it('Passwörter und OSINT sind in beide Richtungen verknüpft', () => {
    for (const id of ['passwoerter', 'osint']) {
      expect(HANDBOOK.find((e) => e.id === id)?.encyclopedia).toBe(id);
      expect(findArticle(id)?.handbook).toContain(id);
    }
  });
});

describe('Lexikon: Suche', () => {
  it('normalisiert Umlaute und Groß-/Kleinschreibung', () => {
    expect(normalize('Verschlüsselung Größe ÖL')).toBe('verschluesselung groesse oel');
  });

  it('„verschluesselung“ findet „Verschlüsselung“', () => {
    expect(searchArticles('verschluesselung').map((a) => a.id)).toContain('verschluesselung');
  });

  it('findet über Stichwörter', () => {
    expect(searchArticles('2fa').map((a) => a.id)).toEqual(['passwoerter']);
  });

  it('leere Suche liefert alle, Unsinn keinen Artikel', () => {
    expect(searchArticles('  ')).toHaveLength(ENCYCLOPEDIA.length);
    expect(searchArticles('xyzzy')).toHaveLength(0);
  });
});

describe('Lexikon: Spoiler (D7)', () => {
  it('kein Artikel enthält ein Lösungs-Token', () => {
    for (const a of ENCYCLOPEDIA) expect(findSpoilers(allText(a)), a.id).toEqual([]);
  });

  it('jedes Token schlägt an, wenn es (als Wort) im Text steht', () => {
    for (const tok of SPOILER_TOKENS) expect(findSpoilers(`Hier steht ${tok} mitten im Satz.`), tok).toContain(tok);
  });

  it('ein absichtlich eingefügtes Passwort lässt den Test fehlschlagen', () => {
    const a = { ...ENCYCLOPEDIA[0], short: `${ENCYCLOPEDIA[0].short} Kruemel2014` };
    expect(findSpoilers(allText(a))).toContain('Kruemel2014');
    expect(findSpoilers('Das Passwort war Krümel2014.').length).toBeGreaterThan(0);
  });

  it('Wortgrenzen: „Einstellungen“, „Kilo“, „Kilogramm“ und „Skill“ lösen nichts aus', () => {
    expect(findSpoilers('Öffne die Einstellungen. Ein Kilo Mehl, zwei Kilogramm Zucker, ein Skill.')).toEqual([]);
    expect(spoilerPattern('.einstellungen').test(normalize('Ordner .einstellungen'))).toBe(true);
    expect(spoilerPattern('kill').test('mit kill beenden')).toBe(true);
    expect(spoilerPattern('kill').test('killer')).toBe(false);
  });
});

/** Angriffs-Wortliste (D7): jede Fundstelle braucht eine begründete Ausnahme. */
const ATTACK_WORDS = ['so knackst du', 'schritt 1', 'hydra', 'john the ripper', 'hashcat', 'metasploit', 'sqlmap', 'aircrack', 'keylogger', 'exploit'];
const ATTACK_EXCEPTIONS: Record<string, string> = {
  // Artikel-ID|Wort: Begründung
};

/** Figuren und Missionsnamen des Spiels: Artikel bleiben spielunabhängig. */
const FIGURES = ['Friedrich', 'Nyx', 'Ayla', 'Pixel', 'Kiwi', 'Raptor', 'Sonnberg', 'Toni', 'Nowak'];
const MISSION_NAMES = [/\bMission\b/, /\bProlog\b/, /Aufnahmetest/, /„Der Test“/, /Unter der Oberfläche/];

/** Artikel im Block „Gesellschaft & Ethik“, in denen es nicht ums Eindringen in fremde Systeme geht. */
const KEIN_HACKING = ['daten-werbung'];

describe('Lexikon: Sicherheit und Sprache', () => {
  it('Hacking-Artikel nennen Erlaubnis und § 202a', () => {
    const hacking = ENCYCLOPEDIA.filter((a) => (a.block === 'gesellschaft' && !KEIN_HACKING.includes(a.id)) || a.keywords.some((k) => /^hacker/i.test(k)));
    expect(hacking.length).toBeGreaterThan(0);
    for (const a of hacking) {
      expect(prose(a), a.id).toContain('Erlaubnis');
      expect(prose(a), a.id).toContain('§ 202a');
    }
  });

  it('keine Angriffsanleitung ohne begründete Ausnahme', () => {
    for (const a of ENCYCLOPEDIA) {
      const t = normalize(prose(a));
      for (const w of ATTACK_WORDS) {
        if (t.includes(w)) expect(ATTACK_EXCEPTIONS[`${a.id}|${w}`], `${a.id}: „${w}“ ohne Begründung`).toBeTruthy();
      }
    }
  });

  it('gendert mit Doppelpunkt (keine Sternchen, Unterstriche oder Binnen-I)', () => {
    for (const a of ENCYCLOPEDIA) {
      const t = allText(a);
      expect(t, a.id).not.toMatch(/\*innen|_innen|\p{Ll}Innen\b|\/-?innen/u);
    }
  });

  it('„Hacker“ nur gegendert, zitiert oder als feststehender Begriff', () => {
    for (const a of ENCYCLOPEDIA) {
      // Erlaubt: Hacker:innen, „Hacker“ (zitiert), Hackerethik, Hacker-Ethik; Stichwörter und Linktitel sind nicht in prose().
      const bad = prose(a).match(/(?<!„)\bHacker(?!:innen|ethik|-Ethik|“)/g);
      expect(bad, a.id).toBeNull();
    }
  });

  it('keine Figuren, Altersangaben zu Figuren oder Missionsnamen', () => {
    for (const a of ENCYCLOPEDIA) {
      const t = prose(a);
      for (const f of FIGURES) expect(t, `${a.id}: ${f}`).not.toMatch(new RegExp(`\\b${f}\\b`));
      for (const m of MISSION_NAMES) expect(t, `${a.id}: ${m}`).not.toMatch(m);
      expect(t, a.id).not.toMatch(/\d+-jährig/);
    }
  });
});

describe('Lexikon: Pflege (D10)', () => {
  it('warnt bei Prüfdaten älter als 12 Monate, ohne fehlzuschlagen', () => {
    const limit = new Date();
    limit.setFullYear(limit.getFullYear() - 1);
    const old = ENCYCLOPEDIA.flatMap((a) => a.links.filter((l) => new Date(l.checkedAt) < limit).map((l) => `${a.id}: ${l.url}`));
    if (old.length > 0) {
      console.warn(`Lexikon: ${old.length} Link(s) seit über 12 Monaten nicht geprüft, siehe docs/ENZYKLOPAEDIE-PFLEGE.md\n${old.join('\n')}`);
    }
    expect(Array.isArray(old)).toBe(true);
  });
});

describe('Review: Lexikon „Prozesse“ nennt auch den Chromebook-Weg', () => {
  it('„Im echten Leben“ erwähnt Chromebook mit Suche + Esc', () => {
    expect(findArticle('prozesse')!.realLife.join(' ')).toMatch(/Chromebook.*Suche \+ Esc/);
  });
});

/** Pflichtbegriffe aus add-lexikon-verweise (design.md D6, Inhaltsprüfung). */
const REQUIRED_TERMS = [
  'ip-dns#ping',
  'ip-dns#traceroute',
  'ip-dns#nslookup',
  'ip-dns#eigene-adresse',
  'ports-dienste#portscan',
  'wlan-heimnetz#router-verwaltung',
  'dateien-ordner#ordner-ansehen',
  'dateien-ordner#versteckte-dateien',
  'prozesse#prozesse-beenden',
  'terminal#hilfe',
  'terminal#suchen-verketten',
  'betriebssystem#autostart',
  'verschluesselung#caesar',
  'verschluesselung#haeufigkeitsanalyse',
  'verschluesselung#entschluesseln',
  'hashes-pruefsummen#pruefsumme-vergleichen',
  // add-mission-5-endlosschleife
  'feeds-empfehlungen#algorithmus',
  'feeds-empfehlungen#empfehlung',
  'feeds-empfehlungen#endloses-scrollen',
  'feeds-empfehlungen#automatisches-abspielen',
  'feeds-empfehlungen#serie',
  // add-mission-9-der-cheat
  'online-spiele#server',
  'online-spiele#client',
  'online-spiele#lag',
  'online-spiele#moeglich',
  'programmieren#variable',
  'programmieren#bedingung',
  'programmieren#schleife',
];
const allTerms = ENCYCLOPEDIA.flatMap((a) => (a.terms ?? []).map((t) => ({ a, t, key: `${a.id}#${t.id}` })));

describe('Lexikon: Begriffe (add-lexikon-verweise, 4.1–4.4)', () => {
  it('alle 28 Pflichtbegriffe sind vorhanden', () => {
    expect(allTerms.map((x) => x.key).sort()).toEqual([...REQUIRED_TERMS].sort());
  });

  it.each(REQUIRED_TERMS)('%s: 50–100 Wörter, kein Satz über 20 Wörtern, Titel und Stichwörter', (key) => {
    const { t } = allTerms.find((x) => x.key === key)!;
    const n = words(t.text).length;
    expect(n, key).toBeGreaterThanOrEqual(50);
    expect(n, key).toBeLessThanOrEqual(100);
    for (const s of sentences(t.text)) expect(words(s).length, `${key}: ${s}`).toBeLessThanOrEqual(20);
    expect(t.title.length).toBeGreaterThan(0);
    expect(t.keywords.length).toBeGreaterThan(0);
  });

  it('kein Spoiler-Token und keine Lösungsadresse in einem Begriff', () => {
    const markers = [...KISTE_SOLUTION_MARKERS, ...UEBERGABE_SOLUTION_MARKERS].map((m) => normalize(m));
    for (const { key, t } of allTerms) {
      const text = [t.title, t.text, ...t.keywords].join('\n');
      expect(findSpoilers(text), key).toEqual([]);
      for (const m of markers) expect(normalize(text).includes(m), `${key}: ${m}`).toBe(false);
    }
  });

  it('kein Begriff ruft echte Werkzeuge auf (Wortliste aus dem Terminal)', () => {
    for (const { key, t } of allTerms) {
      for (const cmd of BLOCKED_COMMANDS) expect(t.text, `${key}: ${cmd}`).not.toMatch(new RegExp(`(^|[\\s„(])${cmd}(?=[\\s.,;:!?“)]|$)`));
    }
  });

  it('nur reservierte Beispieladressen: IPs aus 192.0.2/198.51.100/203.0.113 oder private Präfixe, Namen .example/.test', () => {
    for (const { key, t } of allTerms) {
      for (const ip of t.text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) ?? []) expect(ip, key).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\./);
      for (const host of t.text.match(/\b[a-z0-9-]+\.(?:de|com|org|net|example|test)\b/g) ?? []) expect(host, key).toMatch(/\.(example|test)$/);
    }
  });

  it('kein Satz eines Begriffs steht zusätzlich in Kurzfassung oder Vertiefung desselben Artikels', () => {
    for (const { a, key, t } of allTerms) {
      for (const s of sentences(t.text)) {
        expect(a.short.includes(s), `${key}: ${s}`).toBe(false);
        expect(a.deep.includes(s), `${key}: ${s}`).toBe(false);
      }
    }
  });

  it('Spec „Was macht ein Ping?“: Echo, Antwortzeit, Grenze', () => {
    const ping = allTerms.find((x) => x.key === 'ip-dns#ping')!.t.text;
    expect(ping).toMatch(/Echo/);
    expect(ping).toMatch(/Millisekunden/);
    expect(ping).toMatch(/eigene Geräte|Auftrag/);
  });

  it('Spec „Portscan mit Rechtshinweis“: Erlaubnis, § 202a und § 202c', () => {
    const scan = allTerms.find((x) => x.key === 'ports-dienste#portscan')!.t.text;
    expect(scan).toContain('Erlaubnis');
    expect(scan).toContain('§ 202a');
    expect(scan).toContain('§ 202c');
    const router = allTerms.find((x) => x.key === 'wlan-heimnetz#router-verwaltung')!.t.text;
    expect(router).toContain('§ 202a');
  });

  it('Suche: „ping“ führt zum Begriff, nicht zum ganzen Artikel', () => {
    expect(searchArticles('ping').map((h) => [h.id, h.termId])).toEqual([['ip-dns', 'ping']]);
  });
});

describe('Review S2: keine neue externe URL in add-lexikon-verweise', () => {
  it('der abgelehnte Ping-Link (Online-Ping-Dienste für echte Ziele) steht in keinem Artikel', () => {
    for (const a of ENCYCLOPEDIA) for (const l of a.links) expect(l.url, a.id).not.toMatch(/Ping_\(Daten/);
    expect(findArticle('ip-dns')!.links.map((l) => l.checkedAt)).toEqual(['2026-12-12', '2026-12-12', '2026-12-12']);
  });
});

describe('Review Kann-Punkte (Wortlaut)', () => {
  const term = (a: string, t: string) => findArticle(a)?.terms?.find((x) => x.id === t)?.text ?? '';
  it('K10 Traceroute nennt die Lebensdauer im Text, K7 eindeutiges Bezugswort, K6 neutral ohne „Die Absender:in“', () => {
    expect(term('ip-dns', 'traceroute')).toContain('Lebensdauer (TTL)');
    expect(term('dateien-ordner', 'versteckte-dateien')).not.toContain('merkt es sich');
    expect(term('hashes-pruefsummen', 'pruefsumme-vergleichen')).toContain('Wer die Datei verschickt');
  });
});
