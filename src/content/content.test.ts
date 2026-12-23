import { describe, expect, it } from 'vitest';
import { UI, type UiKey } from './de/ui';
import { KODEX } from './de/kodex';
import { HANDBOOK } from './de/handbook';
import { ADULTS } from './de/adults';
import { TEXTS } from './de/texts';
import { MISSIONS } from './de/missions';
import { RANK_INFO, RANK_TOOLS } from './de/ranks';
import { GAME_COMMANDS } from '../logic/terminal';
import { RANKS } from '../engine/reducer';
import { rankOverlayItems } from '../ui/Overlays';
import { BACKGROUNDS, BACKGROUND_IDS, DEFAULT_BACKGROUND } from './de/backgrounds';
import { DEFAULT_SETTINGS } from '../engine/initial';

const ALL_MARKERS = MISSIONS.flatMap((m) => m.solutionMarkers);
const hasMarker = (text: string) => ALL_MARKERS.filter((m) => text.toLowerCase().includes(m.toLowerCase()));

/** Generisches Maskulinum ohne Doppelpunkt (z. B. „Spieler“ statt „Spieler:in“). */
const UNGENDERED = /\b(Spieler|Hacker|Lehrer|Nutzer|Schüler|Freunde|Mentor|Angreifer)(?!:)\b/;

const NEW_KEYS: UiKey[] = [
  'start.missions',
  'select.title',
  'select.hint',
  'select.list',
  'select.back',
  'select.confirm.title',
  'select.confirm.yes',
  'mission.prolog.title',
  'mission.prolog.teaser',
  'mission.m1.title',
  'mission.m1.teaser',
  'intro.title',
  'intro.fiction',
  'intro.kodex',
  'intro.trust.title',
  'intro.trust.text',
  'intro.reallife',
  'intro.rank',
  'intro.accept',
  'intro.name.title',
  'intro.name.intro',
  'intro.name.submit',
  'desktop.rankOpen',
  'ranks.title',
  'ranks.intro',
  'ranks.current',
  'ranks.unlocked',
  'rank.milestone.0',
  'rank.milestone.1',
  'rank.milestone.2',
  'rank.milestone.3',
  'rank.milestone.4',
  'ranks.complete',
  'announce.app',
  'announce.apps',
];

const INTRO_KEYS: UiKey[] = ['intro.title', 'intro.fiction', 'intro.kodex', 'intro.trust.title', 'intro.trust.text', 'intro.reallife', 'intro.rank', 'intro.accept'];

