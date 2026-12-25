import { BEATS } from '../content/de/story';
import { HANDBOOK } from '../content/de/handbook';
import { MISSIONS } from '../content/de/missions';
import { MAILS } from '../content/de/mails';
import { CLUES } from '../content/de/clues';
import { REPORTS } from '../content/de/reports';
import { PLAYER_AVATARS, PLAYER_COLORS } from '../content/de/people';
import { DEFAULT_SETTINGS } from './initial';

const PLAYER_AVATAR_IDS: readonly PlayerAvatarId[] = PLAYER_AVATARS.map((a) => a.id);
const PLAYER_COLOR_IDS: readonly PlayerColorId[] = PLAYER_COLORS.map((c) => c.id);
import { TEXTS, type TextKey } from '../content/de/texts';
import { BACKGROUND_IDS, DEFAULT_BACKGROUND } from '../content/de/backgrounds';
import { PASSWORD_CODES } from '../logic/password';
import { decodeCode, encodeCode, InvalidCodeError } from '../logic/saveCodec';
import { LIMITS } from './limits';
import { withoutLexikonSearch, initialTerminal, sanitizeTermLine } from '../logic/terminal';
import { advance, overlayOf, RANKS } from './reducer';
import { validDial, validMarks } from '../logic/registers';
import { HOSTS } from '../content/de/agpc';
import { ROUND_DIAL, ROUNDS } from '../content/de/feed';
import { FEED_EVENTS } from './types';
import { access, findNode, visiblePath } from '../logic/fs';
import { validCryptoState } from '../logic/crypto';
import { initialNetState, validNetState } from '../logic/net';
import { accessById } from '../content/de/zugaenge';
import { GATE_PLAY_EVENT, MISSION_CLOSED_EVENT, SAVE_VERSION, type AccessState, type AppId, type Attempt, type Beat, type ChatMessage, type ConvId, type CryptoState, type GameState, type NetState, type PageId, type PlayerAvatarId, type PlayerColorId, type ChoiceId, type PuzzleState, type RemoteState, type Speaker, type TermLine, type TerminalState } from './types';

export const STORAGE_KEY = 'whoami-hacker.save';

export { SAVE_VERSION };

/** Längste Code-Zeichenfolge, die `importCode` überhaupt anschaut (echte Codes haben wenige KB). */
export const MAX_CODE_LENGTH = 65_536;

const MAX_ITEMS: number = LIMITS.items;
const MAX_STRING: number = LIMITS.string;

/** Gespeicherte App-IDs (ohne das abgeleitete `lexikon`). Exportiert für den Symboltest (add-neon-optik 2.3). */
export const APPS: readonly AppId[] = [
  'messages', 'phoneBrowser', 'neon', 'browser', 'mail', 'handbook', 'chat', 'pinnwand', 'werkstatt', 'terminal', 'dateien', 'netzkarte',
  'kryptolabor', 'pwmanager', 'feedlabor', 'pruefstand', 'uebungsraum', 'dachkatze',
];
const SPEAKERS: readonly Speaker[] = ['nyx', 'raptor', 'demir', 'pixel', 'kiwi'];
const CONVS: readonly ConvId[] = ['ayla', 'nyx', 'fake'];
const PAGES: readonly PageId[] = ['neon-home', 'neon-team', 'fotobox-mika', 'fotobox-login', 'kiste-home'];
const STYLES = ['user', 'admin', 'root'] as const;
const FONT_SIZES = ['normal', 'gross', 'sehrgross'] as const;
const RESULTS = ['success', 'near', 'fail', 'repeat'] as const;
const ATTEMPT_CODES = [...PASSWORD_CODES, 'repeat'] as const;
const SCENES = ['phone', 'desktop'] as const;

const bad = (what: string): never => {
  throw new InvalidCodeError(`Ungültiges Feld: ${what}`);
};

const isRecord = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

function str(x: unknown, what: string, max = MAX_STRING): string {
  if (typeof x !== 'string' || x.length > max) return bad(what);
  return x;
}

function int(x: unknown, what: string, min: number, max: number): number {
  if (typeof x !== 'number' || !Number.isInteger(x) || x < min || x > max) return bad(what);
  return x;
}

function list(x: unknown, what: string): unknown[] {
  if (!Array.isArray(x) || x.length > MAX_ITEMS) return bad(what);
  return x;
}

function oneOf<T extends string>(x: unknown, allowed: readonly T[], what: string): T {
  if (typeof x !== 'string' || !(allowed as readonly string[]).includes(x)) return bad(what);
  return x as T;
}

function strings(x: unknown, what: string): string[] {
  return list(x, what).map((v) => str(v, what));
}

function known(x: unknown, what: string, allowed: (id: string) => boolean): string[] {
  return strings(x, what).map((v) => (allowed(v) ? v : bad(what)));
}

/** Nur Textschlüssel, die es gibt: Ein manipulierter Code kann keine fremden Texte einschleusen. */
function textKey(x: unknown, what: string): TextKey {
  const k = str(x, what);
  return has(TEXTS, k) ? (k as TextKey) : bad(what);
}

function choiceId(x: unknown, what: string): ChoiceId {
  const c = str(x, what, 40);
  return has(TEXTS, `choice.${c}`) ? (c as ChoiceId) : bad(what);
}

function bool(x: unknown, what: string): boolean {
  return typeof x === 'boolean' ? x : bad(what);
}

function allEffects(beats: Beat[]) {
  return beats.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
}

/** Overlay-IDs, die die Story kennt. */
function overlayIds(beats: Beat[]): Set<string> {
  const ids = new Set<string>();
  for (const e of allEffects(beats)) {
    const id = overlayOf(e);
    if (id) ids.add(id);
  }
  return ids;
}

