import { describe, expect, it } from 'vitest';
import { ENCYCLOPEDIA, findTerm, searchArticles } from '../content/de/encyclopedia';
import { HANDBOOK } from '../content/de/handbook';
import { COMMAND_TERMS, CRYPTO_TAB_TERMS, LEX_GATES, MAP_ACTION_TERMS } from '../content/de/lexikon-verweise';
import { GAME_COMMANDS } from './terminal';
import { isTargetUnlocked, lexikonRequest, lexLinks, parseLexLinks, plainText, resolveTarget, targetGate, targetTitle } from './lexikon';

describe('2.2 Markup parsen (parseLexLinks, plainText)', () => {
  it('zerlegt Text und Verweise; der Klartext ist der Text ohne Auszeichnung', () => {
    const text = 'Mit [[ip-dns#ping|Ping]] prüfst du, ob ein [[ip-dns|Gerät]] antwortet.';
    expect(parseLexLinks(text)).toEqual([
      'Mit ',
      { target: 'ip-dns#ping', label: 'Ping' },
      ' prüfst du, ob ein ',
      { target: 'ip-dns', label: 'Gerät' },
      ' antwortet.',
    ]);
    expect(plainText(text)).toBe('Mit Ping prüfst du, ob ein Gerät antwortet.');
  });

  it('Text ohne Markup bleibt unverändert, leerer Text ergibt nichts', () => {
    expect(parseLexLinks('Hallo')).toEqual(['Hallo']);
    expect(parseLexLinks('')).toEqual([]);
    expect(plainText('Nichts zu tun.')).toBe('Nichts zu tun.');
  });

  it('unvollständiges oder ungültiges Markup bleibt sichtbarer Text', () => {
    for (const raw of ['[[ip-dns#ping|Ping]', '[ip-dns#ping|Ping]]', '[[ip-dns#ping]]', '[[|Ping]]', '[[ip-dns|]]', '[[Ip Dns|Ping]]', '[[ip-dns#|Ping]]', '[[<b>|x]]']) {
      expect(lexLinks(raw), raw).toEqual([]);
      expect(plainText(raw), raw).toBe(raw);
    }
  });

  it('kein HTML: spitze Klammern im Linktext bleiben reiner Text', () => {
    expect(parseLexLinks('[[ip-dns|<img src=x>]]')).toEqual([{ target: 'ip-dns', label: '<img src=x>' }]);
  });
});

describe('2.2 Ziele auflösen und freischalten', () => {
  it('Artikel und Begriffe lösen auf, Unbekanntes nicht', () => {
    expect(resolveTarget('ip-dns')?.article.title).toBe('IP-Adresse und DNS');
    expect(resolveTarget('ip-dns#ping')?.term?.title).toBe('Ping');
    expect(resolveTarget('ip-dns#gibtsnicht')).toBeUndefined();
    expect(resolveTarget('gibtsnicht')).toBeUndefined();
    expect(targetTitle('ip-dns#ping')).toBe('Ping');
    expect(targetTitle('verschluesselung')).toBe('Verschlüsselung');
  });

  it('Prototyp-Namen lösen nicht auf', () => {
    for (const t of ['__proto__', 'constructor', 'ip-dns#__proto__', 'ip-dns#constructor', 'toString', 'hasOwnProperty']) {
      expect(resolveTarget(t), t).toBeUndefined();
      expect(isTargetUnlocked(t, { handbook: ['ip-router'] }), t).toBe(false);
    }
    expect(targetGate('__proto__')).toBeUndefined();
    expect(findTerm('ip-dns', 'constructor')).toBeUndefined();
  });

  it('Freischaltung über state.handbook: Begriff über LEX_GATES, Artikel über seinen Handbuch-Eintrag', () => {
    expect(isTargetUnlocked('ip-dns#ping', { handbook: [] })).toBe(false);
    expect(isTargetUnlocked('ip-dns#ping', { handbook: ['ip-router'] })).toBe(true);
    expect(targetGate('passwoerter')).toBe('passwoerter');
    expect(targetGate('ip-dns')).toBe('ip-router');
    expect(targetGate('verschluesselung')).toBe('caesar');
    expect(targetGate('passwort-manager-fernzugriff')).toBe('passwort-manager');
    // Ohne Bezug zum Spiel sofort frei.
    expect(targetGate('betriebssystem')).toBeUndefined();
    expect(isTargetUnlocked('terminal#hilfe', { handbook: [] })).toBe(true);
  });
});