describe('Texte für Missionsauswahl, Einstieg, Ränge und Ansagen', () => {
  it('alle Schlüssel existieren, sind nicht leer und gendergerecht mit Doppelpunkt', () => {
    for (const k of NEW_KEYS) {
      expect(UI[k], k).toBeTruthy();
      expect(UI[k], k).not.toMatch(UNGENDERED);
    }
  });

  it('der Einstieg hat höchstens 180 Wörter und enthält keinen Lösungsmarker', () => {
    const text = [...INTRO_KEYS.map((k) => UI[k]), ...KODEX].join(' ');
    expect(text.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(180);
    expect(hasMarker(text)).toEqual([]);
  });

  it('der Einstieg nennt Fiktion, Teamseite als zweiten Weg und die erwachsene Vertrauensperson', () => {
    expect(UI['intro.fiction']).toBe('NEON, Nyx und alle Figuren in diesem Spiel sind erfunden.');
    expect(UI['intro.trust.text']).toMatch(/zweiten, unabhängigen Weg/);
    expect(UI['intro.trust.text']).toMatch(/NEON-Teamseite/);
    expect(UI['intro.reallife']).toMatch(/erwachsene Person/);
  });

  it('der Hinweis zur Reihenfolge sagt „nacheinander“ und verhindert nichts', () => {
    expect(UI['select.hint']).toMatch(/Nacheinander-Spielen/);
    expect(UI['select.hint']).not.toMatch(/nicht erlaubt|gesperrt|musst/);
  });
});

describe('Kodex als eine Quelle', () => {
  it('hat genau 5 Punkte und beginnt mit „Wir hacken nur mit Erlaubnis.“', () => {
    expect(KODEX).toHaveLength(5);
    expect(KODEX[0]).toBe('Wir hacken nur mit Erlaubnis.');
  });

  it('Handbuch, Nyx und die Seite für Erwachsene nutzen dieselben Punkte', () => {
    const kodex = HANDBOOK.find((h) => h.id === 'kodex')!;
    const nyx = TEXTS['nyx.kodex.2'];
    for (const [i, k] of KODEX.entries()) {
      expect(kodex.deep).toContain(`${i + 1}. ${k}`);
      expect(nyx).toContain(`${i + 1}. ${k}`);
    }
    expect(ADULTS.kodex.items).toEqual([...KODEX]);
  });

  it('kein Handbuch-Eintrag enthält einen Lösungsmarker (in keinem Stil)', () => {
    for (const h of HANDBOOK) {
      const text = [h.title, h.core, h.short, h.deep, ...(h.realLife ?? [])].join(' ');
      expect(hasMarker(text), h.id).toEqual([]);
    }
  });
});

describe('Rangdaten (RANK_INFO)', () => {
  it('hat für alle fünf Ränge einen Eintrag mit Meilenstein', () => {
    expect(RANK_INFO).toHaveLength(RANKS.length);
    for (const r of RANK_INFO) expect(UI[r.milestone]).toBeTruthy();
  });

  it('feste Meilensteine: Kodex, nach Mission 1, 2, 3 und 4', () => {
    expect(RANK_INFO.map((r) => UI[r.milestone])).toEqual([
      expect.stringMatching(/Kodex annimmst/),
      expect.stringMatching(/nach Mission 1/),
      expect.stringMatching(/nach Mission 2/),
      expect.stringMatching(/nach Mission 3/),
      expect.stringMatching(/nach Mission 4/),
    ]);
  });

  it('kein Rangtext enthält „nur noch“, „%“ oder „Countdown“', () => {
    const texts = [
      ...RANK_INFO.flatMap((r) => [UI[r.milestone], ...r.unlocks, r.next ?? '']),
      UI['ranks.title'],
      UI['ranks.intro'],
      UI['ranks.current'],
      UI['ranks.unlocked'],
    ];
    for (const t of texts) expect(t).not.toMatch(/nur noch|%|Countdown/i);
    expect(UI['ranks.intro']).toMatch(/mit der Geschichte/);
  });

  it('das Missionsende nennt als Kacheln und Chips dasselbe wie die Sätze der Rangübersicht', () => {
    expect(rankOverlayItems(1)).toEqual(['Terminal', 'Passwort-Manager', 'help', 'whoami', 'clear']);
    for (const rank of [1, 2, 3, 4]) {
      const text = RANK_INFO[rank].unlocks.join(' ');
      for (const name of rankOverlayItems(rank)) expect(text, name).toContain(name);
      const commands = [...text.matchAll(/\b[a-z]{2,}\b/g)].map((m) => m[0]).filter((w) => (GAME_COMMANDS as readonly string[]).includes(w));
      expect(commands.sort()).toEqual([...RANK_TOOLS[rank]!.commands].sort());
    }
    expect(RANK_INFO[1].next).toBeUndefined();
    expect(rankOverlayItems(0)).toEqual(['Dein Übungs-Laptop', 'Das Handbuch mit dem NEON-Kodex']);
  });
});

describe('Notebook: Hintergründe und Texte', () => {
  it('mindestens zwei statische und zwei animierte, einer mit Maus, Raster als Standard, eindeutige IDs', () => {
    expect(BACKGROUNDS.filter((b) => !b.animated).length).toBeGreaterThanOrEqual(2);
    expect(BACKGROUNDS.filter((b) => b.animated).length).toBeGreaterThanOrEqual(2);
    expect(BACKGROUNDS.some((b) => b.animated && b.mouse)).toBe(true);
    expect(BACKGROUNDS.some((b) => !b.animated && b.mouse)).toBe(false);
    expect(DEFAULT_BACKGROUND).toBe('raster');
    expect(DEFAULT_SETTINGS.background).toBe(DEFAULT_BACKGROUND);
    expect(new Set(BACKGROUND_IDS).size).toBe(BACKGROUND_IDS.length);
    expect([...BACKGROUND_IDS].sort()).toEqual(['horizont', 'netz', 'raster', 'strom']);
    for (const b of BACKGROUNDS) {
      expect(b.name, b.id).toBeTruthy();
      expect(b.description, b.id).toMatch(/\.$/);
      expect(b.maxColor, b.id).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  const NOTEBOOK_KEYS: UiKey[] = [
    'notebook.legend', 'notebook.frame', 'notebook.background', 'notebook.moving', 'notebook.still', 'notebook.saver', 'notebook.saverHint',
    'background.raster.name', 'background.raster.text', 'background.horizont.name', 'background.horizont.text',
    'background.netz.name', 'background.netz.text', 'background.strom.name', 'background.strom.text',
  ];

  it('alle Schlüssel existieren, sind nicht leer und gendergerecht', () => {
    for (const k of NOTEBOOK_KEYS) {
      expect(UI[k], k).toBeTruthy();
      expect(UI[k], k).not.toMatch(UNGENDERED);
    }
    expect(UI['notebook.moving']).toBe('bewegt');
    expect(UI['notebook.saver']).toBe('Sparmodus aktiv');
    expect(UI['notebook.still']).toMatch(/Standbild/);
  });
});
