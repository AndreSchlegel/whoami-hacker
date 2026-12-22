/** Inhalte von Mission 5: Lesebudget, Längen, Hinweise, Wortwahl, Elternseite (add-mission-5-endlosschleife 3.0 bis 3.6). */
import { describe, expect, it } from 'vitest';
import type { Style } from '../engine/types';
import { allWishes, matches } from '../logic/feed';
import { directM5, GOOD_BRAKES, playM5 } from '../test/m5';
import { say, words } from '../test/budget';
import { beatsOf } from '../test/story';
import { ADULTS } from './de/adults';
import { feedsEmpfehlungen } from './de/encyclopedia/feeds-empfehlungen';
import { MO_LOG, POSTS, TOPICS, type Weights } from './de/feed';
import { HANDBOOK } from './de/handbook';
import { MAILS } from './de/mails';
import { MISSION_ENDS } from './de/missionEnds';
import { HINTS, HINT_CHIPS, TEXTS, type TextKey } from './de/texts';
import { M5_HINTS, M5_TEXTS } from './de/texts/m5';
import { UI } from './de/ui';
import { M5_UI } from './de/ui/m5';

const STYLES: Style[] = ['user', 'admin', 'root'];
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
const KEYS = Object.keys(M5_TEXTS) as (keyof typeof M5_TEXTS)[];
const effects = beatsOf('m5').flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const entry = (id: string) => HANDBOOK.find((h) => h.id === id)!;
const uiText = (re: RegExp) => Object.entries(M5_UI).filter(([k]) => re.test(k)).map(([, v]) => v).join(' ');

/** Pflichttexte im Stil admin auf dem längsten Weg (design.md D15): jede Beschriftung einmal, eine Rückmeldung je Rätsel. */
function mandatoryM5() {
  const end = (['an', 'aus', 'wahl'] as const)
    .map((way) => playM5(directM5({ style: 'admin' }), { way }).at(-1)!)
    .map((s) => s.messages.map((m) => [say(TEXTS[m.textId]), ...(m.choices ?? []).map((c) => say(TEXTS[`choice.${c}`]))].join(' ')).join(' '))
    .sort((a, b) => words(b) - words(a))[0];
  const mail = MAILS['feed-anfrage'];
  const h = entry('feed-sortiert');
  const lena = (['lena.an', 'lena.aus', 'lena.wahl'] as const).map((k) => say(TEXTS[k])).sort((a, b) => words(b) - words(a))[0];
  return [
    { part: 'Tipps', text: effects.flatMap((e) => (e.type === 'tip' ? [say(TEXTS[e.textId])] : [])).join(' ') },
    { part: 'Mail', text: [mail.subject, say(mail.body), mail.permission, mail.action!.label].join(' ') },
    { part: 'Handbuch', text: [h.title, h.core, h.short].join(' ') },
    { part: 'Protokoll', text: [uiText(/^feed\.(tab\.protokoll|log\.(head|topic|look|likes|frage|ok))$/), ...TOPICS.map((t) => `${t.name} ${UI[`feed.look.${t.look}`]} ${t.likes}`)].join(' ') },
    { part: 'Beiträge', text: POSTS.map((p) => p.title).join(' ') },
    {
      part: 'Nachbau',
      text: [say(TEXTS['lab.nachbau.auftrag']), uiText(/^feed\.(tab\.nachbau|weights|w\..*|level\..*|fixed\.follow|rule|simple|secret|guess\.ask|guess\.skip|swyp|mine|calc|places\.some|why)$/), say(TEXTS['lab.alle'])].join(' '),
    },
    { part: 'Runden', text: [uiText(/^feed\.(rounds|round\.next|round\.text|round\.line|round\.end|interview)$/), say(TEXTS['lab.geld'])].join(' ') },
    { part: 'Umbau', text: uiText(/^feed\.(tab\.umbau|wish\.(head|[1-5]|ok|open)|brakes|brake\..*|push\..*|check|mos|better|guess\.ask)$/) },
    { part: 'Kasten', text: [say(TEXTS['lab.kasten.auftrag']), uiText(/^feed\.(tab\.seite|box\.(head|in|up|down|out|check|haengen|merkt|mehr|laenger|geld|schwach))$/), say(TEXTS['lab.kasten.ok'])].join(' ') },
    { part: 'Chat', text: end },
    {
      part: 'Abschluss',
      text: [...(['end.m5.title', 'end.m5.woche', 'end.m5.fragen', 'end.m5.schluss', 'end.m5.mappe'] as const).map((k) => say(TEXTS[k])), lena, UI['exportOverlay.title'], UI['exportOverlay.text'], UI['end.pause'], UI['end.back']].join(' '),
    },
  ];
}

