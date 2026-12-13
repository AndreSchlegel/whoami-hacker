/** Figuren- und Spielerfarben (chat-presentation, game-settings; design.md D19). */
import { describe, expect, it } from 'vitest';
import { colors, contrastRatio, personColors, playerColors } from './theme';
import { PEOPLE, PLAYER_AVATARS, PLAYER_COLORS } from '../content/de/people';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

/** Farbfehlsichtigkeit (Machado et al. 2009, Schweregrad 1) in linearem sRGB. */
const CVD = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const lin = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
};
const sim = (l: number[], m: number[][]) => m.map((row) => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2])));
function lab([r, g, b]: number[]) {
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a: number[], b: number[]) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
/** Kleinster Abstand (CIE76) normal und unter den drei Simulationen. */
const minDE = (a: string, b: string) => Math.min(dE(rgb(a), rgb(b)), ...Object.values(CVD).map((m) => dE(sim(rgb(a), m), sim(rgb(b), m))));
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
    expect(PLAYER_AVATARS).toHaveLength(9);
    expect(PLAYER_AVATARS.every((a) => a.name.length > 0)).toBe(true);
  });

  it('keine externen Bild-URLs in Avatar, Figuren und Auswahl', () => {
    for (const f of ['src/ui/Avatar.tsx', 'src/content/de/people.ts', 'src/ui/PlayerLookFields.tsx', 'src/ui/apps/Chat.tsx']) {
      const src: string = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/https?:\/\/|<img|url\(/);
    }
  });
});
