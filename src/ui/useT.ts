import { useMemo } from 'react';
import { useGame } from '../engine/GameContext';
import { TEXTS, type TextKey } from '../content/de/texts';
import { WORLD_PARAMS } from '../content/de/world';
import { fillParams, resolveText } from '../logic/text';
import { parseLexLinks, plainText, type LexPart } from '../logic/lexikon';
import type { TextDef } from '../engine/types';

type Params = Record<string, string>;

/**
 * Liefert eine Funktion, die Texte im aktuellen Spielstil auflöst.
 * `t(key)` nimmt nur gültige Textschlüssel (Typfehler sonst); `t.def(text)` löst einen Text direkt auf
 * (z. B. gestaffelte Hinweise, die als Text-Definition vorliegen).
 *
 * Lexikon-Verweise (add-lexikon-verweise D1): `t` und `t.def` liefern immer Klartext ohne `[[…|…]]` (Vorschau,
 * Benachrichtigung, Ansagen, Titel). Nur `t.rich`/`t.richDef` liefern Teile mit Verweisen für `GameText`. Die Auszeichnung
 * wird vor dem Einsetzen der Platzhalter gelesen, damit ein Spielername nie einen Verweis erzeugen kann.
 */
export function useT() {
  const { state } = useGame();
  const style = state.settings.style;
  const name = state.name ?? '';
  return useMemo(
    () => {
      const params = (p: Params) => ({ ...WORLD_PARAMS, name, ...p });
      const toDef = (key: TextKey | Exclude<TextDef, string>): TextDef => (typeof key === 'string' ? TEXTS[key] : key);
      const plain = (def: TextDef, p: Params) => fillParams(plainText(resolveText(def, style)), params(p));
      const rich = (def: TextDef, p: Params): LexPart[] =>
        parseLexLinks(resolveText(def, style)).map((part) => (typeof part === 'string' ? fillParams(part, params(p)) : part));
      return Object.assign((key: TextKey | Exclude<TextDef, string>, p: Params = {}) => plain(toDef(key), p), {
        def: (def: TextDef, p: Params = {}) => plain(def, p),
        rich: (key: TextKey | Exclude<TextDef, string>, p: Params = {}) => rich(toDef(key), p),
        richDef: (def: TextDef, p: Params = {}) => rich(def, p),
      });
    },
    [style, name],
  );
}
