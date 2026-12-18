import { plainText } from './lexikon';
import { GAME_COMMANDS } from './terminal';
import { initialState } from '../engine/initial';
import { LIMITS } from '../engine/limits';
import type { AppId, GameState, PageId, Settings, StartProfile, Style, TextDef } from '../engine/types';
import { HANDBOOK } from '../content/de/handbook';
import { MAILS } from '../content/de/mails';
import { CLUES } from '../content/de/clues';
import { TEXTS, HINTS } from '../content/de/texts';
import { introByText } from '../content/de/intros';
import { UI } from '../content/de/ui';
import { BOOKMARKS, EXAMPLE_TEXTS, HIDDEN_WORD, PAGE_URLS, PROFILES, TEAM, WORLD_PARAMS } from '../content/de/world';
import { fillParams, resolveText } from './text';
import { listDir, readFile } from './fs';
import { HOSTS } from '../content/de/agpc';
import { reportFormActive } from './report';
import { accessById } from '../content/de/zugaenge';

/**
 * Legt ein Startprofil über den Anfangszustand (design.md D6/D7): Rang, Szene, Apps, Befehle, Handbuch-Einträge,
 * Seiten und Flags. Nichts davon gilt als „neu“ (`newApps`/`newHandbook` bleiben leer), und es gibt keine Funde,
 * Versuche, Nachrichten, Mails, Antworten, Rätsel oder Terminal-Verlauf.
 */
export function buildStartState(profile: StartProfile, settings: Settings, name: string): GameState {
  const base = initialState(settings);
  const unique = <T,>(xs: readonly T[]) => [...new Set(xs)];
  return {
    ...base,
    name: name.slice(0, LIMITS.name),
    rank: profile.rank,
    scene: profile.scene,
    apps: unique(profile.apps),
    commands: unique(profile.commands),
    handbook: unique(profile.handbook),
    pages: unique(profile.pages),
    flags: unique(['start.direct', ...profile.flags]),
  };
}

const STYLES: Style[] = ['user', 'admin', 'root'];

/** Ein Text in allen drei Stilen, mit eingesetzten Weltdaten (so, wie ihn das Spiel anzeigen kann: Verweise als Linktext). */
function allStyles(def: TextDef, name: string): string[] {
  return STYLES.map((st) => fillParams(plainText(resolveText(def, st)), { ...WORLD_PARAMS, name }));
}

const uiWithPrefix = (...prefixes: string[]) =>
  Object.entries(UI)
    .filter(([k]) => prefixes.some((p) => k.startsWith(p)))
    .map(([, v]) => v);
const textsWithPrefix = (prefix: string, name: string) =>
  Object.entries(TEXTS)
    .filter(([k]) => k.startsWith(prefix))
    .flatMap(([, v]) => allStyles(v as TextDef, name));

/** Was eine Seite anzeigt (Texte und Weltdaten). */
function pageTexts(page: PageId): string[] {
  const common = [PAGE_URLS[page]];
  switch (page) {
    case 'neon-home':
      return [...common, ...uiWithPrefix('site.home'), HIDDEN_WORD];
    case 'neon-team':
      return [...common, ...uiWithPrefix('site.team'), JSON.stringify(TEAM)];
    case 'fotobox-mika':
      return [...common, ...uiWithPrefix('site.foto')];
    case 'fotobox-login':
      return [...common, ...uiWithPrefix('site.login')];
    case 'kiste-home':
      return [...common, ...uiWithPrefix('site.kiste')];
  }
}

/** Ausgaben, die nur mit einem verbundenen Netz erscheinen (Mission 3). */
const NET_UI_PREFIXES = ['term.net.', 'term.ipconfig.', 'term.ping.', 'term.router.', 'term.scan.', 'term.dns.', 'term.trace.', 'term.challenge.weg'];

/** Befehle, die Netz-Ausgaben erzeugen (Mission 3). */
export const NET_COMMANDS = ['ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute'];

/**
 * Terminal-Texte, die aus dem Spielstand erreichbar sind: Hilfe nur zu freigeschalteten Befehlen
 * (`term.help.<cmd>`, `term.detail.<cmd>`, `term.example.<cmd>`), Netz-Ausgaben nur mit Netz und mit einem
 * freigeschalteten Netz-Befehl (Mission 4 verbindet mit dem kiste-pc, schaltet aber keine Netz-Befehle frei).
 */
function terminalTexts(state: GameState): string[] {
  const netReachable = state.net !== null && state.commands.some((c) => NET_COMMANDS.includes(c));
  return Object.entries(UI)
    .filter(([k]) => k.startsWith('term.'))
    .filter(([k]) => {
      const cmd = /^term\.(?:help|detail|example)\.([a-z]+)$/.exec(k)?.[1];
      if (cmd && GAME_COMMANDS.includes(cmd as (typeof GAME_COMMANDS)[number])) return state.commands.includes(cmd);
      return netReachable || !NET_UI_PREFIXES.some((p) => k.startsWith(p));
    })
    .map(([, v]) => v);
}

