import type { AppId, DeviceIconId } from '../engine/types';
import type { IconGroup } from './theme';

/**
 * Symbolsatz der Spielwelt (Capability `app-icons`, add-neon-optik D1/D2, Entscheidung N1): eigene Linienzeichnungen
 * des Projekts, keine fremden Pfade, also keine Lizenzpflicht. Raster 24 × 24, Strich 2, runde Enden und Ecken
 * (Darstellung in `AppIcon.tsx`), nur Grundformen. Nur Pfaddaten: keine Dateien, keine Verweise, keine Adressen.
 *
 * `Record<AppId, …>`: Kommt eine App dazu, bricht der TypeScript-Build ab, bis sie ein Symbol hat.
 */
export interface IconDef {
  /** Pfade im 24er-Raster, gezeichnet mit `stroke="currentColor"`, ohne Füllung. */
  paths: readonly string[];
}

export interface AppIconDef extends IconDef {
  /** Farbgruppe (theme.ts `ICON_GROUPS`). */
  group: IconGroup;
}

/** Kreis als Pfad (zwei Halbbögen), damit alle Symbole nur aus `<path>` bestehen. */
const circle = (cx: number, cy: number, r: number) => `M${cx} ${cy - r}a${r} ${r} 0 1 0 0 ${2 * r}a${r} ${r} 0 1 0 0 ${-2 * r}z`;

/** Globus: Browser auf Notebook und Smartphone tragen dasselbe Symbol (app-icons „Gleiche App, gleiches Symbol“). */
const GLOBE = [circle(12, 12, 9), 'M3 12h18', 'M12 3c2.5 2.5 3.8 5.6 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3z'];

