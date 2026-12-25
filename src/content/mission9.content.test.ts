/** Inhalte von Mission 9 „Der Cheat“: Lesebudget, Pflichtsätze, Haltung, Handbuch und Lexikon (add-mission-9-der-cheat). */
import { describe, expect, it } from 'vitest';
import { beatsOf } from '../test/story';
import { say, words } from '../test/budget';
import { directM9, M9_STEPS, playM9, type Lampen } from '../test/m9';
import type { GameState, Style, TextDef } from '../engine/types';
import { conditionsMet } from '../engine/reducer';
import { ADULTS } from './de/adults';
import { ASK_TEXTS } from './de/ask';
import { ENCYCLOPEDIA, findArticle, findTerm } from './de/encyclopedia';
import { HANDBOOK } from './de/handbook';
import { MAILS } from './de/mails';
import { MISSION_ENDS } from './de/missionEnds';
import { HINTS } from './de/texts';
import { M9_HINTS, M9_TEXTS } from './de/texts/m9';
import { ARCADE_UI } from './de/ui/arcade';
import { M9_UI } from './de/ui/m9';
import { PFADE_UI } from './de/ui/pfade';

const STYLES: Style[] = ['user', 'admin', 'root'];
const CHOICES: Lampen[] = ['m9-loeschen', 'm9-neu', 'm9-abstimmen'];
const TEXT = M9_TEXTS as Record<string, TextDef>;
const T = (k: string, style: Style = 'admin') => say(TEXT[k], style);
const mail = MAILS['lampen-anfrage'];
const entry = (id: string) => HANDBOOK.find((h) => h.id === id)!;
const effects = beatsOf('m9').flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const MESSAGES = [...new Set(effects.flatMap((e) => (e.type === 'message' ? [e.textId as string] : [])))];
const sentences = (s: string) => s.split(/(?<=[.!?][“]?)\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;

/** Alles, was zu Mission 9 geschrieben ist, auch Beschriftungen, Handbuch, Lexikon und die Antworten auf Fragen. */
const ALL = [
  ...STYLES.flatMap((st) => Object.keys(TEXT).map((k) => T(k, st))),
  ...Object.values(M9_HINTS).flatMap((h) => h.flatMap((x) => STYLES.map((st) => say(x, st)))),
  ...[M9_UI, ARCADE_UI, PFADE_UI].flatMap((x) => Object.values(x as Record<string, string>)),
  ...STYLES.map((st) => say(mail.body, st)),
  mail.subject,
  mail.permission!,
  ...['rechner-server', 'eigenes-spiel'].map((id) => JSON.stringify(entry(id))),
  ...['online-spiele', 'programmieren'].map((id) => JSON.stringify(findArticle(id))),
  ...Object.entries(ASK_TEXTS).filter(([k]) => /cheat|lag|server|client|variable|bedingung|schleife/.test(k)).flatMap(([, d]) => STYLES.map((st) => say(d, st))),
].join('\n');

/** Pflichttexte aus Mail, Chat und Abschluss. Hinweise, Handbuch und Lexikon sind freiwillig; die Beschriftungen der App zählen hier nicht mit. */
function mandatory(end: GameState, style: Style): { part: string; text: string }[] {
  const def = MISSION_ENDS.m9!;
  const recap = def.recap.flatMap((r) => (typeof r === 'string' ? [r] : conditionsMet(end.flags, r.if) ? [r.text] : []));
  return [
    { part: 'Tipp', text: T('tip.m9.spiel', style) },
    { part: 'Mail', text: [mail.subject, say(mail.body, style), mail.permission, mail.action!.label].join(' ') },
    { part: 'Chat', text: end.messages.map((m) => [T(m.textId, style), ...(m.choices ?? []).map((c) => T(`choice.${c}`, style))].join(' ')).join(' ') },
    { part: 'Aufgaben', text: Object.keys(TEXT).filter((k) => k.startsWith('task.')).map((k) => T(k, style)).join(' ') },
    { part: 'Abschluss', text: [def.title, ...recap, def.takeaway!.title!, ...def.takeaway!.texts].map((k) => T(k, style)).join(' ') },
  ];
}

describe('Lesebudget', () => {
  it.each(STYLES)('Stil %s, Direkteinstieg mit allen Vorstellungen: höchstens 450 Wörter', (style) => {
    for (const c of CHOICES) {
      const end = M9_STEPS.wahl(playM9(directM9({ style })).at(-2)!, c);
      const parts = mandatory(end, style).map((p) => ({ part: p.part, n: words(p.text) }));
      const sum = parts.reduce((n, p) => n + p.n, 0);
      if (c === 'm9-loeschen') console.info(`Lesebudget Mission 9 (${style}): ${sum} Wörter – ${parts.map((p) => `${p.part} ${p.n}`).join(', ')}`);
      expect(sum).toBeLessThanOrEqual(450);
    }
  });

  it('eine Nachricht hat höchstens vier kurze Sätze, ein Satz höchstens 20 Wörter', () => {
    for (const k of MESSAGES)
      for (const st of STYLES) {
        expect(sentences(T(k, st)), k).toBeLessThanOrEqual(4);
        for (const s of T(k, st).split(/(?<=[.!?:])\s+/)) expect(words(s), `${k}: ${s}`).toBeLessThanOrEqual(20);
      }
  });
});

describe('Pflichtsätze', () => {
  it('sagt ehrlich, was Nachrechnen nicht kann, im Pflichtweg und in jedem Stil', () => {
    expect(MESSAGES).toContain('nyx.m9.grenze');
    for (const st of STYLES) expect(T('nyx.m9.grenze', st)).toContain('Nachrechnen findet falsche Punkte. Es sieht nicht, wer gespielt hat, ein Mensch oder ein Programm.');
  });

  it('Erlaubnis nennt Raptors Kopie und den Übungsserver, verbietet alles andere und endet mit dem Auftrag', () => {
    const [ja, nein, ende] = mail.permission!.split('\n');
    expect(ja).toMatch(/^Erlaubt: .*Raptors Kopie.*Übungsserver/);
    expect(nein).toMatch(/^Nicht erlaubt: .*im Treff.*andere Spiele.*wer es war/);
    expect(ende).toMatch(/endet mit dem Auftrag/);
  });

  it('die Mail ist kurz und verrät nicht, was mit den Lampen ist', () => {
    expect(words(say(mail.body))).toBeLessThanOrEqual(55);
    expect(`${mail.subject} ${say(mail.body)}`).not.toMatch(/alle Lampen|alle 40|leuchten|gefälscht|falsche Zahl|Cheat|Server glaubt/i);
  });

  it('jemand Ehrliches kommt zu Wort; der Abschluss stellt die drei Fragen', () => {
    expect(T('pixel.m9.folge')).toMatch(/zwölf Lampen.*gesammelt/);
    expect(T('end.m9.fragen')).toBe('Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt?');
    expect(entry('eigenes-spiel').core).toContain(T('end.m9.fragen'));
  });
});

describe('Haltung', () => {
  it('niemand heißt „Cheater“, kein Gesetz, keine echten Marken, Spiele oder Werkzeuge', () => {
    expect(ALL).not.toMatch(/Cheater/i);
    expect(ALL).not.toMatch(/§|strafbar|Straftat|Polizei|Anzeige|Gesetz/);
    expect(ALL).not.toMatch(/Minecraft|Fortnite|Roblox|Scratch|Steam|Nintendo|PlayStation|Xbox|Among Us|Brawl|Discord|Cheat ?Engine|Aimbot|Wallhack/i);
  });

  it('kein Druck, kein Rekord, keine Tätersuche', () => {
    expect(ALL).not.toMatch(/Rekord|Bestwert|Highscore|Countdown|nur noch|beeil|Du bist jetzt Hacker/i);
    expect(ALL).not.toMatch(/wer war es|Wer hat gefälscht|Täter/i);
    for (const c of CHOICES) expect(T(`end.${c.replace('-', '.')}`)).not.toMatch(/falsch entschieden|besser wäre|richtige Wahl/i);
  });

  it('das Ziel heißt „Ausgang“, große Zahlen haben einen Punkt', () => {
    expect(T('task.m9-spielen')).toContain('Ausgang');
    expect(ALL).not.toMatch(/(?<![\d.])\d{4,}(?![\d.-])(?<!20\d\d)/);
  });

  it('keine Behauptung, wie viele Lampen brennen: Der Zettel nimmt jede Zahl an', () => {
    for (const k of MESSAGES) for (const st of STYLES) expect(T(k, st), k).not.toMatch(/alle (40|Lampen)|leuchten alle/);
  });
});

describe('Hinweise', () => {
  it('jeder Schritt hat drei Stufen, die Entscheidung hat keine richtige Antwort', () => {
    const puzzles = effects.flatMap((e) => (e.type === 'puzzle' ? [e.id] : []));
    expect(Object.keys(M9_HINTS)).toEqual(puzzles);
    for (const id of puzzles) expect(HINTS[id], id).toHaveLength(3);
    expect(say(M9_HINTS['m9-lampen'][0])).toBe('Hier gibt es kein Richtig oder Falsch.');
    for (const h of M9_HINTS['m9-lampen']) for (const c of CHOICES) expect(say(h)).not.toContain(T(`choice.${c}`));
  });
});

describe('Handbuch, Lexikon, Elternseite', () => {
  it('Handbuch und Lexikon sind in beide Richtungen verbunden', () => {
    for (const [h, a] of [['rechner-server', 'online-spiele'], ['eigenes-spiel', 'programmieren']] as const) {
      expect(entry(h).encyclopedia).toBe(a);
      expect(findArticle(a)!.handbook).toEqual([h]);
    }
  });

  it('„Gratis-Cheats als Falle“ wird verbunden, nicht wiederholt', () => {
    const deep = entry('eigenes-spiel').deep;
    expect(deep).toMatch(/Cheat-Programme aus dem Netz.*Falle/);
    expect(deep).not.toMatch(/Trojaner|Generator|Passw/);
  });

  it('ein Bild je Begriff: Server als Spielleitung, Variable als Zettel', () => {
    expect(entry('rechner-server').short).toMatch(/Server\]\] ist wie die Spielleitung am Brettspieltisch/);
    expect(findArticle('online-spiele')!.short).toMatch(/Spielleitung am Brettspieltisch/);
    expect(findTerm('programmieren', 'variable')!.text).toMatch(/^Eine Variable ist wie ein Zettel mit einem Namen/);
    expect(findTerm('online-spiele', 'lag')!.text).toMatch(/nur spät, nicht gelogen/);
  });

  it('keine neue externe Adresse: Jeder Link steht schon in einem anderen Artikel', () => {
    const neu = ['online-spiele', 'programmieren'];
    const known = ENCYCLOPEDIA.filter((a) => !neu.includes(a.id)).flatMap((a) => a.links.map((l) => l.url));
    for (const id of neu) for (const l of findArticle(id)!.links) expect(known).toContain(l.url);
  });

  it('die Elternseite erklärt Schnellstart und Spielwerkstatt', () => {
    expect(ADULTS.learn.title).toContain('neun Missionen');
    const quick = ADULTS.quick.paragraphs.join(' ');
    for (const w of ['ohne Begleitung', 'läuft keine Uhr', 'Niemand schreibt Ihrem Kind', 'gespeichert wird nichts', 'Spielwerkstatt', 'kein Teilen']) expect(quick).toContain(w);
  });
});
