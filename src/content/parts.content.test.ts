/** Texte je Mission (prepare-social-missionen D10): Der Spread überschreibt doppelte Schlüssel still, dieser Test meldet sie. */
import { HINTS, HINT_CHIPS, HINT_CHIP_PARTS, HINT_PARTS, TEXTS, TEXT_PARTS } from './de/texts';
import { UI, UI_PARTS } from './de/ui';
import { BEATS } from './de/story';

const duplicates = (parts: readonly object[]): string[] => {
  const keys = parts.flatMap((p) => Object.keys(p));
  return [...new Set(keys.filter((k, i) => keys.indexOf(k) !== i))];
};

describe('Dateien je Mission', () => {
  it.each([
    ['TEXTS', TEXT_PARTS, TEXTS],
    ['HINTS', HINT_PARTS, HINTS],
    ['HINT_CHIPS', HINT_CHIP_PARTS, HINT_CHIPS],
    ['UI', UI_PARTS, UI],
  ] as const)('%s: kein Schlüssel doppelt, jeder Teil ist eingebunden', (_name, parts, all) => {
    expect(duplicates(parts)).toEqual([]);
    expect(parts.flatMap((p) => Object.keys(p)).sort()).toEqual(Object.keys(all).sort());
  });

  it('die Prüfung schlägt bei einem doppelten Schlüssel an', () => {
    expect(duplicates([{ a: 1, b: 1 }, { b: 2 }])).toEqual(['b']);
    expect(duplicates([...TEXT_PARTS, { 'link.open': 'x' }])).toEqual(['link.open']);
  });

  it('jede Beat-ID gibt es nur einmal', () => {
    const ids = BEATS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Prolog bis Mission 4 behalten ihre Reihenfolge: Ein eingefügter Beat würde laufenden Spielen nie angeboten', () => {
    expect(BEATS.slice(0, 48).map((b) => b.id)).toEqual([
      'p2-phone', 'p3-hidden', 'p4-name', 'p5-nyx', 'p7-reallife', 'p8-kodex', 'p9-signal',
      'm1-desktop', 'm3-profile', 'm4-board', 'm7-hack', 'm7-reallife', 'm8-workshop', 'm9-pwmanager', 'm10-report', 'm11-check', 'm12-whoami', 'm13-spark',
      'm2-post', 'm2-auftrag', 'm2-anmelden', 'm2-finden', 'm2-versteckt', 'm2-grenze', 'm2-prozess', 'm2-bericht', 'm2-abmelden', 'm2-glow',
      'm3-post', 'm3-auftrag', 'm3-anmelden', 'm3-orientieren', 'm3-geraete', 'm3-grenze', 'm3-dns', 'm3-bericht', 'm3-abmelden', 'm3-flare',
      'm4-post', 'm4-auftrag', 'm4-anmelden', 'm4-notiz', 'm4-pruefsumme', 'm4-postfach', 'm4-grenze', 'm4-schluessel', 'm4-bericht', 'm4-abmelden', 'm4-neon',
    ].slice(0, 48));
  });
});
