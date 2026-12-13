/**
 * Neon-Theme. Die Farben werden beim Start als CSS-Variablen gesetzt (siehe `applyTheme`).
 *
 * Kontrastprüfung (WCAG AA, ≥ 4,5:1 für normalen Text): Alle Paare in `CONTRAST_PAIRS`
 * werden in `theme.test.ts` automatisch nachgerechnet. Wer Farben ändert, muss den Test grün halten.
 */
export const colors = {
  bg: '#0b0d1a',
  panel: '#151933',
  panel2: '#1e2347',
  border: '#6872c4', // UI-Rahmen (Felder, Knöpfe): ≥ 3:1 (WCAG 1.4.11)
  line: '#4a5294', // dekorative Trennlinien
  text: '#e8ecff',
  muted: '#b3bbe0',
  cyan: '#3ef2ff',
  magenta: '#ff7ad9',
  lime: '#9dff7a',
  warn: '#ffd166',
  danger: '#ff8095',
  onAccent: '#0b0d1a',
  attn: '#3ef2ff', // Hervorhebungsrahmen für Neues (Neon-Cyan), ≥ 3:1 auf allen Hintergründen
  term: '#05060d', // Terminal und Dateiinhalte
  remote: '#ff8a3d', // Akzent für fremde Rechner (device-context): Bernstein, verschieden von attn, warn und danger
  sky: '#6cc4ff', // Symbolgruppe Web (app-icons, add-neon-optik D4)
  violet: '#b49bff', // Symbolgruppe Sicherheit (app-icons, add-neon-optik D4)
} as const;

export type ColorName = keyof typeof colors;

/**
 * Fünf Farbgruppen der App-Symbole (app-icons, add-neon-optik D4, Entscheidung N2). Bewusst ohne warn (Hilfe),
 * danger (Fehler) und remote (fremdes Gerät): `theme.test.ts` prüft Gleichheit und Abstand ΔE.
 */
export const ICON_GROUPS = {
  komm: 'cyan',
  web: 'sky',
  wissen: 'magenta',
  werkzeug: 'lime',
  sicherheit: 'violet',
} as const satisfies Record<string, ColorName>;

export type IconGroup = keyof typeof ICON_GROUPS;

/** Flächen, auf denen App-Symbole stehen: Kacheln und Titelleiste (panel2), Taskleiste/Liste (panel), Plakette/Seite (bg). */
export const ICON_SURFACES = ['bg', 'panel', 'panel2'] as const satisfies readonly ColorName[];

/**
 * Akzentfarben der Figuren (chat-presentation, design.md D19) als Token `--c-p-<id>`. `theme.test.ts` prüft Kontrast
 * ≥ 4,5:1 auf panel/panel2, paarweise ΔE ≥ 15 auch unter simulierter Protanopie, Deuteranopie und Tritanopie und
 * Abstand zu attn, warn, danger und remote. Gefunden per Suche unter genau diesen Bedingungen.
 */
export const personColors = {
  nyx: '#1d9ce8',
  raptor: '#e29cbd',
  pixel: '#dcb9fc',
  kiwi: '#77ce75',
  ayla: '#ec9c22',
  demir: '#eae126',
  okafor: '#1ee3a4',
} as const;

/** Eigene Farben (game-settings): dieselben Regeln, dazu Abstand zu allen Figurenfarben. Token `--c-me-<id>`. */
export const playerColors = {
  minze: '#c4fcdc',
  pink: '#f43cd7',
  orchidee: '#cd71b1',
  limette: '#d8f979',
  oliv: '#779e37',
  stein: '#99926e',
} as const;

