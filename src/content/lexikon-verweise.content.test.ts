/**
 * Lexikon-Verweise im Spieltext (add-lexikon-verweise, Tasks 5.3–5.5): erlaubte Felder, Dichte, erstes Vorkommen,
 * Auflösung und Freischaltung.
 */
import { describe, expect, it } from 'vitest';
import type { GameState, Style, TextDef } from '../engine/types';
import { fillParams, resolveText } from '../logic/text';
import { isTargetUnlocked, lexLinks, parseLexLinks, plainText, resolveTarget, targetGate } from '../logic/lexikon';
import { HINTS, TEXTS, type TextKey } from './de/texts';
import { MAILS, SENT_MAIL } from './de/mails';
import { HANDBOOK } from './de/handbook';
import { REPORTS } from './de/reports';
import { CLUES } from './de/clues';
import { UI } from './de/ui';
import { KISTE_INBOX } from './de/postfach';
import { HOSTS } from './de/agpc';
import { KISTE_DEVICES } from './de/kiste';
import { ASK_TEXTS } from './de/ask';
import { BEATS } from './de/story';
import { MISSIONS } from './de/missions';
import { WORLD_PARAMS } from './de/world';
import { playAll } from '../test/story';
import { directM3 } from '../test/m3';
import { directM4 } from '../test/m4';
import { DIRECT_PLAY_LIST } from '../test/plays';
import { sensitiveMission } from '../logic/sensitive';

const STYLES: Style[] = ['user', 'admin', 'root'];
const variants = (def: TextDef): string[] => STYLES.map((st) => resolveText(def, st));
const hasMarkup = (s: string) => s.includes('[[') || s.includes(']]');

/** Textschlüssel, die als Chat-Nachricht vorkommen (aus der Story). */
const messageKeys = new Set<string>(JSON.stringify(BEATS).match(/"textId":"([^"]+)"/g)?.map((m) => m.slice(10, -1)) ?? []);
/** Bericht-Formular: Abschnitte und Optionen (dürfen keine Verweise tragen). */
const reportKeys = new Set<string>(Object.values(REPORTS).flatMap((r) => r.sections.flatMap((s) => [s.legend, ...s.options.map((o) => o.label)])));
/** Antwort-Mails aus TEXTS. */
const mailTextKeys = new Set(Object.keys(TEXTS).filter((k) => Object.values(MAILS).some((m) => m.body === TEXTS[k as TextKey])));

describe('5.4 Markup nur in erlaubten Feldern', () => {
  it('jedes [[ und ]] gehört zu einem gültigen Verweis (kein kaputtes Markup)', () => {
    const all = [
      ...Object.values(TEXTS).flatMap(variants),
      ...Object.values(MAILS).flatMap((m) => variants(m.body)),
      ...HANDBOOK.flatMap((h) => [h.short, h.deep]),
      ...Object.values(ASK_TEXTS).flatMap((d) => variants(d as TextDef)),
    ];
    for (const s of all) expect(hasMarkup(plainText(s)), s).toBe(false);
  });

  it('Verweise stehen nur in Chat-Nachrichten, Mails, Handbuch-Kurzfassung/-Vertiefung und Nyx-Antworten', () => {
    for (const [k, def] of Object.entries(TEXTS)) {
      if (!variants(def).some(hasMarkup)) continue;
      expect(k.startsWith('choice.') || k.startsWith('tip.') || k.startsWith('task.') || reportKeys.has(k), k).toBe(false);
      expect(messageKeys.has(k) || mailTextKeys.has(k), `${k} ist weder Nachricht noch Mail`).toBe(true);
    }
  });

  it('kein Markup in Oberfläche, Hinweisen, Pinnwand, Postfach, Dateien, Geräten, Bericht-Formular und gesendeter Mail', () => {
    const forbidden = JSON.stringify([UI, HINTS, CLUES, KISTE_INBOX, HOSTS, KISTE_DEVICES, SENT_MAIL, REPORTS]);
    expect(forbidden).not.toContain('[[');
    for (const h of HANDBOOK) expect(hasMarkup([h.title, h.core, ...(h.realLife ?? [])].join(' ')), h.id).toBe(false);
  });

  it('jedes Ziel löst auf, kein Platzhalter im Linktext, Linktext ist ein vorhandenes Wort (nicht leer)', () => {
    const all = [
      ...Object.values(TEXTS).flatMap(variants),
      ...Object.values(MAILS).flatMap((m) => variants(m.body)),
      ...HANDBOOK.flatMap((h) => [h.short, h.deep]),
      ...Object.values(ASK_TEXTS).flatMap((d) => variants(d as TextDef)),
    ];
    let n = 0;
    for (const s of all)
      for (const l of lexLinks(s)) {
        n++;
        expect(resolveTarget(l.target), l.target).toBeDefined();
        expect(l.label, l.target).not.toMatch(/[{}]/);
        expect(l.label.trim()).toBe(l.label);
      }
    expect(n).toBeGreaterThan(30);
  });

  it('Dichte: ≤ 1 Verweis je Chat-Nachricht, ≤ 3 je Mail und je Handbuch-Eintrag, kein Ziel doppelt im selben Text', () => {
    for (const k of messageKeys) for (const s of variants(TEXTS[k as TextKey])) expect(lexLinks(s).length, `${k}: ${s}`).toBeLessThanOrEqual(1);
    for (const m of Object.values(MAILS)) for (const s of variants(m.body)) expect(lexLinks(s).length, m.id).toBeLessThanOrEqual(3);
    for (const h of HANDBOOK) {
      const links = [...lexLinks(h.short), ...lexLinks(h.deep)];
      expect(links.length, h.id).toBeLessThanOrEqual(3);
      expect(new Set(links.map((l) => l.target)).size, h.id).toBe(links.length);
    }
  });

  it('Handbuch-Verweise sind frei, sobald der Eintrag selbst freigeschaltet ist (kein Vorgriff auf spätere Einträge)', () => {
    const order = new Map<string, number>();
    // Reihenfolge der Freischaltung aus einem vollständigen Durchspiel.
    for (const s of playAll()) for (const id of s.handbook) if (!order.has(id)) order.set(id, order.size);
    for (const h of HANDBOOK) {
      for (const l of [...lexLinks(h.short), ...lexLinks(h.deep)]) {
        const gate = targetGate(l.target);
        if (gate === undefined) continue;
        expect(order.get(gate), `${h.id} → ${l.target} (${gate})`).toBeLessThanOrEqual(order.get(h.id) ?? -1);
      }
    }
  });
});

