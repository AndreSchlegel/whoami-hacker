/**
 * Krypto-Befehle für Mission 4 (design.md A5): `caesar`, `haeufigkeit`, `pruefsumme`, `entschluessele`. Rein, ohne
 * React und ohne Spielzustand: Sie lesen nur Dateien aus den Inhaltsdaten, die auf dem verbundenen Rechner sichtbar
 * sind, und erzeugen gespeicherte Zeilen (Schlüssel + Parameter) und Ereignisse. Eingaben werden auf 64 Zeichen gekürzt,
 * Nachschlagen nur über `Map` bzw. eigene Schlüssel. Ein Schlüssel landet nie in einer Zeile oder im Verlauf.
 */
import { HOSTS } from '../content/de/agpc';
import { ui } from './text';
import { findNode, isDir, type Resolved } from './fs';
import { caesarShift, CHECKSUM_FORMAT, EMPTY_CRYPTO, fileChecksum, fileText, frequencies } from './crypto';
import { BACKUP_KEY, CLUE_KEY, SECRET_MASK, cryptoFileByPath, HASH_OPEN_FLAG, KEY_OPEN_FLAG, NOTE_CHECKSUM } from '../content/de/uebergabe';
import { CRYPTO_EVENTS as EV, type CryptoState, type FileLine, type FsNode, type HostDef, type TermLine } from '../engine/types';
import { ownFileNode } from '../content/de/ownFiles';
import type { UiKey } from '../content/de/ui';

/** Die Krypto-Befehle (Reihenfolge wie in `help`). */
export const CRYPTO_COMMANDS = ['caesar', 'haeufigkeit', 'pruefsumme', 'entschluessele'] as const;
export type CryptoCommand = (typeof CRYPTO_COMMANDS)[number];

/** Längste Eingabe je Argument (design.md A5). */
export const MAX_CRYPTO_ARG = 64;

export { SECRET_MASK };

/** Verschiebung: ganze Zahl 0–25 ohne führende Nullen. */
const SHIFT = /^(?:\d|1\d|2[0-5])$/;
/** Häufigste Buchstaben in der Ausgabe von `haeufigkeit`. */
const FREQ_ROWS = 6;
/** Zeichen der ersten Zeile je Verschiebung bei `caesar alle`. */
const ALL_WIDTH = 24;

export interface CryptoEnv {
  /** Verweis auf eine Datei in gespeicherten Zeilen: mit `host` auf einem fremden Gerät, ohne auf dem eigenen Laptop. */
  ref: (path: string) => Record<string, string>;
  flags: readonly string[];
  crypto: CryptoState;
  clues: readonly string[];
  /** Pfad auflösen (mit Sperren und Flags), wie `cat`. */
  resolve: (input: string) => Resolved;
  /** Fehlermeldung zu einem nicht aufgelösten Pfad samt Ereignis (unbekannt: Fehlversuch). */
  pathError: (r: Exclude<Resolved, { ok: true }>) => CryptoOutput;
}

export interface CryptoOutput {
  lines: TermLine[];
  events: string[];
  failed?: boolean;
  crypto?: CryptoState;
}

const out = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'out', key, params } : { kind: 'out', key });
const err = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'err', key, params } : { kind: 'err', key });
const usage = (cmd: CryptoCommand): CryptoOutput => ({ lines: [err('crypto.usage', { cmd })], events: [] });
const notYet: CryptoOutput = { lines: [err('notYet')], events: [] };

/** Datei auflösen: Fehler (unbekannt, gesperrt, Ordner) oder Knoten mit kanonischem Pfad. */
function fileArg(env: CryptoEnv, input: string): { ok: true; path: string; node: FsNode } | { ok: false; out: CryptoOutput } {
  const r = env.resolve(input);
  if (!r.ok) return { ok: false, out: env.pathError(r) };
  if (isDir(r.node)) return { ok: false, out: { lines: [err('isDir', { name: r.node.name })], events: [] } };
  return { ok: true, path: r.path, node: r.node };
}

const add = (xs: readonly string[], x: string) => (xs.includes(x) ? [...xs] : [...xs, x]);

