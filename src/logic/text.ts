import { UI, type UiKey } from '../content/de/ui';
import type { Style, TextDef } from '../engine/types';

/** Liefert die Fassung für den Spielstil; fehlt sie, die Standardfassung (admin). */
export function resolveText(def: TextDef, style: Style): string {
  if (typeof def === 'string') return def;
  return def[style] ?? def.admin;
}

/** Ersetzt Platzhalter wie `{name}`. Unbekannte Platzhalter bleiben stehen. */
export function fillParams(text: string, params: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, key: string) => (key in params ? params[key] : m));
}

/** Feste Beschriftung aus `content/de/ui.ts`; der Schlüssel ist typgeprüft. */
export function ui(key: UiKey, params: Record<string, string> = {}): string {
  // Nur eigene Schlüssel: Ein fremder Wert (z. B. aus einem manipulierten Spielstand) darf nie auf `Object.prototype` greifen.
  return Object.hasOwn(UI, key) ? fillParams(UI[key], params) : String(key);
}