function commandIds(beats: Beat[]): Set<string> {
  const ids = new Set<string>();
  for (const e of allEffects(beats)) if (e.type === 'unlockCommand') ids.add(e.cmd);
  return ids;
}

function message(x: unknown): ChatMessage {
  if (!isRecord(x)) return bad('messages');
  const textId = textKey(x.textId, 'messages');
  const out: ChatMessage = { id: str(x.id, 'messages', 40), conv: oneOf(x.conv, CONVS, 'messages'), textId };
  if (x.choices !== undefined) {
    out.choices = strings(x.choices, 'messages').map((c) => choiceId(c, 'messages'));
  }
  if (x.link !== undefined) out.link = oneOf(x.link, PAGES, 'messages');
  if (x.from !== undefined) out.from = oneOf(x.from, SPEAKERS, 'messages');
  return out;
}

/** Pfade, die die Story per Effekt `grant` freigeben kann (z. B. Lenas Kopie in Mission 2). */
function grantablePaths(beats: Beat[]): string[] {
  return beats.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]).flatMap((e) => (e.type === 'grant' ? [e.path] : []));
}

/**
 * Verbundener Rechner (v7) bzw. Stand eines Geräts (v11). Nur bekannte Rechner (`Object.hasOwn`), existierende Ordner
 * und bekannte Prozesse. Zustimmungen nur für Pfade, die eine `grant`-Freigabe der Story kennt: Ein manipulierter Code
 * kann keine Wege um Sperren herum einschleusen.
 */
function remoteState(x: unknown, beats: Beat[], flags: readonly string[], what = 'remote'): RemoteState | null {
  if (x === null) return null;
  if (!isRecord(x) || typeof x.host !== 'string' || !Object.hasOwn(HOSTS, x.host)) return bad(what);
  const host = HOSTS[x.host as keyof typeof HOSTS];
  let cwd = str(x.cwd, 'remote');
  if (!findNode(host.root, cwd)?.children) bad('remote');
  // Ordner, deren Flag fehlt, gibt es noch nicht (Mission 4): zurück in den Home-Ordner statt Hänger.
  if (!visiblePath(host.root, cwd, flags)) cwd = host.home;
  const killed = known(x.killed, 'remote', (id) => host.processes.some((p) => p.id === id));
  const grantable = grantablePaths(beats);
  const granted = known(x.granted, 'remote', (g) => grantable.includes(g) && !!findNode(host.root, g));
  if (access(host.root, cwd, granted) === 'denied') bad('remote');
  return { host: host.id, cwd, killed, granted };
}

/**
 * Netzwerkzustand (v8). Nur mit einem Rechner mit Netz in der Sitzung oder im Gerätestand (v11, design.md D3); nur IDs
 * aus dessen `NetDef` (über `Map` bzw. `Object.hasOwn`), ein bekannter DNS-Server. Fremdes wird abgelehnt.
 */
function netState(x: unknown, remote: RemoteState | null, devices: readonly RemoteState[] = []): NetState | null {
  const withNet = [remote, ...devices].find((d): d is RemoteState => !!d && !!HOSTS[d.host].net);
  const def = withNet ? HOSTS[withNet.host].net : undefined;
  // Angemeldet an einem Rechner mit Netz, aber ohne Netzwerkzustand (manipuliert): Anfangszustand statt Hänger.
  // Abgemeldet bleibt er leer; die nächste Anmeldung legt ihn an.
  if (x === null) return def && remote && HOSTS[remote.host].net ? initialNetState(def) : null;
  if (!isRecord(x)) return bad('net');
  if (!def) return bad('net');
  const ids = (v: unknown) => list(v, 'net').map((id) => str(id, 'net', 40));
  const state: NetState = { discovered: ids(x.discovered), scanned: ids(x.scanned), flagged: ids(x.flagged), dns: str(x.dns, 'net', 40) };
  return validNetState(def, state) ? state : bad('net');
}

/**
 * Krypto-Zustand (v9). Nur IDs aus `uebergabe.ts` bzw. `postfach.ts` (über `Map`), keine Doppelten,
 * `decrypted` ⊆ `verified`. Fremdes (z. B. `__proto__`) wird abgelehnt.
 */
function cryptoState(x: unknown): CryptoState | null {
  if (x === null) return null;
  if (!isRecord(x)) return bad('crypto');
  const ids = (v: unknown) => list(v, 'crypto').map((id) => str(id, 'crypto', 40));
  const state: CryptoState = { verified: ids(x.verified), decrypted: ids(x.decrypted), marked: ids(x.marked) };
  return validCryptoState(state) ? state : bad('crypto');
}

/** Markierungen (v12): nur Aufgaben und Kennungen aus `MARK_TASKS`, keine Doppelten, höchstens `max`. */
function marksState(x: unknown): GameState['marks'] {
  if (!isRecord(x)) return bad('marks');
  return Object.fromEntries(Object.entries(x).map(([task, items]) => (validMarks(task, items) ? [task, [...items]] : bad('marks'))));
}

/** Regler (v12): nur Kennungen aus `DIALS`, ganze Zahlen innerhalb der Grenzen. */
function dialsState(x: unknown): GameState['dials'] {
  if (!isRecord(x)) return bad('dials');
  return Object.fromEntries(Object.entries(x).map(([dial, value]) => (validDial(dial, value) ? [dial, value] : bad('dials'))));
}

