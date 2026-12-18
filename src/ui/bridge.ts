/**
 * Kleine Brücken zwischen Teilen der Oberfläche, die sich nicht kennen (Hilfe-Panel, Desktop, Terminal).
 *
 * - Eingabezeile des Terminals: Chips (Hinweise im Stil user) schreiben hier hinein. Geschrieben wird nur in die
 *   Eingabezeile, ausgeführt erst mit Enter (Terminal-Spec „Anklickbare Ausgaben“).
 * - App öffnen: z. B. „Auftrag öffnen“ im Hilfe-Panel während der Grenze.
 * - Browser-Seite öffnen: Link in einer Chat-Nachricht (Mission 3: kiste.example).
 * - Gerät in der Netzwerkkarte zeigen: Knopf „In der Karte zeigen“ im Hilfe-Panel (Mission 3, Stil user).
 */
import type { AppId, PageId } from '../engine/types';

/** Ein Zuhörer meldet `false`, wenn er den Wert ablehnt (z. B. App nicht freigeschaltet). */
type Listener<T> = (value: T) => boolean | void;

/**
 * Ohne Zuhörer (z. B. Terminal noch nicht geöffnet) wird der letzte Wert gemerkt und beim Anmelden zugestellt.
 * `send` meldet, ob der Wert angenommen oder gemerkt wurde; `discard` verwirft einen gemerkten Wert.
 */
function channel<T>() {
  const listeners = new Set<Listener<T>>();
  let pending: { v: T } | null = null;
  return {
    send: (v: T): boolean => {
      if (listeners.size === 0) {
        pending = { v };
        return true;
      }
      return [...listeners].map((l) => l(v) !== false).some(Boolean);
    },
    discard: () => {
      pending = null;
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

const browserPage = channel<PageId>();
const mapDevice = channel<string>();

export const onBrowserPage = browserPage.listen;
export const onMapDevice = mapDevice.listen;

/** Öffnet den Browser auf einer Seite; geht der Browser nicht auf, entfällt der Seitenwunsch. */
export function openBrowserPage(page: PageId): boolean {
  if (!requestOpenApp('browser')) return false;
  browserPage.send(page);
  return true;
}

const mailBox = channel<'own' | 'kiste'>();
export const onMailBox = mailBox.listen;

/** Öffnet die Mail-App im Postfach der Kiste (Hilfe „Mail zeigen“, Mission 4); geht die App nicht auf, entfällt der Wunsch. */
export function showKisteInbox(): boolean {
  if (!requestOpenApp('mail')) return false;
  mailBox.send('kiste');
  return true;
}

/** Öffnet die Netzwerkkarte und wählt das Gerät aus; geht die Karte nicht auf, entfällt die Auswahl. */
export function showOnMap(id: string): boolean {
  if (!requestOpenApp('netzkarte')) return false;
  mapDevice.send(id);
  return true;
}

/** Öffnet das Terminal und schreibt den Befehl in die Eingabezeile; geht das Terminal nicht auf, entfällt der Vorschlag. */
export function suggestTerminalIfOpened(text: string): boolean {
  if (!requestOpenApp('terminal')) {
    terminalInput.discard();
    return false;
  }
  suggestToTerminal(text);
  return true;
}

const handbookEntry = channel<string>();
/** Handbuch-Eintrag zeigen (Verweis aus dem Lexikon-Fenster, add-lexikon-verweise D3); die Handbuch-App hört zu. */
export const showHandbookEntry = handbookEntry.send;
export const onHandbookEntry = handbookEntry.listen;

const handbookVideo = channel<string>();
/**
 * Handbuch-Eintrag mit aufgeklapptem Video zeigen (Brücke aus der Einführungskarte, design.md D9): Fokus auf
 * „Abspielen“, gestartet wird nichts. Meldet `false`, wenn der Eintrag gesperrt ist.
 */
export const showHandbookVideo = handbookVideo.send;
export const onHandbookVideo = handbookVideo.listen;