function caesar(args: string[], env: CryptoEnv): CryptoOutput {
  const [shiftArg, fileInput] = args;
  if (!shiftArg || !fileInput) return usage('caesar');
  const all = shiftArg.toLowerCase() === 'alle';
  if (!all && !SHIFT.test(shiftArg)) return { lines: [err('crypto.shiftRange')], events: [EV.invalid] };
  const f = fileArg(env, fileInput);
  if (!f.ok) return f.out;
  if (!f.node.lines?.length) return { lines: [err('crypto.notText', { name: f.node.name })], events: [EV.invalid] };
  const def = cryptoFileByPath(f.path);
  const ref = env.ref(f.path);
  if (all) {
    const lines: TermLine[] = [out('caesar.allHead')];
    for (let a = 1; a <= 25; a += 2) lines.push(out('caesar.all', { ...ref, a: String(a), ...(a + 1 <= 25 ? { b: String(a + 1) } : {}) }));
    return { lines, events: def?.shift !== undefined ? [EV.caesarTry(def.id)] : [] };
  }
  const shift = Number(shiftArg);
  const lines = [out('caesar.head', { shift: String(shift) }), ...f.node.lines.map((_l, n) => out('caesar.line', { ...ref, n: String(n), shift: String(shift) }))];
  if (def?.shift === undefined) return { lines, events: [] };
  if (shift !== def.shift) return { lines, events: [EV.caesarTry(def.id)] };
  // Kontextbindung: Kiwis Gruß reagiert nur in seinem Beat und nur bis zum Abschicken des Berichts.
  const open = (!def.readFlag || env.flags.includes(def.readFlag)) && !(def.closedFlag && env.flags.includes(def.closedFlag));
  return { lines, events: open ? [EV.caesarRead(def.id)] : [] };
}

function haeufigkeit(args: string[], env: CryptoEnv): CryptoOutput {
  if (!args[0]) return usage('haeufigkeit');
  const f = fileArg(env, args[0]);
  if (!f.ok) return f.out;
  const top = frequencies(fileText(f.node)).slice(0, FREQ_ROWS);
  if (!top.length) return { lines: [err('crypto.notText', { name: f.node.name })], events: [EV.invalid] };
  const def = cryptoFileByPath(f.path);
  return {
    lines: [out('freq.head', { name: f.node.name }), ...top.map((x) => out('freq.row', { letter: x.letter, count: String(x.count) }))],
    events: def ? [EV.freqShown(def.id)] : [],
  };
}

function pruefsumme(args: string[], env: CryptoEnv): CryptoOutput {
  const [fileInput, value] = args;
  if (!fileInput) return usage('pruefsumme');
  // Vergleichen erst im Prüfsummen-Beat (Flag), auch wenn ein Spielstand den Befehl schon früher kennt.
  if (value !== undefined && !env.flags.includes(HASH_OPEN_FLAG)) return notYet;
  if (value !== undefined && !CHECKSUM_FORMAT.test(value)) return { lines: [err('hash.format')], events: [EV.invalid] };
  const f = fileArg(env, fileInput);
  if (!f.ok) return f.out;
  const sum = fileChecksum(f.node);
  const def = cryptoFileByPath(f.path);
  const lines = [out('hash.value', { name: f.node.name, sum })];
  if (value === undefined) return { lines, events: def ? [EV.hashShown(def.id)] : [] };
  const same = sum === value.toUpperCase();
  lines.push(out(same ? 'hash.match' : 'hash.diff'));
  // Fortschritt nur mit dem Wert aus der Notiz; ein anderer Wert ist erlaubt, bringt aber nichts (kein Fehlversuch).
  if (value.toUpperCase() !== NOTE_CHECKSUM || !def) return { lines, events: [EV.hashOther] };
  if (!same) return { lines, events: [EV.hashDiff(def.id)] };
  return { lines, events: [EV.hashMatch(def.id)], crypto: { ...env.crypto, verified: add(env.crypto.verified, def.id) } };
}