function attempt(x: unknown): Attempt {
  if (!isRecord(x)) return bad('attempts');
  return {
    // Kein Klartext: Eingaben aus alten Ständen (Feld `candidate`) werden bewusst nicht übernommen.
    result: oneOf(x.result, RESULTS, 'attempts'),
    code: oneOf(x.code, ATTEMPT_CODES, 'attempts'),
  };
}

/** Der Verlauf ist kein Fortschritt: Ein zu langer Text wird gekürzt, statt den ganzen Stand zu verwerfen. */
const logText = (x: unknown): string => (typeof x === 'string' ? x.slice(0, LIMITS.string) : bad('terminal'));

const TERM_KINDS = ['in', 'out', 'err'] as const;

function termLine(x: unknown): TermLine {
  if (!isRecord(x)) return bad('terminal');
  const line: TermLine = { kind: oneOf(x.kind, TERM_KINDS, 'terminal'), key: str(x.key, 'terminal', 40) };
  if (x.params !== undefined) {
    if (!isRecord(x.params)) return bad('terminal');
    const entries = Object.entries(x.params);
    if (entries.length > 8) bad('terminal');
    line.params = Object.fromEntries(entries.map(([k, v]) => [str(k, 'terminal', 40), logText(v)]));
  }
  return line;
}

/** Fehlt der Verlauf (Export-Code, alter Stand), gilt der Anfangswert. */
function terminal(x: unknown): TerminalState {
  if (x === undefined) return initialTerminal();
  if (!isRecord(x) || !Array.isArray(x.lines) || !Array.isArray(x.history)) return bad('terminal');
  return withoutLexikonSearch({
    // Unbekannte oder manipulierte Zeilen entfallen still, statt das Spiel beim Anzeigen abstürzen zu lassen.
    lines: x.lines
      .slice(-LIMITS.terminalLines)
      .map(termLine)
      .flatMap((l) => sanitizeTermLine(l) ?? []),
    history: x.history.slice(-LIMITS.terminalHistory).map(logText),
  });
}

function puzzle(x: unknown, now: number): PuzzleState | null {
  if (x === null) return null;
  if (!isRecord(x)) return bad('puzzle');
  return {
    id: str(x.id, 'puzzle', 40),
    level: int(x.level, 'puzzle', 0, 3),
    fails: int(x.fails, 'puzzle', 0, 1_000_000),
    totalFails: int(x.totalFails, 'puzzle', 0, 1_000_000),
    // Zeitstempel und Angebot gelten nur für die laufende Sitzung: Nyx soll nach dem Laden nicht sofort Hilfe anbieten.
    lastProgressAt: now,
    offeredAtLevel: -1,
    styleSuggested: bool(x.styleSuggested, 'puzzle'),
  };
}

// ---- Migration ------------------------------------------------------------

type Raw = Record<string, unknown>;

/** Beat-Reihenfolge der Version 1, eingefroren: Spätere Story-Änderungen dürfen alte Indizes nicht verschieben. */
const V1_BEAT_IDS = [
  'p2-phone', 'p3-hidden', 'p4-name', 'p5-nyx', 'p7-reallife', 'p8-kodex', 'p9-signal', 'm1-desktop', 'm3-profile', 'm4-board',
  'm7-hack', 'm8-workshop', 'm10-report', 'm11-check', 'm12-whoami', 'm13-spark', 'm13-export', 'ende',
] as const;

/** `MIGRATIONS[n]` hebt einen Stand von Version n auf n + 1. */
const MIGRATIONS: Record<number, (raw: Raw, beats: Beat[]) => Raw> = {
  // v1 → v2: Beat als ID statt als Index speichern.
  1: (raw) => {
    const { beat, ...rest } = raw;
    const index = int(beat, 'beat', -1, V1_BEAT_IDS.length - 1);
    return { ...rest, version: 2, beatId: index === -1 ? null : V1_BEAT_IDS[index] };
  },
  // v2 → v3: Login-Versuche ohne Klartext (nur Kategorie und Ergebnis).
  2: (raw) => {
    const attempts = Array.isArray(raw.attempts)
      ? raw.attempts.map((a) => (isRecord(a) ? { result: a.result, code: a.code } : a))
      : raw.attempts;
    return { ...raw, version: 3, attempts };
  },
  // v3 → v4: Terminal-Verlauf kommt dazu (fehlt er, setzt `normalize` den Anfangswert).
  3: (raw) => ({ ...raw, version: 4 }),
  // v4 → v5: Das Ende von Mission 1 ist ein einziges Abschluss-Overlay. Die Beats `m13-export` und `ende`
  // und die Overlays `export` und `end` entfallen; wer dort stand, landet im Abschluss (`m13-spark`, `rank-1`).
  4: (raw) => {
    const { beatId, overlay, ...rest } = raw;
    const entfallen = overlay === 'export' || overlay === 'end';
    return {
      ...rest,
      version: 5,
      beatId: beatId === 'm13-export' || beatId === 'ende' ? 'm13-spark' : beatId,
      // Hatte jemand ein altes Overlay offen, erscheint der Abschluss (mit Export-Code) noch einmal.
      overlay: entfallen ? 'rank-1' : overlay,
    };
  },
  // v5 → v6: Notebook-Einstellungen. Fehlende Werte bekommen den Standard (Rahmen an, auch für bestehende Stände;
  // Hintergrund „Raster“). Vorhandene Werte bleiben unangetastet und werden von `normalize` streng geprüft.
  5: (raw) => {
    const st = isRecord(raw.settings) ? raw.settings : null;
    if (!st) return { ...raw, version: 6 };
    return {
      ...raw,
      version: 6,
      settings: { ...st, frame: st.frame === undefined ? true : st.frame, background: st.background === undefined ? DEFAULT_BACKGROUND : st.background },
    };
  },
  // v6 → v7: Mission 2 bringt den verbundenen Rechner (`remote`). Ältere Stände sind mit keinem verbunden.
  6: (raw) => ({ ...raw, version: 7, remote: null }),
  // v7 → v8: Mission 3 bringt den Netzwerkzustand (`net`). Ältere Stände haben kein Netz.
  7: (raw) => ({ ...raw, version: 8, net: null }),
  // v8 → v9: Mission 4 bringt den Krypto-Zustand (`crypto`). Ältere Stände haben noch nichts geprüft.
  8: (raw) => ({ ...raw, version: 9, crypto: null }),
  // v9 → v10: Orientierung (design.md D6). Lesestand statt Menge `unread`.
  9: (raw) => migrateV9(raw),
  // v10 → v11: Anmeldung an fremden Geräten (design.md D11). Zugänge, Gerätestand, Passwort-Manager.
  10: (raw, beats) => migrateV10(raw, beats),
  // v11 → v12: Markierungen und Regler für die Missionen ab 5 (prepare-social-missionen D4). Ältere Stände haben keine.
  // Neue Missionen erhöhen die Version nicht: Ihre Kennungen stehen in den Registern, nicht in der Struktur.
  11: (raw) => ({ ...raw, version: 12, marks: {}, dials: {} }),
};

