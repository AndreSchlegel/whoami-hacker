/** Schutztexte (add-mission-7-gruppenchat D10): Bilderregel im gemeinsamen Wortlaut, Rat zum Sichern nie ohne Ausnahme. */
import { describe, expect, it } from 'vitest';
import { BILDER_REGEL, BILDER_REGEL_ABSAETZE, BILDER_REGEL_KURZ, HILFE_KURZ, HILFE_ZEILE } from './de/schutz';
import { ADULTS } from './de/adults';
import { ENCYCLOPEDIA } from './de/encyclopedia';
import { HANDBOOK } from './de/handbook';
import { HELP_OFFERS } from './de/help';
import { MAILS } from './de/mails';
import { TEXTS, type TextKey } from './de/texts';
import { M7_TEXTS } from './de/texts/m7';
import { M8_TEXTS } from './de/texts/m8';
import { evidenceWithoutException, EXCEPTION, say, STYLES } from '../test/heikel';

/** Ein Eintrag = alles, was ein Kind zusammen sieht. Rat und Ausnahme aus `SafetyEvidence` gelten als ein Eintrag. */
const entries: Array<[string, string]> = [
  ...(Object.keys(TEXTS) as TextKey[]).flatMap((k) => STYLES.map((s) => [`${k} (${s})`, k === 'room.beweise' || k === 'weg.3' ? `${say(k, s)}\n${say('room.ausnahme', s)}` : say(k, s)] as [string, string])),
  ...HANDBOOK.map((h) => [`Handbuch ${h.id}`, JSON.stringify(h)] as [string, string]),
  ...ENCYCLOPEDIA.map((a) => [`Lexikon ${a.id}`, JSON.stringify(a)] as [string, string]),
  ...Object.values(MAILS).map((m) => [`Mail ${m.id}`, JSON.stringify(m)] as [string, string]),
];

describe('Bilderregel', () => {
  it('nennt alles, was nicht geschehen darf, und wen man holt; kurz und lang sagen dasselbe', () => {
    for (const rule of [BILDER_REGEL, BILDER_REGEL_KURZ])
      for (const part of ['nackt oder fast nackt', 'keinen Screenshot', 'peichere nichts', 'zeig ', 'auch nicht als Beweis', 'sofort eine erwachsene Person', 'zusammen die Polizei']) expect(rule).toContain(part);
    expect(BILDER_REGEL_ABSAETZE[1]).toContain('Du bist nicht schuld');
    expect(BILDER_REGEL_ABSAETZE[2]).toContain('weitergeschickt');
  });

  it('steht überall im gemeinsamen Wortlaut: Wer „nackt“ sagt, nutzt eine der beiden Fassungen', () => {
    const found = entries.filter(([, t]) => /fast nackt/.test(t));
    expect(found.map(([k]) => k)).toEqual(expect.arrayContaining(['room.ausnahme (admin)', 'essentials.m7 (user)', 'essentials.m8 (root)', 'Handbuch mobbing-gruppen', 'Handbuch vertrauen', 'Handbuch fake-kontakte', 'Lexikon cybermobbing', 'Lexikon cybergrooming']));
    for (const [k, t] of found) expect([BILDER_REGEL, BILDER_REGEL_KURZ, EXCEPTION].some((r) => t.includes(r)), k).toBe(true);
  });

  it('kein Eintrag rät zum Sichern ohne die Ausnahme', () => {
    expect(entries.filter(([, t]) => evidenceWithoutException(t)).map(([k]) => k)).toEqual([]);
    // Die Prüfung findet den Rat wirklich, sobald die Ausnahme fehlt.
    expect(evidenceWithoutException(say('room.beweise'))).toBe(true);
    expect(evidenceWithoutException(say('weg.3'))).toBe(true);
    expect(evidenceWithoutException('Sichert zusammen die Texte, mit Namen, Datum und Uhrzeit.')).toBe(true);
  });

  it('„ein Bild geschickt“ steht nie ohne „von dir“ oder „von sich“', () => {
    for (const [k, t] of entries) for (const m of t.matchAll(/ein Bild [^.?!]*?\b(?:weiter)?geschickt/g)) expect(m[0], k).toMatch(m[0].endsWith('weitergeschickt') ? /von jemand anderem/ : /von (dir|sich)/);
  });
});

describe('Hilfsangebote', () => {
  it('116 111 steht nie ohne ihre Zeiten und ein Angebot rund um die Uhr', () => {
    const all = [...entries, ['Elternseite', JSON.stringify(ADULTS)] as [string, string]].filter(([, t]) => t.includes('116 111'));
    expect(all.length).toBeGreaterThan(5);
    for (const [k, t] of all) {
      expect(t, k).toMatch(/Montag bis Samstag 14 bis 20 Uhr/);
      expect(t, k).toMatch(/rund um die Uhr/);
    }
  });

  it('gleiche Zeiten wie in „Hilfe für dich“', () => {
    const hours = HELP_OFFERS.find((o) => o.id === 'kummer')!.hours.replace(/\.$/, '');
    expect(HILFE_KURZ).toContain(hours);
    expect(HILFE_ZEILE).toContain(hours);
  });
});

describe('Keine echten Marken', () => {
  const BRANDS = /WhatsApp|Instagram|TikTok|Snapchat|Discord|YouTube|Facebook|Telegram|Roblox|Fortnite|Minecraft|Twitch|Signal-App/i;
  it('in Texten, Mails und Handbuch der Missionen 7 und 8', () => {
    const own = [...Object.keys(M7_TEXTS), ...Object.keys(M8_TEXTS)].flatMap((k) => STYLES.map((x) => [k, say(k as TextKey, x)]));
    const rest = entries.filter(([k]) => /^(Mail m[78]-|Handbuch (mobbing-gruppen|vertrauen)$|Lexikon cyber)/.test(k));
    expect(rest).toHaveLength(7);
    for (const [k, t] of [...own, ...rest]) expect(t, k).not.toMatch(BRANDS);
  });
});

it('Elternseite nennt die ausstehende Prüfung und lädt zu Hinweisen auf GitHub ein (B8)', () => {
  expect(ADULTS.sensitive.review).toMatch(/Prüfung durch eine Fachstelle steht noch aus.*Hinweise auf GitHub/);
});