function entschluessele(args: string[], env: CryptoEnv): CryptoOutput {
  if (!env.flags.includes(KEY_OPEN_FLAG)) return notYet;
  const [fileInput, keyInput] = args;
  if (!fileInput || !keyInput) return usage('entschluessele');
  const f = fileArg(env, fileInput);
  if (!f.ok) return f.out;
  // Erfundene .kiste-Dateien: erst die Prüfsumme (auch die gefälschte Datei landet hier), dann der Schlüssel.
  if (!f.node.blob) return { lines: [err('decrypt.notEncrypted', { name: f.node.name })], events: [EV.invalid] };
  const def = cryptoFileByPath(f.path);
  if (!def || !env.crypto.verified.includes(def.id)) {
    // Schon als abweichend geprüft: nicht „Prüf erst“, sondern „passt nicht“ (Review Kann 2).
    const mismatch = def !== undefined && env.flags.includes(`hash.diff:${def.id}`);
    return { lines: [err(mismatch ? 'decrypt.mismatch' : 'decrypt.unverified')], events: def ? [EV.decryptUnverified(def.id)] : [] };
  }
  if (!f.node.blob.encrypted) return { lines: [err('decrypt.notEncrypted', { name: f.node.name })], events: [EV.invalid] };
  // Der Schlüssel wirkt erst, wenn er auf dem zweiten Weg angekommen ist (Wahl „Telefon“ legt die Karte an, Review S1).
  // Vorher zählt auch ein getippter Schlüssel nicht, und es gibt keinen Fehlversuch.
  if (!env.clues.includes(CLUE_KEY)) return { lines: [err('decrypt.noCard')], events: [] };
  const key = keyInput === SECRET_MASK ? BACKUP_KEY : keyInput;
  if (key.toUpperCase() !== BACKUP_KEY) return { lines: [err('decrypt.wrong')], events: [EV.decryptWrong], failed: true };
  const ref = env.ref(f.path);
  const items = f.node.blob.encrypted.contents.map((_c, n) => out('decrypt.item', { ...ref, n: String(n) }));
  const first = !env.crypto.decrypted.includes(def.id);
  return {
    lines: [...(first ? [out('crypto.hack')] : []), out(first ? 'decrypt.ok' : 'decrypt.already', { name: f.node.name }), ...items],
    events: [EV.decryptOk(def.id)],
    crypto: { ...env.crypto, decrypted: add(env.crypto.decrypted, def.id) },
  };
}

const HANDLERS = new Map<CryptoCommand, (args: string[], env: CryptoEnv) => CryptoOutput>([
  ['caesar', caesar],
  ['haeufigkeit', haeufigkeit],
  ['pruefsumme', pruefsumme],
  ['entschluessele', entschluessele],
]);

/** Führt einen Krypto-Befehl aus; Argumente werden auf 64 Zeichen gekürzt. */
export function runCrypto(cmd: CryptoCommand, args: string[], env: Omit<CryptoEnv, 'crypto'> & { crypto: CryptoState | null | undefined }): CryptoOutput {
  const fn = HANDLERS.get(cmd);
  if (!fn) return { lines: [], events: [] };
  return fn(
    args.map((a) => a.slice(0, MAX_CRYPTO_ARG)),
    { ...env, crypto: env.crypto ?? EMPTY_CRYPTO },
  );
}

/**
 * Ersetzt bei `entschluessele` den Schlüssel durch „•••“ (Eingabezeile und Verlauf, design.md D11). Erkennt auch
 * Schreibweisen mit „ü“ und Tippfehler am Wortende, damit ein echter Schlüssel nie gespeichert wird.
 */