/** Zugang je Mission (design.md D11): Jede Mission mit Fernanmeldung hat genau ein Gerät und einen Zugang. */
const MISSION_ACCESS = [
  { first: 'm2-post', auftrag: 'm2-auftrag', end: 'm2-glow', access: 'm2-ag-pc' },
  { first: 'm3-post', auftrag: 'm3-auftrag', end: 'm3-flare', access: 'm3-kiste-netz' },
  { first: 'm4-post', auftrag: 'm4-auftrag', end: 'm4-neon', access: 'm4-kiste-ag' },
] as const;

/**
 * v10 → v11 (design.md D11). Der Zugang ergibt sich aus der Beat-ID: Mitten in einer Mission bleibt die Sitzung mit
 * aktivem Zugang; im Rang-Beat und im `*-post` der nächsten Mission ist abgemeldet und der Zugang der vorigen Mission
 * beendet. Ein Stand nach der Werkstatt von Mission 1 bekommt den eingerichteten Passwort-Manager. `net` und `crypto`
 * bleiben. Was nicht passt, prüft `normalize`.
 */
function migrateV10(raw: Raw, beats: Beat[]): Raw {
  const index = (id: string) => beats.findIndex((b) => b.id === id);
  const at = typeof raw.beatId === 'string' ? index(raw.beatId) : -1;
  const flags = Array.isArray(raw.flags) ? raw.flags.filter((f): f is string => typeof f === 'string') : [];
  let apps = Array.isArray(raw.apps) ? [...raw.apps] : raw.apps;
  let handbook = Array.isArray(raw.handbook) ? [...raw.handbook] : raw.handbook;
  const newFlags = [...flags];
  const addFlag = (f: string) => {
    if (!newFlags.includes(f)) newFlags.push(f);
  };
  // Mission 1: nach der Werkstatt (ab `m10-report`) ist der Passwort-Manager eingerichtet, ohne „Neu“.
  if (at >= 0 && at >= index('m10-report')) {
    if (Array.isArray(apps) && !apps.includes('pwmanager')) apps = [...apps, 'pwmanager'];
    if (Array.isArray(handbook) && !handbook.includes('passwort-manager')) handbook = [...handbook, 'passwort-manager'];
    addFlag('pwmanager.setup');
  }
  const access: AccessState[] = [];
  let remote = raw.remote;
  // `devices` bekommt den letzten Stand der Sitzung (v10 kannte nur einen Rechner zur Zeit).
  const devices: unknown[] = [];
  for (const [i, m] of MISSION_ACCESS.entries()) {
    const auftrag = index(m.auftrag);
    const end = index(m.end);
    if (at < 0 || auftrag < 0 || at < auftrag) continue;
    // Stände eines Direkteinstiegs kennen frühere Missionen nicht.
    const direct = MISSION_ACCESS.findIndex((x) => flags.includes(`start.direct:${x.first.slice(0, 2)}`));
    if (direct > i) continue;
    access.push({ id: m.access, active: at < end });
  }
  // Mitten in einer Mission bleibt die Sitzung; im Rang-Beat oder danach ist abgemeldet.
  const midMission = access.some((a) => a.active);
  if (isRecord(remote)) {
    devices.push(remote);
    if (!midMission) remote = null;
  }
  if (access.length > 0) addFlag('login.learned');
  return { ...raw, version: 11, apps, handbook, flags: newFlags, access, devices, remote };
}

/**
 * v9 → v10 (design.md D6): `unread` (Menge ohne Zahl) wird zum Lesestand `readUpTo`. Eine Unterhaltung ohne
 * Ungelesenes gilt als ganz gelesen, sonst genau ihre letzte Nachricht als ungelesen (ehrliche Untergrenze). Mails mit
 * ausgeführter Aktion gelten als gelesen, ebenso alle außer der zuletzt angekommenen. Was nicht passt, prüft `normalize`.
 */
