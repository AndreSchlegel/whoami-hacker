/**
 * Kleine Brücken zwischen Teilen der Oberfläche, die sich nicht kennen (Hilfe-Panel, Desktop, Terminal).
 *
 * - Eingabezeile des Terminals: Chips (Hinweise im Stil user) schreiben hier hinein. Geschrieben wird nur in die
 *   Eingabezeile, ausgeführt erst mit Enter (Terminal-Spec „Anklickbare Ausgaben“).
 * - App öffnen: z. B. „Auftrag öffnen“ im Hilfe-Panel während der Grenze.
 */
import type { AppId } from '../engine/types';

type Listener<T> = (value: T) => void;

/** Ohne Zuhörer (z. B. Terminal noch nicht geöffnet) wird der letzte Wert gemerkt und beim Anmelden zugestellt. */
function channel<T>() {
  const listeners = new Set<Listener<T>>();
  let pending: { v: T } | null = null;
  return {
    send: (v: T) => {
      if (listeners.size === 0) pending = { v };
      else listeners.forEach((l) => l(v));
    },
    listen: (l: Listener<T>) => {
      listeners.add(l);
      if (pending) {
        const p = pending;
        pending = null;
        l(p.v);
      }
      return () => {
        listeners.delete(l);
      };
    },
  };
}

const terminalInput = channel<string>();
const appOpen = channel<AppId>();

export const suggestToTerminal = terminalInput.send;
export const onTerminalSuggest = terminalInput.listen;
export const requestOpenApp = appOpen.send;
export const onOpenAppRequest = appOpen.listen;
