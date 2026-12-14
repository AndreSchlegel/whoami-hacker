// Erzeugt die Logo-Entwürfe (SVG) und die Vergleichsseite aus einer kleinen eigenen Linien-Schrift.
// Aufruf: node docs/design/logo/erzeugen.mjs
// Keine Abhängigkeiten, keine externen Schriften. Bauart wie src/ui/icons.ts: Strich 2, runde Enden und Ecken.
import { writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));

// Farben nur aus src/ui/theme.ts (`colors`). Im Spiel gelten die CSS-Variablen `--c-*`, hier als Fallback die Werte.
const C = { bg: '#0b0d1a', panel2: '#1e2347', border: '#6872c4', text: '#e8ecff', cyan: '#3ef2ff', magenta: '#ff7ad9', lime: '#9dff7a' };
const v = (name) => `var(--c-${name}, ${C[name]})`;

// ── Linien-Schrift „Röhre“ ──
// Raster: Grundlinie y = 22, x-Höhe y = 10, Oberlänge y = 4. Breite = Abstand der Mittellinien (Strich 2 kommt außen dazu).
const G = {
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
  ' ': { w: 4, d: [] },
};

/** Setzt einen Text als Pfade; liefert { d: string[], width } (Mittellinien, ohne Strich). */
function setText(text, x0 = 0, gap = 5) {
  const d = [];
  let x = x0;
  [...text].forEach((ch, i) => {
    const g = G[ch];
    if (!g) throw new Error(`Glyphe fehlt: ${ch}`);
    if (i > 0) x += gap;
    for (const p of g.d) d.push(`<path transform="translate(${x} 0)" d="${p}"/>`);
    x += g.w;
  });
  return { d, end: x };
}

// ── Gemeinsame Stile: Röhre, Schein, Kern; Animation nur als ruhiger Glow ──
const STYLE = (id) => `
  .${id} .tube { fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .${id} .cy { stroke: ${v('cyan')}; }
  .${id} .mg { stroke: ${v('magenta')}; }
  .${id} .li { stroke: ${v('lime')}; }
  .${id} .fr { stroke: ${v('border')}; }
  .${id} .glow { filter: url(#${id}-blur); opacity: 0.85; }
  .${id} .core { stroke: ${v('text')}; stroke-width: 0.6; opacity: 0.55; }
  /* Einschalten: einmal hochglühen (1,2 s), danach sehr langsames Atmen (6 s je Zug, 0,17 Hz). Nie ein Flackern. */
  .${id} .on-1 { animation: ${id}-on 1.2s ease-out both, ${id}-breathe 6s ease-in-out 1.2s infinite; }
  .${id} .on-2 { animation: ${id}-on 1.2s ease-out 0.4s both, ${id}-breathe 6s ease-in-out 1.6s infinite; }
  .${id} .cursor { animation: ${id}-cursor 1.6s ease-in-out 1.6s 3 both; }
  @keyframes ${id}-on { from { opacity: 0; } to { opacity: 0.85; } }
  @keyframes ${id}-breathe { 0%, 100% { opacity: 0.85; } 50% { opacity: 0.55; } }
  @keyframes ${id}-cursor { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
  @media (prefers-reduced-motion: reduce) { .${id} * { animation: none !important; } }
  @media (forced-colors: active) {
    .${id} .tube { stroke: CanvasText; } .${id} .glow, .${id} .core { display: none; } .${id} .plate { fill: Canvas; }
  }`;

const FILTER = (id, sd) =>
  `<filter id="${id}-blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;

/** Drei Ebenen je Farbteil: Schein (unscharf), Röhre, heller Kern. */
function layers(id, parts, { glow = true, core = true } = {}) {
  const defs = parts.map((p) => `<g id="${id}-${p.key}"${p.transform ? ` transform="${p.transform}"` : ''}>${p.d.join('')}</g>`).join('\n    ');
  const use = (p, cls) => `<use href="#${id}-${p.key}" class="tube ${p.color} ${cls}"/>`;
  const body = [
    glow ? parts.map((p) => use(p, `glow ${p.anim ?? ''}`)).join('\n  ') : '',
    parts.map((p) => use(p, p.key === 'cursor' ? 'cursor' : '')).join('\n  '),
    core ? parts.filter((p) => p.core !== false).map((p) => `<use href="#${id}-${p.key}" class="tube core"/>`).join('\n  ') : '',
  ].filter(Boolean);
  return { defs, body: body.join('\n  ') };
}

function svg({ id, viewBox, width, label, defs, body, plate, sd = 1.4 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${id}" viewBox="${viewBox}" width="${width}" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${label}</title>
  <style>${STYLE(id)}
  </style>
  <defs>
    ${FILTER(id, sd)}
    ${defs}
  </defs>
  ${plate ?? ''}
  ${body}
</svg>
`;
}

// ── A: Wortmarke „Neonröhre“ ──
function wortmarke() {
  const id = 'wh-a';
  const a = setText('whoami:', 0);
  const b = setText('Hacker', a.end + 11);
  const cur = setText('_', b.end + 5);
  const parts = [
    { key: 'cmd', color: 'cy', d: a.d, anim: 'on-1' },
    { key: 'out', color: 'mg', d: b.d, anim: 'on-2' },
    { key: 'cursor', color: 'li', d: cur.d, anim: 'on-2', core: false },
  ];
  const { defs, body } = layers(id, parts);
  const w = cur.end + 10;
  return svg({ id, viewBox: `-5 -1 ${w} 28`, width: w * 3, label: 'whoami: Hacker', defs, body });
}