function migrateV9(raw: Raw): Raw {
  const { unread, ...rest } = raw;
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  const unreadList = Array.isArray(unread) ? unread : [];
  const readUpTo: Record<string, number> = {};
  for (const c of CONVS) {
    const n = messages.filter((m) => isRecord(m) && m.conv === c).length;
    if (n > 0) readUpTo[c] = unreadList.includes(c) ? n - 1 : n;
  }
  const mails = Array.isArray(raw.mails) ? raw.mails.filter((m): m is string => typeof m === 'string') : [];
  const flags = Array.isArray(raw.flags) ? raw.flags : [];
  let readMails = mails.filter((id, i) => flags.includes(`mail.action:${id}`) || i < mails.length - 1);
  const stringFlags = flags.filter((f): f is string => typeof f === 'string');
  // Gesendete Berichte (design.md D17): Vorbelegung des Formulars übernehmen, Antwort-Mail gelesen nachtragen.
  // Berichte von Missionen vor einem Direkteinstieg (`start.direct:mN`) bleiben ausdrücklich außen vor.
  const order: readonly string[] = ['prolog', 'm1', 'm2', 'm3', 'm4'];
  const directAt = order.findIndex((m) => stringFlags.includes(`start.direct:${m}`));
  const sentReports: GameState['sentReports'] = [];
  const newMails = [...mails];
  for (const def of Object.values(REPORTS)) {
    if (!stringFlags.includes(def.sentEvent)) continue;
    if (directAt >= 0 && order.indexOf(def.mission) < directAt) continue;
    const options = def.sections.flatMap((s) =>
      s.options.filter((o) => (o.flag ? stringFlags.includes(o.flag) : o.kind === 'required') && (o.kind === 'required' || o.kind === 'ok')).map((o) => o.id),
    );
    sentReports.push({ id: def.id, options });
    if (def.replyMail && !newMails.includes(def.replyMail)) newMails.push(def.replyMail);
    if (def.replyMail && !readMails.includes(def.replyMail)) readMails = [...readMails, def.replyMail];
  }
  // App „Bericht“ entfällt: Stand sie in `newApps`, wird die Mail neu; sonst gilt das aktive Formular als gesehen.
  // Ab Mission 2 setzte v9 `report.opened:<id>` schon selbst beim Öffnen; nur Mission 1 (mika) kannte das Flag nicht.
  const apps = Array.isArray(raw.apps) ? raw.apps.filter((a) => a !== 'bericht') : raw.apps;
  let newApps = Array.isArray(raw.newApps) ? raw.newApps : [];
  let newFlags = [...flags];
  const hadApp = Array.isArray(raw.apps) && raw.apps.includes('bericht');
  if (newApps.includes('bericht')) {
    newApps = newApps.filter((a) => a !== 'bericht');
    if (!newApps.includes('mail')) newApps = [...newApps, 'mail'];
  } else if (hadApp) {
    const last = [...stringFlags].reverse().find((f) => f.startsWith('report.def:'));
    const id = last ? last.slice('report.def:'.length) : 'mika';
    const opened = `report.opened:${id}`;
    if (id === 'mika' && !newFlags.includes(opened)) newFlags = [...newFlags, opened];
  }
  // Ab Mission 2: Formular freigegeben, aber nie geöffnet und nicht gesendet → die Mail ist „Neu“ wie im normalen
  // Ablauf über den Effekt `report` (Review Kann 2).
  const lastDef = [...stringFlags].reverse().find((f) => f.startsWith('report.def:'));
  const lastId = lastDef?.slice('report.def:'.length);
  if (lastId && Object.hasOwn(REPORTS, lastId) && !newFlags.includes(`report.opened:${lastId}`) && !stringFlags.includes(REPORTS[lastId].sentEvent)) {
    if (!newApps.includes('mail')) newApps = [...newApps, 'mail'];
  }
  // Pinnwand (design.md D18): Alle vorhandenen Karten gelten als gesehen, nach dem Laden ist nichts neu.
  const cluesSeen = Array.isArray(raw.clues) ? raw.clues.length : 0;
  // Eigener Avatar und Farbe (D19): Standard, bis die Spieler:in wählt.
  if (isRecord(rest.settings)) rest.settings = { ...rest.settings, avatar: DEFAULT_SETTINGS.avatar, color: DEFAULT_SETTINGS.color };
  return { ...rest, version: 10, readUpTo, readMails, sentReports, cluesSeen, mails: newMails, apps, newApps, flags: newFlags };
}

/** Lesestand je Unterhaltung (v10): nur bekannte Unterhaltungen, Werte auf 0 bis Zahl der Nachrichten begrenzt. */
function readUpToState(x: unknown, messages: readonly ChatMessage[]): Partial<Record<ConvId, number>> {
  if (!isRecord(x)) return bad('readUpTo');
  const out: Partial<Record<ConvId, number>> = {};
  for (const c of CONVS) {
    if (!Object.hasOwn(x, c)) continue;
    const v = x[c];
    if (typeof v !== 'number' || !Number.isFinite(v)) bad('readUpTo');
    const n = messages.filter((m) => m.conv === c).length;
    out[c] = Math.min(Math.max(0, Math.floor(v as number)), n);
  }
  return out;
}

/** Hebt einen gespeicherten Stand schrittweise auf `SAVE_VERSION`. */
export function migrate(raw: unknown, beats: Beat[] = BEATS): Raw {
  if (!isRecord(raw)) throw new InvalidCodeError('Das ist kein Spielstand.');
  let data: Raw = raw;
  const first = data.version;
  if (typeof first !== 'number' || !Number.isInteger(first) || first < 1) {
    throw new InvalidCodeError('Das ist kein Spielstand.');
  }
  let version: number = first;
  if (version > SAVE_VERSION) {
    throw new InvalidCodeError('Dieser Spielstand stammt aus einer neueren Version des Spiels.', true);
  }
  while (version < SAVE_VERSION) {
    data = MIGRATIONS[version](data, beats);
    version = data.version as number;
  }
  return data;
}

