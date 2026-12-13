import type { AppId } from '../engine/types';

/**
 * Symbol einer App (Schnittstelle zu `add-neon-optik`, design.md D20): dekorativ (`aria-hidden`), feste Breite 1,2 rem.
 * Bis das neue Icon-Set kommt, das heutige Symbol der Desktop-Liste.
 */
const ICONS: Partial<Record<AppId, string>> = {
  mail: '✉',
  handbook: '📖',
  browser: '🌐',
  chat: '◆',
  pinnwand: '📌',
  werkstatt: '🔧',
  terminal: '>_',
  dateien: '🗂',
  netzkarte: '🖧',
  kryptolabor: '🔐',
  pwmanager: '🗝',
  lexikon: '📚',
  messages: '💬',
  phoneBrowser: '🌐',
  neon: '◆',
};

export function appIconChar(app: AppId): string {
  return Object.hasOwn(ICONS, app) ? (ICONS[app] ?? '') : '';
}

export function AppIcon({ app }: { app: AppId }) {
  return (
    <span className="app-icon" aria-hidden="true">
      {appIconChar(app)}
    </span>
  );
}
