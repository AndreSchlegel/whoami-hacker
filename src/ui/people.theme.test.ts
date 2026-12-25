/** Figuren- und Spielerfarben (chat-presentation, game-settings; design.md D19). */
import { describe, expect, it } from 'vitest';
import { colors, contrastRatio, personColors, playerColors } from './theme';
import { PEOPLE, PLAYER_AVATARS, PLAYER_COLORS } from '../content/de/people';
import { dE, minDE, rgb } from '../test/colorDiff';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const STIMULI = { attn: colors.attn, warn: colors.warn, danger: colors.danger, remote: colors.remote };

function checkPalette(palette: Record<string, string>) {
  for (const [id, c] of Object.entries(palette)) {
    for (const bg of ['panel', 'panel2'] as const) expect(contrastRatio(c, colors[bg]), `${id} auf ${bg}`).toBeGreaterThanOrEqual(4.5);
    for (const [s, sc] of Object.entries(STIMULI)) expect(dE(rgb(c), rgb(sc)), `${id} vs ${s}`).toBeGreaterThanOrEqual(15);
  }
  const ids = Object.keys(palette);
  for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) expect(minDE(palette[a], palette[b]), `${a}/${b}`).toBeGreaterThanOrEqual(15);
}

describe('12.3 Farben der Figuren', () => {
  it('jede Figur hat eine Farbe; Kontrast ≥ 4,5:1, ΔE ≥ 15 paarweise auch bei Protanopie, Deuteranopie, Tritanopie, Abstand zu Reizfarben', () => {
    expect(Object.keys(personColors).sort()).toEqual(Object.keys(PEOPLE).sort());
    checkPalette(personColors);
  });

  it('eigene Farben: dieselben Regeln und Abstand zu allen Figurenfarben; Auswahl und Werte deckungsgleich', () => {
    expect(Object.keys(playerColors).sort()).toEqual(PLAYER_COLORS.map((c) => c.id).sort());
    checkPalette(playerColors);
    for (const [p, pc] of Object.entries(playerColors)) for (const [f, fc] of Object.entries(personColors)) expect(minDE(pc, fc), `${p}/${f}`).toBeGreaterThanOrEqual(15);
  });

  it('acht Symbole plus Initiale, alle mit Namen', () => {
    expect(PLAYER_AVATARS).toHaveLength(24);
    expect(PLAYER_AVATARS.every((a) => a.name.length > 0)).toBe(true);
  });

  it('keine externen Bild-URLs in Avatar, Figuren und Auswahl', () => {
    for (const f of ['src/ui/Avatar.tsx', 'src/content/de/people.ts', 'src/ui/PlayerLookFields.tsx', 'src/ui/apps/Chat.tsx']) {
      const src: string = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/https?:\/\/|<img|url\(/);
    }
  });
});