// ── C: Zeichen „w:“ im 24er-Raster (Kachel wie die App-Symbole) ──
const SIGN_W = ['M5.5 8v5.5a2.25 2.25 0 0 0 4.5 0V8', 'M10 13.5a2.25 2.25 0 0 0 4.5 0V8'];
const SIGN_COLON = ['M18 9.5v.01', 'M18 15.5v.01'];
const SIGN_FRAME = ['M6 2.5h12A3.5 3.5 0 0 1 21.5 6v12a3.5 3.5 0 0 1-3.5 3.5H6A3.5 3.5 0 0 1 2.5 18V6A3.5 3.5 0 0 1 6 2.5z'];
const p = (arr) => arr.map((d) => `<path d="${d}"/>`);

function zeichen() {
  const id = 'wh-c';
  const parts = [
    { key: 'frame', color: 'fr', d: p(SIGN_FRAME), core: false },
    { key: 'w', color: 'cy', d: p(SIGN_W), anim: 'on-1' },
    { key: 'colon', color: 'mg', d: p(SIGN_COLON), anim: 'on-2', core: false },
  ];
  const { defs, body } = layers(id, parts, { core: false });
  // Schein nicht am Rahmen: Rahmen ist Fläche, kein Leuchtzeichen (wie die Kacheln im Spiel).
  const bodyNoFrameGlow = body.replace(/<use href="#wh-c-frame" class="tube fr glow [^"]*"\/>\n\s*/, '');
  const plate = `<path class="plate" fill="${v('bg')}" d="${SIGN_FRAME[0]}"/>`;
  return svg({ id, viewBox: '0 0 24 24', width: 192, label: 'whoami: Hacker (Zeichen)', defs, body: bodyNoFrameGlow, plate, sd: 0.8 });
}

/** Favicon 16 px: ohne Schein, ohne Rahmenlinie, dafür gefüllte Kachel; Striche dicker, Doppelpunkt größer. */
function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
  <rect width="24" height="24" rx="5" fill="${C.bg}"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8">
    <path stroke="${C.cyan}" d="M4.5 7v6.5a3 3 0 0 0 6 0V7M10.5 13.5a3 3 0 0 0 6 0V7"/>
    <path stroke="${C.magenta}" d="M20.2 9v.01M20.2 15.5v.01"/>
  </g>
</svg>
`;
}

// ── B: Zeichen plus zweizeilige Wortmarke ──
function kombi() {
  const id = 'wh-b';
  const small = 0.6;
  const a = setText('whoami:', 0, 8); // weitere Laufweite für die kleine Zeile
  const b = setText('Hacker', 0);
  const cur = setText('_', b.end + 5);
  const signScale = 1.75; // 24 × 1,75 = 42 Einheiten hoch
  const tx = 24 * signScale + 10;
  const parts = [
    { key: 'frame', color: 'fr', d: p(SIGN_FRAME), transform: `scale(${signScale})`, core: false },
    { key: 'w', color: 'cy', d: p(SIGN_W), transform: `scale(${signScale})`, anim: 'on-1', core: false },
    { key: 'colon', color: 'mg', d: p(SIGN_COLON), transform: `scale(${signScale})`, anim: 'on-2', core: false },
    { key: 'cmd', color: 'cy', d: a.d, transform: `translate(${tx} -1) scale(${small})`, anim: 'on-1', core: false },
    { key: 'out', color: 'mg', d: b.d, transform: `translate(${tx} 18)`, anim: 'on-2' },
    { key: 'cursor', color: 'li', d: cur.d, transform: `translate(${tx} 18)`, anim: 'on-2', core: false },
  ];
  let { defs, body } = layers(id, parts);
  body = body.replace(/<use href="#wh-b-frame" class="tube fr glow [^"]*"\/>\n\s*/, '');
  // Strich ausgleichen: Zeichen gleich dick wie „Hacker“ (2), kleine Zeile bewusst etwas dünner (1,5) als Rangordnung.
  defs = defs
    .replace(`id="${id}-cmd"`, `id="${id}-cmd" style="stroke-width:${(1.5 / small).toFixed(2)}"`)
    .replace(new RegExp(`id="${id}-(frame|w|colon)"`, 'g'), (m) => `${m} style="stroke-width:${(2 / signScale).toFixed(3)}"`);
  const w = tx + cur.end + 6;
  const plate = `<path class="plate" fill="${v('bg')}" transform="scale(${signScale})" d="${SIGN_FRAME[0]}"/>`;
  return svg({ id, viewBox: `-2 -2 ${w} 46`, width: w * 3, label: 'whoami: Hacker', defs, body, plate });
}

const files = {
  'a-wortmarke.svg': wortmarke(),
  'b-zeichen-wortmarke.svg': kombi(),
  'c-zeichen.svg': zeichen(),
  'c-favicon-16.svg': favicon(),
};
for (const [name, content] of Object.entries(files)) writeFileSync(join(DIR, name), content);

// ── Vergleichsseite: SVGs inline (keine Abrufe, auch per file:// ansehbar) ──
const tpl = readFileSync(join(DIR, 'vorschau.vorlage.html'), 'utf8');
const strip = (s) => s.replace(/ width="\d+(\.\d+)?"/, '').replace(/ height="\d+"/, '');
// Jede Einbettung braucht eigene IDs (Filter, defs), sonst greifen Kopien auf dieselben Elemente zu.
const inline = (name, suffix) => {
  let s = strip(files[name]);
  if (suffix) s = s.replace(/wh-([abc])/g, `wh-$1${suffix}`);
  return s;
};
const out = tpl.replace(/\{\{(\w[\w.-]*?)(?:#(\w+))?\}\}/g, (_, name, suffix) => inline(name, suffix));
writeFileSync(join(DIR, 'vorschau.html'), out);
console.log('geschrieben:', [...Object.keys(files), 'vorschau.html'].join(', '));