// ---- Validierung ----------------------------------------------------------

/**
 * Prüft einen Stand der aktuellen Version und baut den Zustand aus geprüften Feldern neu auf
 * (kein Durchreichen des Eingabeobjekts). Wirft `InvalidCodeError`.
 */
export function normalize(raw: Raw, now: number, beats: Beat[] = BEATS): GameState {
  const beatIndex = raw.beatId === null ? -1 : beats.findIndex((b) => b.id === raw.beatId);
  if (beatIndex === -1 && raw.beatId !== null) bad('beatId');

  const overlays = overlayIds(beats);
  const commands = commandIds(beats);

  if (!isRecord(raw.settings)) bad('settings');
  const st = raw.settings as Raw;

  if (!isRecord(raw.chosen)) bad('chosen');
  const entries = Object.entries(raw.chosen as Raw);
  if (entries.length > MAX_ITEMS) bad('chosen');
  const chosen: Record<string, ChoiceId> = Object.fromEntries(entries.map(([k, v]) => [str(k, 'chosen', 40), choiceId(v, 'chosen')]));

  const name = raw.name === null ? null : str(raw.name, 'name', 16);
  const overlay = raw.overlay === null ? null : known([raw.overlay], 'overlay', (o) => overlays.has(o))[0];
  const tip = raw.tip === null ? null : textKey(raw.tip, 'tip');
  const unlockedCommands = known(raw.commands, 'commands', (c) => commands.has(c));
  const handbook = known(raw.handbook, 'handbook', (id) => HANDBOOK.some((h) => h.id === id));
  // Handbuch „Terminal“ (add-themen-einfuehrungen, design.md D7): Stände von vor dem Eintrag bekommen ihn, sobald
  // `whoami` freigeschaltet ist. Abgeleitet beim Laden, ohne Versionswechsel und ohne „Neu“.
  if (unlockedCommands.includes('whoami') && !handbook.includes('terminal')) handbook.push('terminal');

  const state: GameState = {
    version: SAVE_VERSION,
    beat: beatIndex,
    scene: oneOf(raw.scene, SCENES, 'scene'),
    settings: {
      style: oneOf(st.style, STYLES, 'settings'),
      fontSize: oneOf(st.fontSize, FONT_SIZES, 'settings'),
      effects: bool(st.effects, 'settings'),
      frame: bool(st.frame, 'settings'),
      background: oneOf(st.background, BACKGROUND_IDS, 'settings'),
      // Darstellung (design.md D19): Unbekannte IDs werden durch den Standard ersetzt, nicht abgelehnt.
      avatar: PLAYER_AVATAR_IDS.includes(st.avatar as PlayerAvatarId) ? (st.avatar as PlayerAvatarId) : DEFAULT_SETTINGS.avatar,
      color: PLAYER_COLOR_IDS.includes(st.color as PlayerColorId) ? (st.color as PlayerColorId) : DEFAULT_SETTINGS.color,
    },
    name,
    rank: int(raw.rank, 'rank', -1, RANKS.length - 1),
    // Unbekannte App-IDs (z. B. die frühere App „Bericht“) entfallen still (save-system, design.md D17).
    apps: appList(raw.apps, 'apps'),
    newApps: appList(raw.newApps, 'newApps'),
    commands: unlockedCommands,
    handbook,
    newHandbook: known(raw.newHandbook, 'newHandbook', (id) => HANDBOOK.some((h) => h.id === id)),
    mails: known(raw.mails, 'mails', (id) => has(MAILS, id)),
    pages: oneOfList(raw.pages, PAGES, 'pages'),
    messages: list(raw.messages, 'messages').map(message),
    chosen,
    readUpTo: {},
    // Unbekannte oder nicht (mehr) vorhandene Mail-IDs entfallen still (design.md D6).
    readMails: [],
    sentReports: sentReportList(raw.sentReports),
    cluesSeen: 0,
    blocked: oneOfList(raw.blocked, CONVS, 'blocked'),
    clues: known(raw.clues, 'clues', (id) => has(CLUES, id)),
    attempts: attemptList(raw.attempts),
    flags: strings(raw.flags, 'flags'),
    overlay,
    tip,
    puzzle: puzzle(raw.puzzle, now),
    terminal: terminal(raw.terminal),
    toast: null,
    counter: int(raw.counter, 'counter', 0, 1_000_000),
    remote: null,
    devices: [],
    access: accessList(raw.access),
    login: null,
    net: null,
    crypto: cryptoState(raw.crypto),
    marks: marksState(raw.marks),
    dials: dialsState(raw.dials),
  };
  // Alle Runden gelaufen, aber ohne ihr Ereignis: Die letzte Runde noch einmal anbieten, sonst fehlt der Knopf (Mission 5).
  if (state.dials[ROUND_DIAL] >= ROUNDS && !state.flags.includes(FEED_EVENTS.loop)) state.dials = { ...state.dials, [ROUND_DIAL]: ROUNDS - 1 };
  const remote = remoteState(raw.remote, beats, state.flags);
  const devices = deviceList(raw.devices, beats, state.flags);
  // Eine Sitzung gibt es nur mit einem aktiven Zugang für ihr Gerät (design.md D11).
  if (remote && !state.access.some((a) => a.active && accessById(a.id)?.host === remote.host)) bad('remote');
  const readMails = [...new Set(strings(raw.readMails, 'readMails'))].filter((id) => state.mails.includes(id));
  // Gesehene Karten: ganze Zahl, höchstens alle vorhandenen (manipulierte Werte werden gekappt, nicht abgelehnt).
  const cluesSeen = Math.min(int(raw.cluesSeen, 'cluesSeen', 0, LIMITS.items), state.clues.length);
  return { ...state, remote, devices, net: netState(raw.net, remote, devices), readUpTo: readUpToState(raw.readUpTo, state.messages), readMails, cluesSeen };
}