/** Text-/Hintergrund-Paare, die im Spiel vorkommen. */
export const CONTRAST_PAIRS: Array<[ColorName, ColorName]> = [
  ['text', 'bg'],
  ['text', 'panel'],
  ['text', 'panel2'],
  ['muted', 'bg'],
  ['muted', 'panel'],
  ['muted', 'panel2'],
  ['cyan', 'bg'],
  ['cyan', 'panel'],
  ['cyan', 'panel2'],
  ['magenta', 'panel'],
  ['magenta', 'panel2'],
  ['lime', 'panel'],
  ['lime', 'bg'],
  ['warn', 'panel'],
  ['danger', 'panel'],
  ['onAccent', 'cyan'],
  ['onAccent', 'magenta'],
  ['onAccent', 'lime'],
  ['onAccent', 'warn'],
  ['warn', 'panel2'],
  // Lexikon: externe Links (lime) im Fenster, im Vollbild und im Hinweisdialog; Zieladresse lime auf bg.
  ['lime', 'panel2'],
  ['magenta', 'bg'],
  // Mission 2: Terminal (Ausgabe lime, Prompt und Hinweise cyan, Fehler warn, Eingabe text), Systemanzeige, „Gratis-Skins!“.
  ['lime', 'term'],
  ['cyan', 'term'],
  ['warn', 'term'],
  ['text', 'term'],
  // Mission 3: Netzwerkkarte (Knoten text/muted auf panel2, Rahmen auf bg), Ports mit warn auf panel2, Weg lime auf panel, Ausgabe wie im Terminal.
  ['muted', 'panel2'],
  ['warn', 'panel2'],
  ['lime', 'panel'],
  // Fremder Rechner (device-context): Geräte-Kennung in der Taskleiste, Fenstertitel, Rechnername im Prompt.
  ['remote', 'panel'],
  ['remote', 'panel2'],
  ['remote', 'term'],
  ['remote', 'bg'],
  // App-Symbole (add-neon-optik D4): Gruppenfarben auch nach Text-Maßstab auf jeder Symbolfläche.
  ['sky', 'bg'],
  ['sky', 'panel'],
  ['sky', 'panel2'],
  ['violet', 'bg'],
  ['violet', 'panel'],
  ['violet', 'panel2'],
];

/** Rahmen von Bedienelementen: mindestens 3:1 (WCAG 1.4.11). */
export const UI_BORDER_PAIRS: Array<[ColorName, ColorName]> = [
  ['border', 'bg'],
  ['border', 'panel'],
  ['border', 'panel2'],
  // Hervorhebungsrahmen `attn` (attention-highlight): Desktop/Smartphone (bg), Fenster und Taskleiste (panel), Karten (panel2).
  ['attn', 'bg'],
  ['attn', 'panel'],
  ['attn', 'panel2'],
  // Mission 3: Linien und Knotenrahmen der Netzwerkkarte auf dem Kartenhintergrund (bg).
  ['border', 'bg'],
  ['danger', 'bg'],
  ['warn', 'bg'],
  ['lime', 'bg'],
  ['cyan', 'panel2'],
  ['remote', 'bg'],
  ['remote', 'panel'],
  ['remote', 'panel2'],
  // App-Symbole (add-neon-optik D4): Nicht-Text-Kontrast ≥ 3:1 auf Kachel, Titelleiste, Taskleiste und Seite.
  ['sky', 'bg'],
  ['sky', 'panel'],
  ['sky', 'panel2'],
  ['violet', 'bg'],
  ['violet', 'panel'],
  ['violet', 'panel2'],
  ['magenta', 'bg'],
  ['magenta', 'panel'],
  ['magenta', 'panel2'],
  ['lime', 'panel'],
  ['lime', 'panel2'],
  ['cyan', 'bg'],
  ['cyan', 'panel'],
];

/** Hintergründe, auf denen der Hervorhebungsrahmen erscheint (Fläche → Theme-Farbe). */
export const ATTN_BACKGROUNDS = {
  desktop: 'bg',
  phone: 'bg',
  window: 'panel',
  taskbar: 'panel',
} as const satisfies Record<string, ColorName>;

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Mischung wie `color-mix(in srgb, b t, a)` bzw. Alpha-Überblendung von `b` mit Deckkraft `t` über `a`. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => {
    const x = (pa >> shift) & 255;
    const y = (pb >> shift) & 255;
    return Math.round(x + (y - x) * t);
  };
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function applyTheme(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(colors)) {
    root.style.setProperty(`--c-${name}`, value);
  }
  for (const [name, value] of Object.entries(personColors)) root.style.setProperty(`--c-p-${name}`, value);
  for (const [name, value] of Object.entries(playerColors)) root.style.setProperty(`--c-me-${name}`, value);
}

/** Verweise im Spieltext (add-lexikon-verweise D9): Linkfarbe auf Fenster/Mail/Dialog (panel) und Chat-Blase (panel2). */
export const LEX_LINK_PAIRS: ReadonlyArray<readonly [ColorName, ColorName]> = [
  ['cyan', 'panel'],
  ['cyan', 'panel2'],
];