/** Findet den Schlüssel überall in einer Eingabe, ohne Beachtung der Schreibweise. */
const KEY_RE = new RegExp(BACKUP_KEY.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');

/**
 * Ersetzt jedes Vorkommen des Schlüssels durch „•••“, egal in welchem Befehl und an welcher Stelle (Review S2).
 * `entschluessele` behandelt „•••“ wie den Schlüssel von der Pinnwand; ohne Karte wirkt beides nicht.
 */
export function hideKey(text: string): string {
  return text.replace(KEY_RE, SECRET_MASK);
}

export function maskSecret(text: string): string {
  const [left, ...rest] = text.split('|');
  const tokens = left.trim().split(/\s+/);
  const word = (tokens[0] ?? '').toLowerCase().replace(/ü/g, 'ue');
  if (!word.startsWith('entschl') || tokens.length < 3) return text;
  const lead = /^\s*/.exec(left)?.[0] ?? '';
  const masked = `${lead}${tokens[0]} ${tokens[1]} ${SECRET_MASK}`;
  return rest.length ? [`${masked} `, ...rest].join('|') : masked;
}

// ---- Gespeicherte Zeilen: Parameter, Prüfung, Text ----------------------------

/** Erlaubte Parameter je Krypto-Zeilenschlüssel (für `sanitizeTermLine`). */
export const CRYPTO_LINE_PARAMS: Record<string, readonly string[]> = {
  'crypto.usage': ['cmd'],
  'crypto.shiftRange': [],
  'crypto.notText': ['name'],
  'crypto.hack': [],
  'caesar.head': ['shift'],
  'caesar.line': ['host', 'file', 'n', 'shift'],
  'caesar.allHead': [],
  'caesar.all': ['host', 'file', 'a', 'b'],
  'freq.head': ['name'],
  'freq.row': ['letter', 'count'],
  'hash.value': ['name', 'sum'],
  'hash.match': [],
  'hash.diff': [],
  'hash.format': [],
  'decrypt.ok': ['name'],
  'decrypt.already': ['name'],
  'decrypt.item': ['host', 'file', 'n'],
  'decrypt.wrong': [],
  'decrypt.unverified': [],
  'decrypt.notEncrypted': ['name'],
  'decrypt.noCard': [],
  'decrypt.mismatch': [],
};

/** Rechner nur über eigene Schlüssel. */
const hostOf = (id: string | undefined): HostDef | undefined => (id !== undefined && Object.hasOwn(HOSTS, id) ? HOSTS[id as keyof typeof HOSTS] : undefined);
/** Datei einer gespeicherten Zeile (nur Dateien aus den Inhalten); ohne `host` liegt sie auf dem eigenen Laptop. */
const lineFile = (p: Record<string, string>): FsNode | undefined => {
  if (p.host === undefined) return ownFileNode(p.file);
  const host = hostOf(p.host);
  const node = host && p.file ? findNode(host.root, p.file) : undefined;
  return node && !isDir(node) ? node : undefined;
};

const CRYPTO_VALUE_CHECKS: Record<string, (v: string) => boolean> = {
  shift: (v) => SHIFT.test(v),
  a: (v) => SHIFT.test(v),
  b: (v) => SHIFT.test(v),
  // Zeilennummer streng als Dezimalzahl (nicht „1e0“ oder „0x1“, Review Kann 14).
  n: (v) => /^(?:0|[1-9]\d?)$/.test(v),
  letter: (v) => /^[A-Z]$/.test(v),
  count: (v) => /^\d{1,4}$/.test(v),
  sum: (v) => CHECKSUM_FORMAT.test(v),
  name: (v) => /^[A-Za-z0-9._-]{1,64}$/.test(v),
  cmd: (v) => (CRYPTO_COMMANDS as readonly string[]).includes(v),
};

/** Prüft Verweise einer geladenen Krypto-Zeile: Datei, Zeile bzw. Inhaltseintrag und Werte müssen existieren. */
export function cryptoLineValid(key: string, p: Record<string, string>): boolean {
  if (!Object.hasOwn(CRYPTO_LINE_PARAMS, key)) return true;
  for (const [k, v] of Object.entries(p)) if (Object.hasOwn(CRYPTO_VALUE_CHECKS, k) && !CRYPTO_VALUE_CHECKS[k](v)) return false;
  if (p.file === undefined) return !['caesar.line', 'caesar.all', 'decrypt.item'].includes(key);
  const node = lineFile(p);
  if (!node) return false;
  if (key === 'caesar.line') return node.lines?.[Number(p.n)] !== undefined;
  if (key === 'decrypt.item') return node.blob?.encrypted?.contents[Number(p.n)] !== undefined;
  return !!node.lines?.length;
}

/**
 * Zeile eines Caesar-Versuchs für die Anzeige: Klartext-Versuch und, nur bei der richtigen Verschiebung, die
 * sammelbaren Stellen (Prüfsumme, Tresor). null, wenn es die Zeile nicht gibt.
 */
export function caesarFileLine(p: Record<string, string>): FileLine | null {
  const text = caesarLineText(p);
  if (text === null) return null;
  const def = p.file ? cryptoFileByPath(p.file) : undefined;
  const n = Number(p.n);
  const marks = def?.shift === Number(p.shift) && def.marks && Object.hasOwn(def.marks, n) ? def.marks[n] : undefined;
  return marks ? { text, marks } : { text };
}

/** Klartext-Versuch einer Dateizeile: um `shift` Stellen zurückgeschoben (null, wenn es die Zeile nicht gibt). */
export function caesarLineText(p: Record<string, string>): string | null {
  const text = lineFile(p)?.lines?.[Number(p.n)]?.text;
  return text === undefined ? null : caesarShift(text, -Number(p.shift));
}

const USAGE: Record<CryptoCommand, UiKey> = {
  caesar: 'term.crypto.usage.caesar',
  haeufigkeit: 'term.crypto.usage.haeufigkeit',
  pruefsumme: 'term.crypto.usage.pruefsumme',
  entschluessele: 'term.crypto.usage.entschluessele',
};

/** Text der Krypto-Zeilen; null bei fremden Schlüsseln. */
export function renderCryptoLine(l: TermLine): string | null {
  const p = l.params ?? {};
  switch (l.key) {
    case 'crypto.usage':
      return ui((CRYPTO_COMMANDS as readonly string[]).includes(p.cmd ?? '') ? USAGE[p.cmd as CryptoCommand] : 'term.crypto.usage.caesar');
    case 'crypto.shiftRange':
      return ui('term.crypto.shiftRange');
    case 'crypto.notText':
      return ui('term.crypto.notText', { name: p.name ?? '' });
    case 'crypto.hack':
      return ui('term.crypto.hack');
    case 'caesar.head':
      return ui('term.caesar.head', { shift: p.shift ?? '' });
    case 'caesar.line':
      return caesarLineText(p) ?? '';
    case 'caesar.allHead':
      return ui('term.caesar.allHead');
    case 'caesar.all': {
      const first = lineFile(p)?.lines?.[0]?.text ?? '';
      const cell = (s: string | undefined) => (s === undefined ? '' : `${s.padStart(2)}: ${caesarShift(first, -Number(s)).slice(0, ALL_WIDTH).padEnd(ALL_WIDTH)}`);
      return `${cell(p.a)}  ${cell(p.b)}`.trimEnd();
    }
    case 'freq.head':
      return ui('term.freq.head', { name: p.name ?? '' });
    case 'freq.row': {
      const n = Math.min(Number(p.count) || 0, 40);
      return `  ${p.letter ?? ''}  ${(p.count ?? '').padStart(3)}  ${'#'.repeat(n)}`;
    }
    case 'hash.value':
      return ui('term.hash.value', { name: p.name ?? '', sum: p.sum ?? '' });
    case 'hash.match':
      return ui('term.hash.match');
    case 'hash.diff':
      return ui('term.hash.diff');
    case 'hash.format':
      return ui('term.hash.format');
    case 'decrypt.ok':
      return ui('term.decrypt.ok', { name: p.name ?? '' });
    case 'decrypt.already':
      return ui('term.decrypt.already', { name: p.name ?? '' });
    case 'decrypt.item':
      return `  ${lineFile(p)?.blob?.encrypted?.contents[Number(p.n)] ?? ''}`;
    case 'decrypt.wrong':
      return ui('term.decrypt.wrong');
    case 'decrypt.unverified':
      return ui('term.decrypt.unverified');
    case 'decrypt.notEncrypted':
      return ui('term.decrypt.notEncrypted', { name: p.name ?? '' });
    case 'decrypt.noCard':
      return ui('term.decrypt.noCard');
    case 'decrypt.mismatch':
      return ui('term.decrypt.mismatch');
    default:
      return null;
  }
}
