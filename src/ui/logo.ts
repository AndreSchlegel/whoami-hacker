/**
 * Logo „whoami: Hacker“ (docs/design/logo-vorschlag.md): eigene Linien-Schrift „Röhre“ nach den Regeln der App-Symbole
 * (`icons.ts`, Entscheidung N1): Strich 2, runde Enden und Ecken, nur Pfaddaten, keine Schrift, keine Verweise.
 * Raster: Grundlinie y = 22, x-Höhe y = 10, Oberlänge y = 4. `w` ist der Abstand der Mittellinien (Strich kommt außen dazu).
 *
 * Bewusst ohne Importe: `docs/design/logo/erzeugen.mjs` liest dieselben Daten für die Entwurfsdateien.
 */
export interface Glyph {
  w: number;
  d: readonly string[];
}

export const GLYPHS: Record<string, Glyph> = {
  w: { w: 14, d: ['M0 10v9a3 3 0 0 0 3 3h1a3 3 0 0 0 3-3V10', 'M7 19a3 3 0 0 0 3 3h1a3 3 0 0 0 3-3v-9'] },
  h: { w: 10, d: ['M0 4v18', 'M0 14a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v8'] },
  o: { w: 10, d: ['M4 10h2a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z'] },
  a: { w: 10, d: ['M10 10H4a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4', 'M10 10v12'] },
  m: { w: 14, d: ['M0 10v12', 'M0 13a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v9', 'M7 13a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v9'] },
  i: { w: 0, d: ['M0 10v12', 'M0 5.5v.01'] },
  ':': { w: 0, d: ['M0 12v.01', 'M0 20.5v.01'] },
  H: { w: 12, d: ['M0 4v18', 'M12 4v18', 'M0 13h12'] },
  c: { w: 10, d: ['M10 10H4a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h6'] },
  k: { w: 9, d: ['M0 4v18', 'M9 10 0 17', 'M4 13.9 9 22'] },
  e: { w: 10, d: ['M0 16h10v-2a4 4 0 0 0-4-4H4a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h6'] },
  r: { w: 8, d: ['M0 10v12', 'M0 15a5 5 0 0 1 5-5h3'] },
  _: { w: 8, d: ['M0 22h8'] },
};

/** Ein Pfad an seiner Position (`x` als Verschiebung, damit die Glyphen-Daten unverändert bleiben). */
export interface PlacedPath {
  x: number;
  d: string;
}

/** Setzt `text` ab `x0` mit Mittellinien-Abstand `gap`; liefert die Pfade und das rechte Ende. */
export function setText(text: string, x0 = 0, gap = 5): { paths: PlacedPath[]; end: number } {
  const paths: PlacedPath[] = [];
  let x = x0;
  [...text].forEach((ch, i) => {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`Logo: Glyphe fehlt: ${ch}`);
    if (i > 0) x += gap;
    for (const d of g.d) paths.push({ x, d });
    x += g.w;
  });
  return { paths, end: x };
}

/** Farbteil des Logos; `color` ist der Name der Theme-Farbe (`--c-<color>`). */
export interface LogoPart {
  key: string;
  color: 'cyan' | 'magenta' | 'lime' | 'border';
  paths: PlacedPath[];
  /** Einschalt-Stufe der Animation (1: Befehl, 2: Antwort). */
  step?: 1 | 2;
  /** Heller Röhrenkern (nur bei großen, unskalierten Teilen). */
  core?: boolean;
  /** Schein (der Rahmen des Zeichens leuchtet nie, wie die Kacheln im Spiel). */
  glow?: boolean;
  transform?: string;
  /** Strichstärke in Gruppen-Einheiten (gleicht `transform`-Skalierung aus). */
  stroke?: number;
}

/** A · Wortmarke „whoami: Hacker_“ in einer Zeile. */
function wordmark(): { viewBox: string; parts: LogoPart[] } {
  const a = setText('whoami:', 0);
  const b = setText('Hacker', a.end + 11);
  const cur = setText('_', b.end + 5);
  return {
    viewBox: `-5 -1 ${cur.end + 10} 28`,
    parts: [
      { key: 'cmd', color: 'cyan', paths: a.paths, step: 1, core: true, glow: true },
      { key: 'out', color: 'magenta', paths: b.paths, step: 2, core: true, glow: true },
      { key: 'cursor', color: 'lime', paths: cur.paths, step: 2, glow: true },
    ],
  };
}

/** C · Zeichen „w:“ im 24er-Raster: Kachel mit Rahmen, `w` und Doppelpunkt. */
export const SIGN = {
  frame: 'M6 2.5h12A3.5 3.5 0 0 1 21.5 6v12a3.5 3.5 0 0 1-3.5 3.5H6A3.5 3.5 0 0 1 2.5 18V6A3.5 3.5 0 0 1 6 2.5z',
  w: ['M5.5 8v5.5a2.25 2.25 0 0 0 4.5 0V8', 'M10 13.5a2.25 2.25 0 0 0 4.5 0V8'],
  colon: ['M18 9.5v.01', 'M18 15.5v.01'],
} as const;

/** B · Zeichen plus zweizeilige Wortmarke (klein „whoami:“, groß „Hacker_“). */
function lockup(): { viewBox: string; plate: { d: string; transform: string }; parts: LogoPart[] } {
  const small = 0.6;
  const signScale = 1.75; // 24 × 1,75 = 42 Einheiten hoch
  const tx = 24 * signScale + 10;
  const a = setText('whoami:', 0, 8); // weitere Laufweite für die kleine Zeile
  const b = setText('Hacker', 0);
  const cur = setText('_', b.end + 5);
  const sign = `scale(${signScale})`;
  const signStroke = 2 / signScale;
  const one = (d: string): PlacedPath => ({ x: 0, d });
  return {
    viewBox: `-2 -2 ${tx + cur.end + 6} 46`,
    plate: { d: SIGN.frame, transform: sign },
    parts: [
      { key: 'frame', color: 'border', paths: [one(SIGN.frame)], transform: sign, stroke: signStroke },
      { key: 'w', color: 'cyan', paths: SIGN.w.map(one), transform: sign, stroke: signStroke, glow: true },
      { key: 'colon', color: 'magenta', paths: SIGN.colon.map(one), transform: sign, stroke: signStroke, glow: true },
      // Kleine Zeile bewusst etwas dünner (1,5 statt 2) als Rangordnung.
      { key: 'cmd', color: 'cyan', paths: a.paths, transform: `translate(${tx} -1) scale(${small})`, stroke: 1.5 / small, glow: true },
      { key: 'out', color: 'magenta', paths: b.paths, transform: `translate(${tx} 18)`, core: true, glow: true },
      { key: 'cursor', color: 'lime', paths: cur.paths, transform: `translate(${tx} 18)`, glow: true },
    ],
  };
}

export const WORDMARK = wordmark();
export const LOCKUP = lockup();