describe('2.3 Brücke Befehl → Begriff (lexikon-verweise.ts)', () => {
  const allTargets = [...Object.keys(LEX_GATES), ...Object.values(COMMAND_TERMS), ...Object.values(CRYPTO_TAB_TERMS), ...Object.values(MAP_ACTION_TERMS)];

  it('jedes Ziel löst auf', () => {
    for (const t of allTargets) expect(resolveTarget(t), t).toBeDefined();
  });

  it('jedes gate ist eine Handbuch-ID', () => {
    const ids = HANDBOOK.map((e) => e.id);
    for (const [t, gate] of Object.entries(LEX_GATES)) expect(ids, t).toContain(gate);
  });

  it('Jeder Spielbefehl hat ein Ziel (auch ip, ifconfig, verbinde, trennen samt Aliassen)', () => {
    for (const c of [...GAME_COMMANDS, 'ip', 'ifconfig', 'exit', 'logout', 'abmelden', 'login', 'anmelden', 'connect']) {
      expect(Object.hasOwn(COMMAND_TERMS, c), c).toBe(true);
    }
    expect(COMMAND_TERMS.whoami).toBe('terminal');
    expect(COMMAND_TERMS.verbinde).toBe('passwort-manager-fernzugriff');
    expect(COMMAND_TERMS.trennen).toBe('passwort-manager-fernzugriff');
  });

  it('Begriff-IDs sind je Artikel eindeutig und kebab-case', () => {
    for (const a of ENCYCLOPEDIA) {
      const ids = (a.terms ?? []).map((t) => t.id);
      expect(new Set(ids).size, a.id).toBe(ids.length);
      for (const id of ids) expect(id, a.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
});

describe('2.4 Suche über Begriffe', () => {
  const hit = (q: string) => searchArticles(q).map((h) => (h.termId ? `${h.id}#${h.termId}` : h.id));

  it('„ping“ findet den Begriff Ping im Artikel IP-Adresse und DNS', () => {
    expect(hit('ping')).toEqual(['ip-dns#ping']);
  });

  it('„haeufigkeit“ findet die Häufigkeitsanalyse (Umlaut-Umschreibung)', () => {
    expect(hit('haeufigkeit')).toEqual(['verschluesselung#haeufigkeitsanalyse']);
    expect(hit('Häufigkeit')).toEqual(['verschluesselung#haeufigkeitsanalyse']);
  });

  it('passt der Artikel selbst, ist er ein einfacher Treffer; leere Suche unverändert', () => {
    expect(hit('verschluesselung')).toContain('verschluesselung');
    expect(searchArticles('')).toHaveLength(ENCYCLOPEDIA.length);
    expect(searchArticles('').every((h) => !('termId' in h))).toBe(true);
  });
});

describe('6.1 Auflösung für lexikon/man (lexikonRequest)', () => {
  const m3 = { handbook: ['kodex', 'ip-router'] };
  it('Befehl → Begriff, wenn freigeschaltet', () => {
    expect(lexikonRequest(['ping'], m3)).toEqual({ kind: 'target', target: 'ip-dns#ping' });
    expect(lexikonRequest(['KILL'], { handbook: ['prozesse'] })).toEqual({ kind: 'target', target: 'prozesse#prozesse-beenden' });
  });

  it('gesperrtes Ziel → Übersicht mit Suchwort', () => {
    expect(lexikonRequest(['scan'], m3)).toEqual({ kind: 'search', query: 'scan' });
  });

  it('eindeutiger Suchtreffer → Ziel, unbekannt → Übersicht, ohne Wort → Übersicht', () => {
    expect(lexikonRequest(['traceroute'], m3)).toEqual({ kind: 'target', target: 'ip-dns#traceroute' });
    expect(lexikonRequest(['Gateway'], m3)).toEqual({ kind: 'target', target: 'ip-dns#eigene-adresse' });
    expect(lexikonRequest(['quantencomputer'], m3)).toEqual({ kind: 'search', query: 'quantencomputer' });
    expect(lexikonRequest([], m3)).toEqual({ kind: 'search', query: '' });
    expect(lexikonRequest(['__proto__'], m3)).toEqual({ kind: 'search', query: '__proto__' });
  });

  it('das Suchwort ist begrenzt', () => {
    const r = lexikonRequest(['x'.repeat(200)], m3);
    expect(r.kind === 'search' && r.query.length).toBe(40);
  });
});