export const ICONS: Record<AppId, AppIconDef> = {
  // Kommunikation (Cyan)
  mail: { group: 'komm', paths: ['M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M3.5 7.5 12 13l8.5-5.5'] },
  chat: { group: 'komm', paths: ['M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M12 7.5l3 3-3 3-3-3z'] },
  messages: {
    group: 'komm',
    paths: ['M12 3.5c5 0 9 3.3 9 7.3S17 18 12 18c-1 0-2-.1-2.9-.4L4 20l1.4-3.8C4 14.9 3 13 3 10.8 3 6.8 7 3.5 12 3.5z', 'M8 11h.01', 'M12 11h.01', 'M16 11h.01'],
  },
  neon: { group: 'komm', paths: ['M12 2.5l9.5 9.5-9.5 9.5L2.5 12z', 'M12 8l4 4-4 4-4-4z'] },
  // Web (Himmelblau)
  browser: { group: 'web', paths: GLOBE },
  phoneBrowser: { group: 'web', paths: GLOBE },
  // Wissen (Magenta)
  handbook: { group: 'wissen', paths: ['M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2v-13c-4 0-7 .5-9 2z', 'M12 6.5v13'] },
  pinnwand: { group: 'wissen', paths: ['M5 7h14v13H5z', circle(12, 5, 2), 'M8.5 12h7', 'M8.5 16h4'] },
  lexikon: { group: 'wissen', paths: ['M4 18V5a2 2 0 0 1 2-2h11v8', 'M4 18a2 2 0 0 1 2-2h5', 'M4 18a2 2 0 0 0 2 2h5', circle(17, 16.5, 3), 'M19.2 18.7 21.5 21'] },
  // Werkzeuge (Lime)
  terminal: { group: 'werkzeug', paths: ['M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z', 'M7 9l3 3-3 3', 'M12.5 15h4.5'] },
  // Eingangskorb mit Brief: das Postfach auf dem fremden Rechner, anders als der eigene Umschlag
  postfach: { group: 'komm', paths: ['M3 13h5l1.5 3h5L16 13h5v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z', 'M6 10V5h12v5', 'M6 5l6 4.5L18 5'] },
  // Bildschirm im Bildschirm: der fremde Rechner in einem Fenster auf dem eigenen
  fernwartung: { group: 'werkzeug', paths: ['M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z', 'M9 20.5h6', 'M12 17v3.5', 'M10 8h7v5h-7z', 'M6.5 8v5'] },
  dateien: { group: 'werkzeug', paths: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 10h18'] },
  netzkarte: { group: 'werkzeug', paths: [circle(5.5, 6, 2.5), circle(18.5, 6, 2.5), circle(12, 18, 2.5), 'M8 6h8', 'M6.8 8.2l3.9 7.6', 'M17.2 8.2l-3.9 7.6'] },
  // Schleife mit Pfeil um drei Zeilen: der Feed, der wieder von vorn beginnt
  feedlabor: { group: 'werkzeug', paths: ['M20 12a8 8 0 1 1-2.5-5.8', 'M20.5 3v4.5H16', 'M9 9.5h6', 'M9 12.5h6', 'M9 15.5h3.5'] },
  // Tafel auf zwei Beinen: neutral, kein Hinweis auf das Thema (Missionen 7 und 8)
  uebungsraum: { group: 'wissen', paths: ['M4 4h16v11H4z', 'M8 8h8', 'M8 11h5', 'M9 15l-2 6', 'M15 15l2 6'] },
  // Sicherheit (Violett)
  werkstatt: {
    group: 'sicherheit',
    paths: ['M15 3a5 5 0 0 0-4.6 7L3.6 16.8a1.8 1.8 0 0 0 2.6 2.6L13 12.6a5 5 0 0 0 7.5-4.8l-3 2.1-2.4-.9-.9-2.4 2.1-3A5 5 0 0 0 15 3z'],
  },
  kryptolabor: { group: 'sicherheit', paths: ['M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z', 'M8 11V8a4 4 0 0 1 8 0v3', 'M12 15v2'] },
  // Katze auf dem Dach, wie das Signet von Mission 9
  dachkatze: { group: 'werkzeug', paths: ['M6 2.5 9 5h5l3-2.5V8a5.5 5 0 0 1-11 0z', 'M8 13l-1.5 5.5', 'M15 13l1.5 5.5', 'M17 18.5c3.5-.5 4.5-3.5 3-6', 'M2 21.5l3.5-3h13l3.5 3'] },
  // Klemmbrett mit Häkchen (Mission 6)
  pruefstand: { group: 'werkzeug', paths: ['M7 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1', 'M9 3h6v4H9z', 'M9 14l2 2 4-4.5'] },
  pwmanager: { group: 'sicherheit', paths: [circle(8, 15.5, 4), 'M10.9 12.6 20 3.5', 'M17 6.5l2.2 2.2', 'M14.2 9.3l2 2'] },
};

/** Bediensymbole ohne eigene App (add-neon-optik D2): Farbe vom Text des Knopfs, ohne Schein. */
export type UiIconName = 'help' | 'heart' | 'device' | 'remote' | 'report' | 'folder' | 'file' | 'lock';

export const UI_ICONS: Record<UiIconName, IconDef> = {
  // Glühbirne statt 💡
  help: { paths: ['M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z', 'M9.5 18.5h5', 'M10.5 21h3'] },
  // Herz: „Hilfe für dich“ (nie mit der Glühbirne für Tipps zu verwechseln)
  heart: { paths: ['M12 20.5C6.5 16.5 3 13 3 9a4.5 4.5 0 0 1 9-1.2A4.5 4.5 0 0 1 21 9c0 4-3.5 7.5-9 11.5z'] },
  // Notebook statt 💻
  device: { paths: ['M5 5h14a1 1 0 0 1 1 1v9H4V6a1 1 0 0 1 1-1z', 'M2 19h20l-2-4H4z'] },
  // Zwei Pfeile statt ⇄
  remote: { paths: ['M4 8h15', 'M15 4l4 4-4 4', 'M20 16H5', 'M9 12l-4 4 4 4'] },
  // Blatt mit Haken (früher App „Bericht“): Reiter „Bericht verfassen“ in der Mail-App
  report: { paths: ['M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M14 3v5h5', 'M9 14.5l2 2 4-4'] },
  // Dateien und Sperren (statt 📁 📄 🔒)
  folder: { paths: ['M4 6h5l2 2.5h9a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z'] },
  file: { paths: ['M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M9.5 11.5h5', 'M9.5 15.5h5'] },
  lock: { paths: ['M6 11h12v9H6z', 'M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11'] },
};

/**
 * Gerätebilder der Netzwerkkarte: alle gleich stark und in Textfarbe. Kein Gerät sticht hervor, auch nicht das gesuchte.
 */
export const DEVICE_ICONS: Record<DeviceIconId, IconDef> = {
  router: { paths: ['M3 13h18v6H3z', 'M7 13V6', 'M17 13V6', 'M7 16h.01', 'M11 16h.01'] },
  laptop: { paths: ['M6 5h12v9H6z', 'M6 14l-3 5h18l-3-5'] },
  printer: { paths: ['M7 9V3h10v6', 'M7 17H4a1 1 0 0 1-1-1V9h18v7a1 1 0 0 1-1 1h-3', 'M7 14h10v7H7z'] },
  speaker: { paths: ['M6 3h12v18H6z', circle(12, 14.5, 3), 'M12 7.5h.01'] },
  camera: { paths: [circle(12, 9.5, 6.5), circle(12, 9.5, 2), 'M12 16v4', 'M8 20.5h8'] },
  projector: { paths: ['M3 8h18v9H3z', circle(15.5, 12.5, 2), 'M6.5 12.5H9', 'M6 17v2.5', 'M18 17v2.5'] },
  tablet: { paths: ['M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M17.5 11v2'] },
  drive: { paths: ['M3 5h18v6H3z', 'M3 13h18v6H3z', 'M6.5 8h.01', 'M6.5 16h.01', 'M11 8h6', 'M11 16h6'] },
  socket: { paths: ['M4 4h16v16H4z', circle(12, 12, 5), 'M10 12h.01', 'M14 12h.01'] },
  phone: { paths: ['M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M11 17.5h2'] },
  console: {
    paths: ['M7.5 7h9a4.5 4.5 0 0 1 4.4 5.6l-1 4a2 2 0 0 1-3.4.9L14 15h-4l-2.5 2.5a2 2 0 0 1-3.4-.9l-1-4A4.5 4.5 0 0 1 7.5 7z', 'M8 9.5v3', 'M6.5 11h3', 'M16 11h.01'],
  },
  server: { paths: ['M7 3h10v18H7z', 'M10 7h4', 'M10 10.5h4', 'M12 17h.01'] },
};
