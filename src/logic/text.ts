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