/**
 * Geteilte Zugänge (v11): nur bekannte Kennungen (`Object.hasOwn`), keine Doppelten, höchstens ein aktiver je Gerät,
 * nur die Felder `id` und `active`. Fremdes wie `__proto__` oder ein Passwortfeld wird abgelehnt.
 */
function accessList(x: unknown): AccessState[] {
  const out: AccessState[] = [];
  for (const a of list(x, 'access')) {
    if (!isRecord(a) || Object.keys(a).some((k) => k !== 'id' && k !== 'active')) return bad('access');
    const id = str(a.id, 'access', 40);
    const def = accessById(id);
    if (!def || out.some((o) => o.id === id)) return bad('access');
    const active = bool(a.active, 'access');
    if (active && out.some((o) => o.active && accessById(o.id)?.host === def.host)) return bad('access');
    out.push({ id, active });
  }
  return out;
}

/** Stand je Gerät (v11): höchstens ein Eintrag je Gerät, Prüfung wie bei der Sitzung. */
function deviceList(x: unknown, beats: Beat[], flags: readonly string[]): RemoteState[] {
  const out: RemoteState[] = [];
  for (const d of list(x, 'devices')) {
    const r = remoteState(d, beats, flags, 'devices');
    if (!r || out.some((o) => o.host === r.host)) return bad('devices');
    out.push(r);
  }
  return out;
}

function attemptList(x: unknown): Attempt[] {
  if (!Array.isArray(x)) return bad('attempts');
  return x.slice(-LIMITS.attempts).map(attempt);
}

function appList(x: unknown, what: string): AppId[] {
  return [...new Set(strings(x, what))].filter((a): a is AppId => (APPS as readonly string[]).includes(a));
}

/** Gesendete Berichte (v10): nur bekannte Berichte und Optionen, jeder höchstens einmal, Länge begrenzt. */
function sentReportList(x: unknown): GameState['sentReports'] {
  if (!Array.isArray(x)) return bad('sentReports');
  const out: GameState['sentReports'] = [];
  for (const r of x.slice(0, LIMITS.items)) {
    if (!isRecord(r) || typeof r.id !== 'string' || !Object.hasOwn(REPORTS, r.id) || out.some((o) => o.id === r.id)) continue;
    const known = new Set(REPORTS[r.id].sections.flatMap((s) => s.options.map((o) => o.id)));
    out.push({ id: r.id, options: [...new Set(strings(r.options, 'sentReports'))].filter((o) => known.has(o)) });
  }
  return out;
}

function oneOfList<T extends string>(x: unknown, allowed: readonly T[], what: string): T[] {
  return list(x, what).map((v) => oneOf(v, allowed, what));
}

/**
 * Stellt ein Overlay wieder her, das zum aktiven Beat gehört und noch nicht geschlossen wurde,
 * damit der Beat nicht hängen bleibt (Overlay-Beats laufen nur über `overlay.closed:<id>` weiter).
 */
function restoreOverlay(s: GameState, beats: Beat[]): GameState {
  const beat = beats[s.beat];
  if (!beat || s.overlay || beat.until.length === 0) return s;
  if (beat.until.every((f) => s.flags.includes(f))) return s;
  for (const e of beat.enter) {
    const id = overlayOf(e);
    if (!id) continue;
    const closes =
      beat.until.includes(`overlay.closed:${id}`) || (e.type === 'missionEnd' && beat.until.includes(MISSION_CLOSED_EVENT(e.mission))) || (id === 'name' && beat.until.includes('name.chosen'));
    if (closes) return { ...s, overlay: id };
  }
  return s;
}

/**
 * Schutzrahmen: Ein dauerhafter Stand oder Code steht nie in einer heiklen Mission. Das Freigabe-Flag allein lässt sich am
 * oder vor dem Tor sauber entfernen, dort wartet dann die Vorwarnung. Dahinter ist nicht mehr zu trennen, was aus der
 * Mission stammt (Nachrichten, Karten, Regler, Terminal), deshalb wird der Stand abgelehnt.
 */
function outsideSensitive(s: GameState, beats: Beat[]): GameState {
  for (const m of MISSIONS) {
    if (!m.sensitive) continue;
    const gate = beats.findIndex((b) => b.id === `${m.id}-tor`);
    const end = beats.findIndex((b) => b.id === `${m.id}-ende`);
    if (gate < 0 || end < 0 || s.beat <= gate) continue;
    const open = s.beat < end || (s.beat === end && !s.flags.includes(MISSION_CLOSED_EVENT(m.id)));
    if (open || s.flags.includes(GATE_PLAY_EVENT(m.id))) return bad('sensitive');
  }
  const flags = s.flags.filter((f) => !f.startsWith('gate.play:'));
  return flags.length === s.flags.length ? s : { ...s, flags };
}

const settle = (s: GameState, now: number, beats: Beat[]) => advance(restoreOverlay(s, beats), beats, now);

/** Ein Pfad für Laden und Import: migrieren, prüfen, Sitzungsdaten zurücksetzen, ggf. in neue Inhalte weiterschalten. */
export function restoreState(raw: unknown, now: number = Date.now(), beats: Beat[] = BEATS): GameState {
  return settle(outsideSensitive(normalize(migrate(raw, beats), now, beats), beats), now, beats);
}