/** Mission eines Spielstands: letzte Mission, deren erster Beat erreicht ist. */
function missionOf(s: GameState): string {
  let id = MISSIONS[0].id;
  for (const m of MISSIONS) {
    const i = BEATS.findIndex((b) => b.id === m.firstBeat);
    if (i >= 0 && s.beat >= i) id = m.id;
  }
  return id;
}

/** Ein Durchspiel in Nachrichten-Reihenfolge: Kanal (Chat je Unterhaltung, Mail), Mission, Text im Spielstil. */
function timeline(states: GameState[]) {
  const seen = new Set<string>();
  const items: { channel: string; mission: string; key: string; text: string }[] = [];
  const style = states[0].settings.style;
  const fill = (t: string) => fillParams(t, { ...WORLD_PARAMS, name: 'Nova-Fuchs' });
  for (const s of states) {
    const mission = missionOf(s);
    for (const m of s.messages)
      if (!seen.has(`m:${m.id}`)) {
        seen.add(`m:${m.id}`);
        items.push({ channel: `chat:${m.conv}`, mission, key: m.textId, text: fill(resolveText(TEXTS[m.textId], style)) });
      }
    for (const id of s.mails)
      if (!seen.has(`mail:${id}`)) {
        seen.add(`mail:${id}`);
        items.push({ channel: 'mail', mission, key: id, text: fill(resolveText(MAILS[id].body, style)) });
      }
  }
  return items;
}

const containsWord = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu').test(text);

describe('5.4 Erstes Vorkommen je Mission und Kanal', () => {
  it.each(STYLES)('Stil %s: Verweis nur beim ersten Vorkommen, je Ziel höchstens einmal', (style) => {
    const items = timeline(playAll({ style }));
    for (const [i, it] of items.entries()) {
      for (const l of lexLinks(it.text)) {
        const earlier = items.slice(0, i).filter((e) => e.channel === it.channel && e.mission === it.mission);
        for (const e of earlier) {
          expect(containsWord(plainText(e.text), l.label), `${it.key}: „${l.label}“ steht schon in ${e.key}`).toBe(false);
          expect(lexLinks(e.text).map((x) => x.target), `${it.key}: Ziel ${l.target} schon in ${e.key}`).not.toContain(l.target);
        }
        // Auch innerhalb desselben Textes steht der Linktext nicht schon vorher unverlinkt.
        const before = parseLexLinks(it.text);
        const idx = before.findIndex((p) => typeof p !== 'string' && p.target === l.target);
        const prefix = before.slice(0, idx).map((p) => (typeof p === 'string' ? p : p.label)).join('');
        expect(containsWord(prefix, l.label), `${it.key}: „${l.label}“ steht vorher im selben Text`).toBe(false);
      }
    }
  });
});

describe('5.5 Freischaltung: an jeder angezeigten Nachricht und Mail ist jedes Ziel frei', () => {
  // Heikle Missionen: Ihre Schutztexte stehen wörtlich aus der Fachprüfung da und brauchen keinen Verweis.
  const check = (states: GameState[], label: string, needsLinks = true) => {
    let links = 0;
    for (const s of states) {
      const texts = [
        ...s.messages.map((m) => [m.textId, resolveText(TEXTS[m.textId], s.settings.style)] as const),
        ...s.mails.map((id) => [id, resolveText(MAILS[id].body, s.settings.style)] as const),
        ...s.handbook.flatMap((id) => HANDBOOK.filter((h) => h.id === id).flatMap((h) => [[h.id, h.short] as const, [h.id, h.deep] as const])),
      ];
      for (const [key, text] of texts)
        for (const l of lexLinks(text)) {
          links++;
          expect(isTargetUnlocked(l.target, s), `${label} ${BEATS[s.beat]?.id}: ${key} → ${l.target} (${targetGate(l.target)})`).toBe(true);
        }
    }
    if (needsLinks) expect(links, label).toBeGreaterThan(0);
  };

  it.each(STYLES)('Durchspiel Prolog bis Mission 4 im Stil %s', (style) => check(playAll({ style }), style));

  it.each(STYLES)('Missionen mit Challenge im Stil %s (Direkteinstieg)', (style) => {
    for (const [id, play] of DIRECT_PLAY_LIST) check(play!({ style }, { challenge: true }), `${id} ${style}`, !sensitiveMission(id));
  });

  it('Direkteinstieg Mission 3/4: Ziele späterer Missionen sind noch gesperrt', () => {
    const m3 = directM3();
    expect(isTargetUnlocked('verschluesselung#caesar', m3)).toBe(false);
    expect(isTargetUnlocked('ports-dienste#portscan', m3)).toBe(false);
    const m4 = directM4();
    expect(isTargetUnlocked('verschluesselung#entschluesseln', m4)).toBe(false);
  });
});