describe('3.0 und 3.6 Umfang', () => {
  it('Pflichtweg im Stil admin: höchstens 900 Wörter', () => {
    const parts = mandatoryM5().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((n, p) => n + p.words, 0);
    console.info(`Lesebudget Mission 5 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
  });

  it('Chat: user höchstens zwei Sätze, sonst drei', () => {
    const keys = new Set(effects.flatMap((e) => (e.type === 'message' ? [e.textId] : [])));
    // Freiwillig und nur im Stil root; den Wortlaut gibt design.md D12 vor.
    for (const k of ['nyx.m5.log', 'nyx.m5.log.ok', 'nyx.m5.log.nein'] as const) keys.delete(k);
    for (const k of keys) for (const st of STYLES) expect(sentences(say(TEXTS[k], st)), `${k} (${st})`).toBeLessThanOrEqual(st === 'user' ? 2 : 3);
  });

  it('Aufgaben: höchstens 70, root höchstens 50 Zeichen', () => {
    for (const k of KEYS.filter((x) => x.startsWith('task.'))) for (const st of STYLES) expect(say(TEXTS[k], st).length, `${k} (${st})`).toBeLessThanOrEqual(st === 'root' ? 50 : 70);
  });

  it('Handbuch-Kurztexte höchstens fünf Sätze; Pflichtsätze stehen drin', () => {
    for (const id of ['feed-sortiert', 'feed-einstellen']) expect(sentences(entry(id).short), id).toBeLessThanOrEqual(5);
    expect(entry('feed-sortiert').short).toMatch(/0 zählt nicht, 3 zählt stark.*vereinfacht/s);
    expect(entry('feed-einstellen').short).toContain('Fair bauen müssten es die Firmen, und dafür gibt es Gesetze.');
  });
});

describe('3.2 Hinweise', () => {
  it('drei Stufen je Rätsel, jedes Rätsel hat welche', () => {
    for (const e of effects) if (e.type === 'puzzle') expect(HINTS[e.id], e.id).toHaveLength(3);
  });

  it('die Werte der dritten Stufe lösen Nachbau und Umbau in jedem Stil', () => {
    const level: Record<string, number> = { 'zählt nicht': 0, wenig: 1, mittel: 2, stark: 3 };
    const names = { look: 'Hinschauen', like: 'Like', follow: 'Folgen', hype: 'Aufreger' } as const;
    const read = (text: string) =>
      Object.fromEntries(
        Object.entries(names).map(([k, name]) => [k, level[new RegExp(`${name} auf (zählt nicht|wenig|mittel|stark)`).exec(text)?.[1] ?? 'zählt nicht']]),
      ) as unknown as Weights;
    for (const st of STYLES) {
      const nachbau = say(M5_HINTS['feed-nachbau'][2], st);
      // Was der Hinweis nicht nennt, ist im Stil fest vorgegeben.
      expect(matches(st, read(nachbau)), `Nachbau ${st}: ${nachbau}`).toBe(true);
      const umbau = say(M5_HINTS['feed-umbau'][2], st);
      for (const k of ['feed.brake.ende', 'feed.brake.auto'] as const) expect(umbau).toContain(`„${UI[k]}“`);
      expect(allWishes(st, read(umbau), GOOD_BRAKES), `Umbau ${st}: ${umbau}`).toBe(true);
    }
  });
});

describe('3.3 Folge der Wahl', () => {
  it('drei verschiedene Texte, je Wahl genau einer', () => {
    const conditional = MISSION_ENDS.m5!.recap.flatMap((r) => (typeof r === 'string' ? [] : [r]));
    expect(conditional.map((r) => r.if)).toEqual([{ flag: 'm5.serie.an' }, { flag: 'm5.serie.aus' }, { flag: 'm5.serie.wahl' }]);
    expect(new Set(conditional.map((r) => say(TEXTS[r.text]))).size).toBe(3);
  });
});

describe('3.6 Kritik ohne Beschämung', () => {
  const APPS = /tiktok|instagram|insta\b|youtube|snapchat|facebook|whatsapp|twitch|discord|pinterest|reddit|twitter|\bmeta\b|google|bytedance|netflix|spotify/i;
  const SHAME = /süchtig|\bsucht\b|droge|dopamin|zeitverschwendung|solltest (du )?weniger|selbst schuld|bildschirmzeit/i;
  const kids = [
    ...KEYS.flatMap((k) => STYLES.map((st) => say(M5_TEXTS[k], st))),
    ...Object.values(M5_HINTS).flatMap((h) => h.flatMap((x) => STYLES.map((st) => say(x, st)))),
    ...Object.values(M5_UI),
    ...STYLES.map((st) => say(MAILS['feed-anfrage'].body, st)),
    MAILS['feed-anfrage'].permission!,
    ...POSTS.map((p) => p.title),
    ...MO_LOG,
    ...['feed-sortiert', 'feed-einstellen'].map((id) => JSON.stringify(entry(id))),
    JSON.stringify({ ...feedsEmpfehlungen, links: [] }),
  ];

  it('kein beschämendes Wort und kein echter App-Name außerhalb der Elternseite', () => {
    for (const t of kids) {
      expect(t).not.toMatch(APPS);
      expect(t).not.toMatch(SHAME);
    }
  });

  it('Mo hat kein Alter; Raptor nennt einen echten Vorteil; das Ende setzt man selbst', () => {
    for (const t of kids) expect(t).not.toMatch(/\d+\s*Jahre alt|jährig/);
    for (const st of STYLES) {
      expect(say(TEXTS['raptor.m5.swyp'], st)).toMatch(/mag Swyp.*Skate-Trick gelernt/s);
      expect(say(TEXTS['lab.kasten.ok'], st)).toMatch(/nicht zu schwach|liegt nicht an Mo/);
      expect(say(TEXTS['end.m5.schluss'], st)).toBe('Der Feed hat kein Ende. Du darfst eins setzen.');
    }
  });
});

describe('3.1 Erlaubnis', () => {
  it('nennt je zuständige Person und schließt Swyp, Server und echte Konten aus', () => {
    const [allowed, forbidden] = MAILS['feed-anfrage'].permission!.split('Nicht erlaubt:');
    expect(allowed).toMatch(/Frau Demir.*Protokoll lesen.*Nyx \(NEON\).*Testlabor/s);
    expect(forbidden).toMatch(/Swyp selbst.*Server von Feedcorp.*echte Konten/s);
    for (const st of STYLES) expect(say(MAILS['feed-anfrage'].body, st)).toMatch(/ausgedachte Person/);
  });
});

describe('3.5 Elternseite', () => {
  it('jede Aussage zu Einstellungen und Recht hat eine Quelle, das Prüfdatum steht dabei', () => {
    for (const l of [...ADULTS.feeds.settings, ...ADULTS.feeds.law]) {
      expect(l.sources.length).toBeGreaterThan(0);
      for (const s of l.sources) expect(s.url).toMatch(/^https:\/\//);
    }
    expect(ADULTS.feeds.checked).toMatch(/\d{2}\.\d{2}\.\d{4}/);
  });

  it('Verfahren: Datum und „nicht rechtskräftig“; Art. 38 nur für sehr große Plattformen', () => {
    const [art38, tiktok, meta] = ADULTS.feeds.law.map((l) => l.text);
    expect(art38).toMatch(/Sehr große Plattformen.*Art\. 38.*kleinere Apps gilt das nicht/s);
    expect(tiktok).toMatch(/17\.12\.2026.*nicht ausreichend geprüft.*Art\. 34 und 35 DSA.*Ende Mai 2027.*nicht rechtskräftig/s);
    expect(meta).toMatch(/10\.07\.2026.*vorläufig.*nicht ausreichend geprüft.*nicht rechtskräftig/s);
  });

  it('sagt, dass das Modell vereinfacht ist und nichts über die eigene Nutzung gespeichert wird', () => {
    const m5 = ADULTS.learn.items.find((x) => x.includes('„Die Endlosschleife“'))!;
    expect(m5).toMatch(/vereinfacht/);
    expect(m5).toMatch(/speichert dazu nichts/);
  });
});

it('Kennungen: keine Hinweis-Auswahl nötig, alle Texte sind registriert', () => {
  for (const k of KEYS) expect(TEXTS[k as TextKey], k).toBeDefined();
  for (const id of Object.keys(M5_HINTS)) expect(HINT_CHIPS[id as keyof typeof HINT_CHIPS]).toBeUndefined();
});
