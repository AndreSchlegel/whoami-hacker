import { describe, expect, it } from 'vitest';
import { HANDBOOK } from '../handbook';
import { ENCYCLOPEDIA, ENCYCLOPEDIA_BLOCKS, findArticle, normalize, searchArticles } from './index';
import { isAllowedLink } from './links';
import { findSpoilers, SPOILER_TOKENS, spoilerPattern } from './spoilers';
import type { EncyclopediaArticle } from './types';

/** Alle Fließtexte eines Artikels (ohne Stichwörter und Linktitel). */
const prose = (a: EncyclopediaArticle) => [a.title, a.core, a.short, a.deep, ...a.realLife].join('\n');
/** Alles, was angezeigt wird. */
const allText = (a: EncyclopediaArticle) =>
  [prose(a), ...a.keywords, ...a.links.flatMap((l) => [l.label, l.source, l.url])].join('\n');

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

  it('enthält die 11 Artikel aus dem Change, die 2 aus Mission 3, den aus Mission 4 und den zur Anmeldung', () => {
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
    for (const e of HANDBOOK) if (e.encyclopedia) expect(findArticle(e.encyclopedia), e.id).toBeDefined();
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
const FIGURES = ['Mika', 'Nyx', 'Ayla', 'Pixel', 'Kiwi', 'Raptor', 'Sonnberg'];
const MISSION_NAMES = [/\bMission\b/, /\bProlog\b/, /Aufnahmetest/, /„Der Test“/, /Unter der Oberfläche/];

describe('Lexikon: Sicherheit und Sprache', () => {
  it('Hacking-Artikel nennen Erlaubnis und § 202a', () => {
    const hacking = ENCYCLOPEDIA.filter((a) => a.block === 'gesellschaft' || a.keywords.some((k) => /^hacker/i.test(k)));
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