/** Wie `restoreState`, aber für den laufenden Stand einer heiklen Mission aus dem sessionStorage (nur `loadTab`). */
export function restoreRun(raw: unknown, now: number = Date.now(), beats: Beat[] = BEATS): GameState {
  return settle(normalize(migrate(raw, beats), now, beats), now, beats);
}

/** Speicherformat: wie `GameState`, aber mit `beatId` statt Index. */
export function serialize(state: GameState, beats: Beat[] = BEATS): Raw {
  // Der Anmelde-Wartezustand (`login`, design.md D2) und der Ordner auf dem eigenen Laptop werden nie gespeichert.
  const { beat, version: _version, attempts, login: _login, ownCwd: _ownCwd, ...rest } = state;
  return {
    ...rest,
    // Suchwörter aus dem Lexikon werden nie gespeichert (prepare-social-missionen D7).
    terminal: withoutLexikonSearch(rest.terminal),
    // Klartext der Eingaben (`key`) bleibt im Arbeitsspeicher.
    attempts: attempts.map(({ result, code }) => ({ result, code })),
    version: SAVE_VERSION, beatId: beat < 0 ? null : (beats[beat]?.id ?? null),
  };
}

// ---- localStorage und Export-Code -----------------------------------------

/** Speichert den Stand. `false`: Speicher voll oder gesperrt (z. B. privater Modus), das Spiel läuft ohne Speichern weiter. */
export function saveLocal(state: GameState, storage?: Storage): boolean {
  try {
    (storage ?? localStorage).setItem(STORAGE_KEY, JSON.stringify(serialize(state)));
    return true;
  } catch {
    return false;
  }
}

/** Laufende heikle Mission, nur im sessionStorage dieses Tabs (`logic/sensitive.ts`). */
export const TAB_KEY = 'whoami-hacker.tab';
export const BACKUP_KEY = `${STORAGE_KEY}:backup`;

/** Roher gespeicherter Stand: Damit erkennt ein Tab, ob ein anderer inzwischen gespeichert hat. `undefined`: gesperrt. */
export function readLocalRaw(storage?: Storage): string | null | undefined {
  try {
    return (storage ?? localStorage).getItem(STORAGE_KEY);
  } catch {
    return undefined;
  }
}

/**
 * Kennung des laufenden Spiels, neben dem Spielstand: Sie wechselt mit „Neues Spiel“, „Mission wählen“ und „Code laden“.
 * Daran merkt ein alter Tab, dass sein Spiel ersetzt wurde, auch wenn das neue weniger weit ist. Zufällig, sagt nichts aus.
 */
export const GAME_KEY = 'whoami-hacker.game';
export function readGameId(): string | null {
  try {
    return localStorage.getItem(GAME_KEY);
  } catch {
    return null;
  }
}
/** Neue Kennung vergeben; `null`, wenn sie sich nicht speichern lässt. */
export function newGameId(): string | null {
  const id = Math.random().toString(36).slice(2);
  try {
    localStorage.setItem(GAME_KEY, id);
    return id;
  } catch {
    return readGameId();
  }
}

export interface LoadResult {
  state: GameState | null;
  /** true, wenn ein Spielstand da war, aber nicht gelesen werden konnte (Rohdaten liegen dann unter `BACKUP_KEY`). */
  rejected: boolean;
}

/** Wie `loadLocal`, meldet aber zusätzlich, ob ein vorhandener Stand verworfen wurde. Der Rohstand wird vorher gesichert. */
export function loadLocalResult(storage: Storage = localStorage, now: number = Date.now()): LoadResult {
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { state: null, rejected: false };
    return { state: restoreState(JSON.parse(raw), now), rejected: false };
  } catch {
    if (raw) {
      try {
        storage.setItem(BACKUP_KEY, raw);
      } catch {
        // Sicherung nicht möglich: nichts weiter zu tun.
      }
    }
    return { state: null, rejected: !!raw };
  }
}

export function loadLocal(storage: Storage = localStorage, now: number = Date.now()): GameState | null {
  return loadLocalResult(storage, now).state;
}

/** Roher, zuletzt verworfener Spielstand (oder null). */
export function readBackup(storage: Storage = localStorage): string | null {
  try {
    return storage.getItem(BACKUP_KEY);
  } catch {
    return null;
  }
}

/** Löscht alles, was das Spiel gespeichert hat: Spielstand, Sicherungskopie und die laufende heikle Mission im Tab. */
export function clearLocal(storage?: Storage): void {
  for (const remove of [
    () => (storage ?? localStorage).removeItem(STORAGE_KEY),
    () => (storage ?? localStorage).removeItem(BACKUP_KEY),
    () => (storage ?? localStorage).removeItem(GAME_KEY),
    () => sessionStorage.removeItem(TAB_KEY),
  ])
    try {
      remove();
    } catch {
      // Gesperrter Speicher: nichts zu löschen.
    }
}

/** Export-Code (Format 2, komprimiert). Ohne den Terminal-Verlauf: Er ist kein Fortschritt und würde den Code verlängern. */
export async function exportCode(state: GameState): Promise<string> {
  const { terminal: _terminal, ...rest } = serialize(state);
  return encodeCode(rest);
}

/** Liest einen Export-Code. Wirft `InvalidCodeError` mit verständlicher Meldung, ohne irgendetwas zu verändern. */
export async function importCode(code: string, now: number = Date.now()): Promise<GameState> {
  if (code.length > MAX_CODE_LENGTH) throw new InvalidCodeError('Der Code ist zu lang. Hast du aus Versehen zu viel kopiert?', true);
  return restoreState(await decodeCode(code), now);
}