/** Was eine App ohne weiteren Story-Fortschritt anzeigt. Nachrichten, Mails und Funde stehen im Spielstand selbst. */
function appTexts(app: AppId, name: string, state: GameState): string[] {
  switch (app) {
    case 'werkstatt':
      return [JSON.stringify(EXAMPLE_TEXTS), ...uiWithPrefix('werk.')];
    case 'mail':
      // Das Bericht-Formular liegt in der Mail-App (design.md D17); seine Texte sind nur bei aktivem Formular erreichbar.
      return reportFormActive(state) ? textsWithPrefix('bericht.', name) : [];
    case 'pinnwand':
      return uiWithPrefix('pinn.');
    case 'terminal':
      return terminalTexts(state);
    case 'pwmanager':
      // Einrichtungskarten und Liste; Zugänge stehen im Spielstand selbst (Gerät, Konto, wer geteilt hat).
      return [...uiWithPrefix('pw.'), ...state.access.map((a) => JSON.stringify(accessById(a.id) ?? ''))];
    case 'browser':
    case 'phoneBrowser':
      return BOOKMARKS.map(([, label]) => label);
    default:
      return [];
  }
}

/** Alle Texte, die aus einem Spielstand heraus erreichbar sind (ohne weitere Story-Schritte). */
export function reachableTexts(state: GameState): string[] {
  const name = state.name ?? '';
  // Zahlen (Zeitstempel, Zähler) sind keine Texte; sonst fände „2014“ zufällig etwas in einem Zeitstempel.
  const serialized = JSON.stringify(state, (_k, v: unknown) => (typeof v === 'number' ? undefined : v));
  const texts: string[] = [serialized];
  for (const id of state.handbook) {
    const h = HANDBOOK.find((e) => e.id === id);
    if (h) texts.push(h.title, h.core, plainText(h.short), plainText(h.deep), ...(h.realLife ?? []));
  }
  for (const page of state.pages) texts.push(...pageTexts(page));
  for (const id of state.mails) {
    const m = MAILS[id];
    if (m) texts.push(m.from, m.subject, ...allStyles(m.body, name), m.permission ?? '', m.action?.label ?? '');
  }
  for (const m of state.messages) {
    texts.push(...allStyles(TEXTS[m.textId], name), JSON.stringify(PROFILES[m.conv]));
    // Einführungskarte (topic-intros): alle Schritte gehören zur Nachricht.
    for (const step of introByText(m.textId)?.steps ?? []) texts.push(...allStyles(step.text, name));
    for (const c of m.choices ?? []) texts.push(...allStyles(TEXTS[`choice.${c}`], name));
  }
  for (const id of state.clues) texts.push(JSON.stringify(CLUES[id] ?? ''));
  for (const app of state.apps) texts.push(...appTexts(app, name, state));
  if (state.puzzle) texts.push(...(HINTS[state.puzzle.id] ?? []).flatMap((h) => allStyles(h, name)));
  texts.push(...remoteFileTexts(state));
  return texts;
}

/**
 * Dateien des verbundenen Rechners, die Terminal oder Dateien-App lesen können (Review M4, S5): alle sichtbaren und
 * zugänglichen Dateien, auch versteckte (`ls -a`), mit den Flags des Spielstands.
 */
function remoteFileTexts(state: GameState): string[] {
  const host = state.remote && Object.hasOwn(HOSTS, state.remote.host) ? HOSTS[state.remote.host] : undefined;
  if (!host || !(state.apps.includes('terminal') || state.apps.includes('dateien'))) return [];
  const { granted } = state.remote!;
  const texts: string[] = [];
  const walk = (path: string) => {
    for (const e of listDir(host.root, path, granted, true, state.flags)) {
      texts.push(e.name);
      if (e.type === 'dir') walk(e.path);
      else if (e.type === 'file') texts.push(...(readFile(host.root, e.path, granted, state.flags) ?? []).map((l) => l.text));
    }
  };
  walk('/');
  return texts;
}

/**
 * Sucht Lösungsmarker im serialisierten Spielstand und in allen daraus erreichbaren Texten (Handbuch, Seiten, Mails,
 * Nachrichten, Apps), ohne Beachtung der Groß-/Kleinschreibung. Liefert die gefundenen Marker, sonst eine leere Liste.
 */
export function findSolutionLeaks(state: GameState, markers: readonly string[]): string[] {
  const haystack = reachableTexts(state).join('\n').toLowerCase();
  return markers.filter((m) => m.trim() !== '' && haystack.includes(m.toLowerCase()));
}
