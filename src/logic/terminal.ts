/**
 * Reine Terminal-Logik (design.md A5): Eingabe verstehen, Befehle über eine Tabelle ausführen, Vorschläge machen,
 * vervollständigen, Ausgabe als gespeicherte Zeilen (Schlüssel + Parameter) erzeugen. Dateizeilen werden nur als
 * Verweis (`file.line`) gespeichert und erst beim Anzeigen aus dem Inhalt aufgelöst.
 */

import { LIMITS } from '../engine/limits';
import { HOSTS } from '../content/de/agpc';
import type { UiKey } from '../content/de/ui';
import { ui } from './text';
import { levenshtein } from './levenshtein';
import { completePath, displayPath, isDir, listDir, readFile, resolvePath, type Resolved } from './fs';
import { decideKill, visibleProcesses } from './processes';
import { TERMINAL_EVENTS as EV, type HostDef, type RemoteState, type Style, type TermLine, type TerminalState } from '../engine/types';

export { levenshtein };

/** Alle Befehle, die das Spiel kennt (in der Reihenfolge von `help`). Freigeschaltet werden sie von der Story. */
export const GAME_COMMANDS = ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'] as const;

/** Bekannt, aber im Auftrag gesperrt: Erklärung statt „Meintest du …?“, kein Fehlversuch (design.md A5). */
const BLOCKED = new Map<string, UiKey>([
  ['rm', 'term.blocked.rm'],
  ['rmdir', 'term.blocked.rm'],
]);

/** Begründungen, die `kill` für geschützte oder harmlose Prozesse nennen darf. */
const KILL_REASONS: readonly UiKey[] = [
  'term.kill.reason.system',
  'term.kill.reason.desktop',
  'term.kill.reason.systemhelper',
  'term.kill.reason.protected',
  'term.kill.reason.harmless',
];

const isGameCommand = (cmd: string | undefined): cmd is (typeof GAME_COMMANDS)[number] => (GAME_COMMANDS as readonly string[]).includes(cmd ?? '');

/** Rechner nur über eigene Schlüssel (kein Zugriff über `__proto__` und Co.). */
export function hostById(id: string | undefined): HostDef | undefined {
  return id !== undefined && Object.hasOwn(HOSTS, id) ? HOSTS[id as keyof typeof HOSTS] : undefined;
}

/**
 * Erlaubte Parameter je Zeilenschlüssel. Was hier fehlt, verwirft der Spielstand beim Laden (`sanitizeTermLine`),
 * damit manipulierte Zeilen weder abstürzen noch fremde Inhalte zeigen.
 */
const LINE_PARAMS: Record<string, readonly string[]> = {
  welcome: [],
  echo: ['prompt', 'text'],
  unknown: ['input'],
  'unknown.suggest': ['input', 'suggestion'],
  'help.row': ['cmd'],
  'help.detail': ['cmd'],
  'help.example': ['cmd'],
  'help.unknown': ['cmd'],
  'whoami.name': ['name'],
  'whoami.welcome': [],
  connected: ['host'],
  notConnected: [],
  notYet: [],
  blocked: ['cmd'],
  'pipe.onlyGrep': [],
  'opt.unknown': ['opt', 'cmd'],
  'path.unknown': ['name', 'suggestion'],
  'fs.denied': ['path'],
  isDir: ['name'],
  notDir: ['name'],
  'cat.usage': [],
  pwd: ['path'],
  'ls.entry': ['name', 'type', 'path'],
  'ls.empty': [],
  'file.line': ['host', 'file', 'n', 'num'],
  truncated: ['total'],
  'ps.head': [],
  'ps.row': ['host', 'pid'],
  'kill.usage': [],
  'kill.unknown': ['pid'],
  'kill.stopped': ['pid', 'name'],
  'kill.already': ['pid', 'name'],
  'kill.kept': ['pid', 'name', 'reason'],
  hack: [],
  'grep.usage': [],
  'grep.none': ['pattern'],
};

/** Werte, die auf Inhalte verweisen, müssen bekannt sein; sonst ist die Zeile ungültig. */
const VALUE_CHECKS: Record<string, (v: string) => boolean> = {
  host: (v) => !!hostById(v),
  reason: (v) => (KILL_REASONS as readonly string[]).includes(v),
  type: (v) => ['dir', 'file', 'locked'].includes(v),
};

/**
 * Prüft eine geladene Zeile: unbekannter Schlüssel oder unbekannter Verweis → null (Zeile entfällt);
 * unbekannte Parameter werden verworfen.
 */
export function sanitizeTermLine(l: TermLine): TermLine | null {
  if (!Object.hasOwn(LINE_PARAMS, l.key)) return null;
  const allowed = LINE_PARAMS[l.key];
  const params = Object.fromEntries(Object.entries(l.params ?? {}).filter(([k]) => allowed.includes(k)));
  for (const [k, v] of Object.entries(params)) if (Object.hasOwn(VALUE_CHECKS, k) && !VALUE_CHECKS[k](v)) return null;
  if (['help.row', 'help.detail', 'help.example'].includes(l.key) && !isGameCommand(params.cmd)) return null;
  if (l.key === 'blocked' && !BLOCKED.has(params.cmd ?? '')) return null;
  return Object.keys(params).length ? { kind: l.kind, key: l.key, params } : { kind: l.kind, key: l.key };
}

/** Höchstens so viele Ausgabezeilen pro Befehl; darüber wird gekürzt (Spec „Kurze Ausgaben“). */
export const MAX_OUTPUT = 20;

export const COMMAND_HELP: Readonly<Record<string, string>> = Object.fromEntries(
  GAME_COMMANDS.map((c) => [c, ui(`term.help.${c}` as UiKey)]),
);

/**
 * Datenschutz: Künftige login-artige Befehle (Passwörter, Zugangsdaten) dürfen die Eingabe NICHT in `history` oder
 * `lines` speichern – analog zu `attempts.key`, das nie persistiert wird.
 */
export const WELCOME_LINE: TermLine = { kind: 'out', key: 'welcome' };

export function initialTerminal(): TerminalState {
  return { lines: [WELCOME_LINE], history: [] };
}

/** Prompt mit Hackername, Rechner und Pfad, z. B. `Nova@ag-pc:~/Dokumente$`. */
export function promptText(name: string | null, remote: RemoteState | null | undefined): string {
  const who = name ?? ui('common.default');
  if (!remote) return `${who}@neon:~$`;
  const host = HOSTS[remote.host];
  return `${who}@${remote.host}:${displayPath(remote.cwd, host?.home ?? '')}$`;
}

/** Text einer Dateizeile aus dem Inhalt (null, wenn es sie nicht gibt). Der Zugriff wurde beim Ausführen geprüft. */
export function fileLineText(l: TermLine): string | null {
  const p = l.params ?? {};
  return findLine(hostById(p.host), p.file, Number(p.n)) ?? null;
}

function findLine(host: HostDef | undefined, file: string | undefined, n: number): string | undefined {
  if (!host || !file || !Number.isInteger(n) || n < 0) return undefined;
  let node = host.root;
  for (const seg of file.split('/').filter(Boolean)) {
    const next = node.children?.find((c) => c.name === seg);
    if (!next) return undefined;
    node = next;
  }
  return node.lines?.[n]?.text;
}

/** Zeile `ps` zu einer PID. */
export function psRow(hostId: string | undefined, pid: string | undefined): string {
  const proc = hostById(hostId)?.processes.find((p) => String(p.pid) === pid);
  if (!proc) return pid ?? '';
  return `${String(proc.pid).padStart(5)}  ${proc.name.padEnd(15)}  ${`${proc.cpu} %`.padStart(5)}  ${proc.path}`;
}

const psHead = () =>
  `${ui('term.ps.pid').padStart(5)}  ${ui('term.ps.name').padEnd(15)}  ${ui('term.ps.cpu').padStart(5)}  ${ui('term.ps.path')}`;

/** Fertiger Text einer gespeicherten Zeile. Unbekannte Schlüssel (z. B. aus neueren Ständen) bleiben sichtbar, statt zu brechen. */
export function renderTermLine(l: TermLine): string {
  const p = l.params ?? {};
  switch (l.key) {
    case 'welcome':
      return ui('term.welcome');
    case 'echo':
      return `${p.prompt ?? ''} ${p.text ?? ''}`;
    case 'unknown':
      return ui('term.unknown', { input: p.input ?? '' });
    case 'unknown.suggest':
      return ui('term.unknownSuggest', { input: p.input ?? '', suggestion: p.suggestion ?? '' });
    case 'help.row':
      return `  ${(p.cmd ?? '').padEnd(8)} ${isGameCommand(p.cmd) ? COMMAND_HELP[p.cmd] : ''}`;
    case 'help.detail':
      return isGameCommand(p.cmd) ? ui(`term.detail.${p.cmd}` as UiKey) : ui('term.unknownHelp', { cmd: p.cmd ?? '' });
    case 'help.example':
      return isGameCommand(p.cmd) ? ui(`term.example.${p.cmd}` as UiKey) : '';
    case 'help.unknown':
      return ui('term.unknownHelp', { cmd: p.cmd ?? '' });
    case 'whoami.name':
      return p.name ?? ui('common.default');
    case 'whoami.welcome':
      return ui('term.whoamiWelcome');
    case 'connected':
      return ui('term.connected', { host: p.host ?? '' });
    case 'notConnected':
      return ui('term.notConnected');
    case 'notYet':
      return ui('term.notYet');
    case 'blocked':
      return ui(BLOCKED.get(p.cmd ?? '') ?? 'term.blocked.rm');
    case 'pipe.onlyGrep':
      return ui('term.pipeOnlyGrep');
    case 'opt.unknown':
      return ui('term.unknownOption', { opt: p.opt ?? '', cmd: p.cmd ?? '' });
    case 'path.unknown':
      return p.suggestion ? ui('term.pathSuggest', { name: p.name ?? '', suggestion: p.suggestion }) : ui('term.pathUnknown', { name: p.name ?? '' });
    case 'fs.denied':
      return ui('term.denied', { path: p.path ?? '' });
    case 'isDir':
      return ui('term.isDir', { name: p.name ?? '' });
    case 'notDir':
      return ui('term.notDir', { name: p.name ?? '' });
    case 'cat.usage':
      return ui('term.catUsage');
    case 'pwd':
      return p.path ?? '';
    case 'ls.entry':
      return p.type === 'file' ? (p.name ?? '') : `${p.name ?? ''}/${p.type === 'locked' ? ` ${ui('term.locked')}` : ''}`;
    case 'ls.empty':
      return ui('term.empty');
    case 'file.line': {
      const text = fileLineText(l) ?? '';
      return p.num ? `${p.num}: ${text}` : text;
    }
    case 'truncated':
      return ui('term.truncated', { total: p.total ?? '' });
    case 'ps.head':
      return psHead();
    case 'ps.row':
      return psRow(p.host, p.pid);
    case 'kill.usage':
      return ui('term.killUsage');
    case 'kill.unknown':
      return ui('term.killUnknown', { pid: p.pid ?? '' });
    case 'kill.stopped':
      return ui('term.killStopped', { pid: p.pid ?? '', name: p.name ?? '' });
    case 'kill.already':
      return ui('term.killAlready', { pid: p.pid ?? '', name: p.name ?? '' });
    case 'kill.kept':
      return ui('term.killKept', {
        pid: p.pid ?? '',
        name: p.name ?? '',
        reason: ui(KILL_REASONS.includes(p.reason as UiKey) ? (p.reason as UiKey) : 'term.kill.reason.protected'),
      });
    case 'hack':
      return ui('term.hack');
    case 'grep.usage':
      return ui('term.grepUsage');
    case 'grep.none':
      return ui('term.grepNone', { pattern: p.pattern ?? '' });
    default:
      return l.key;
  }
}

export interface RunResult {
  terminal: TerminalState;
  /** Erstes Spielereignis (`terminal:<befehl>`) oder null; alle Ereignisse in `events`. */
  event: string | null;
  /** Spielereignisse in Reihenfolge (design.md A5). */
  events: string[];
  /** true, wenn die Eingabe ein Fehlversuch im Sinne des Rätsels ist (unbekannter Befehl, Pfad oder Prozess). */
  failed: boolean;
  /** Neuer Zustand auf dem fremden Rechner, falls sich etwas geändert hat (Ordner, gestoppte Prozesse). */
  remote?: RemoteState;
}

export interface RunContext {
  commands: string[];
  flags: string[];
  name: string | null;
  style?: Style;
  remote?: RemoteState | null;
}

/** Ergebnis eines einzelnen Befehls, ohne Echo und Kürzung. */
interface Output {
  lines: TermLine[];
  events: string[];
  failed?: boolean;
  remote?: RemoteState;
}

const outLine = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'out', key, params } : { kind: 'out', key });
const errLine = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'err', key, params } : { kind: 'err', key });

interface Env {
  ctx: RunContext;
  host: HostDef;
  remote: RemoteState;
}

/** Fehlermeldung zu einem nicht aufgelösten Pfad samt Ereignis (gesperrt: kein Fehlversuch). */
function pathError(r: Exclude<Resolved, { ok: true }>): Output {
  switch (r.reason) {
    case 'denied':
      return { lines: [errLine('fs.denied', { path: r.path })], events: [EV.denied(r.path)] };
    case 'notDir':
      return { lines: [errLine('notDir', { name: r.name })], events: [] };
    case 'unknown':
      return {
        lines: [errLine('path.unknown', r.suggestion ? { name: r.name, suggestion: r.suggestion } : { name: r.name })],
        events: [EV.pathUnknown],
        failed: true,
      };
  }
}

const resolveIn = (env: Env, input: string) => resolvePath(env.host.root, env.host.home, env.remote.cwd, input, env.remote.granted);

function fileLines(env: Env, path: string, matches?: (text: string) => boolean): TermLine[] {
  const lines = readFile(env.host.root, path, env.remote.granted) ?? [];
  return lines.flatMap((l, n) =>
    !matches || matches(l.text)
      ? [outLine('file.line', { host: env.host.id, file: path, n: String(n), ...(matches ? { num: String(n + 1) } : {}) })]
      : [],
  );
}

type Handler = (args: string[], env: Env | null, ctx: RunContext) => Output;

const needsRemote =
  (fn: (args: string[], env: Env) => Output): Handler =>
  (args, env) =>
    env ? fn(args, env) : { lines: [errLine('notConnected')], events: [] };

/** Befehlstabelle: Name → Handler mit Argumenten und Kontext (design.md A5). */
const HANDLERS: Record<string, Handler> = {
  clear: () => ({ lines: [], events: [] }),
  help: (args, _env, ctx) => {
    if (args.length === 0) return { lines: ctx.commands.map((c) => outLine('help.row', { cmd: c })), events: [] };
    const cmd = args[0].toLowerCase();
    if (!ctx.commands.includes(cmd)) return { lines: [errLine('help.unknown', { cmd: args[0] })], events: [] };
    return { lines: [outLine('help.detail', { cmd }), outLine('help.example', { cmd })], events: [] };
  },
  whoami: (_args, _env, ctx) => {
    const out: TermLine[] = [outLine('whoami.name', { name: ctx.name ?? ui('common.default') })];
    if (!ctx.flags.includes('terminal:whoami')) out.push(outLine('whoami.welcome'));
    return { lines: out, events: [] };
  },
  pwd: needsRemote((_args, env) => ({ lines: [outLine('pwd', { path: env.remote.cwd })], events: [] })),
  ls: needsRemote((args, env) => {
    const opts = args.filter((a) => a.startsWith('-'));
    const bad = opts.find((o) => o !== '-a');
    if (bad) return { lines: [errLine('opt.unknown', { opt: bad, cmd: 'ls' })], events: [] };
    const all = opts.includes('-a');
    const target = args.find((a) => !a.startsWith('-')) ?? '.';
    const r = resolveIn(env, target);
    const events = all ? [EV.lsAll] : [];
    if (!r.ok) {
      const e = pathError(r);
      return { ...e, events: [...events, ...e.events] };
    }
    if (!isDir(r.node)) return { lines: [outLine('ls.entry', { name: r.node.name, type: 'file', path: r.path })], events };
    const entries = listDir(env.host.root, r.path, env.remote.granted, all);
    if (entries.length === 0) return { lines: [outLine('ls.empty')], events };
    return { lines: entries.map((e) => outLine('ls.entry', { name: e.name, type: e.type, path: e.path })), events };
  }),
  cd: needsRemote((args, env) => {
    const r = resolveIn(env, args[0] ?? '~');
    if (!r.ok) return pathError(r);
    if (!isDir(r.node)) return { lines: [errLine('notDir', { name: r.node.name })], events: [] };
    return { lines: [], events: [], remote: { ...env.remote, cwd: r.path } };
  }),
  cat: needsRemote((args, env) => {
    if (!args[0]) return { lines: [errLine('cat.usage')], events: [] };
    const r = resolveIn(env, args[0]);
    if (!r.ok) return pathError(r);
    if (isDir(r.node)) return { lines: [errLine('isDir', { name: args[0].replace(/\/+$/, '') })], events: [] };
    return { lines: fileLines(env, r.path), events: [EV.fileRead(r.path)] };
  }),
  ps: needsRemote((_args, env) => ({
    lines: [outLine('ps.head'), ...visibleProcesses(env.host.processes, env.ctx.style ?? 'admin', env.remote.killed).map((p) => outLine('ps.row', { host: env.host.id, pid: String(p.pid) }))],
    events: [],
  })),
  kill: needsRemote((args, env) => {
    const raw = args.find((a) => !a.startsWith('-'));
    if (!raw || !/^\d{1,6}$/.test(raw)) return { lines: [errLine('kill.usage')], events: [] };
    const pid = Number(raw);
    const d = decideKill(env.host.processes, pid, env.remote.killed);
    switch (d.kind) {
      case 'unknown':
        return { lines: [errLine('kill.unknown', { pid: raw })], events: [], failed: true };
      case 'already':
        return { lines: [outLine('kill.already', { pid: raw, name: d.proc.name })], events: [] };
      case 'kept': {
        const reason = d.proc.reason ?? (d.proc.kind === 'harmless' ? 'term.kill.reason.harmless' : 'term.kill.reason.protected');
        return { lines: [errLine('kill.kept', { pid: raw, name: d.proc.name, reason })], events: [EV.kept(d.proc.id)], failed: true };
      }
      case 'stopped':
        return {
          lines: [outLine('hack'), outLine('kill.stopped', { pid: raw, name: d.proc.name })],
          events: [EV.killed(d.proc.id)],
          remote: { ...env.remote, killed: [...env.remote.killed, d.proc.id] },
        };
    }
  }),
  grep: needsRemote((args, env) => {
    const [pattern, file] = args;
    if (!pattern || !file) return { lines: [errLine('grep.usage')], events: [] };
    const r = resolveIn(env, file);
    if (!r.ok) return pathError(r);
    if (isDir(r.node)) return { lines: [errLine('isDir', { name: file.replace(/\/+$/, '') })], events: [] };
    const needle = pattern.toLowerCase();
    const lines = fileLines(env, r.path, (t) => t.toLowerCase().includes(needle));
    if (lines.length === 0) return { lines: [outLine('grep.none', { pattern })], events: [] };
    return { lines, events: lines.map((l) => EV.grepMatch(r.path, Number(l.params!.n) + 1)) };
  }),
};

/** Filtert die Ausgabe eines Befehls wie `grep` (Kopfzeile von `ps` bleibt). */
function pipeToGrep(left: Output, pattern: string): Output {
  const needle = pattern.toLowerCase();
  const kept = left.lines.filter((l) => l.key === 'ps.head' || (l.kind === 'out' && renderTermLine(l).toLowerCase().includes(needle)));
  const lines = kept.map((l) => (l.key === 'file.line' ? { ...l, params: { ...l.params, num: String(Number(l.params?.n) + 1) } } : l));
  const events = lines.filter((l) => l.key === 'file.line').map((l) => EV.grepMatch(l.params!.file, Number(l.params!.n) + 1));
  if (!lines.some((l) => l.key !== 'ps.head')) return { lines: [outLine('grep.none', { pattern })], events: [...left.events], remote: left.remote };
  return { lines, events: [...left.events, ...events], remote: left.remote, failed: left.failed };
}

type Step = { kind: 'run'; cmd: string; args: string[] } | { kind: 'stop'; out: Output };

/** Prüft einen Befehlsnamen: gesperrt, noch nicht freigeschaltet, unbekannt oder ausführbar. */
function check(word: string, args: string[], ctx: RunContext): Step {
  const cmd = word.toLowerCase();
  if (BLOCKED.has(cmd)) return { kind: 'stop', out: { lines: [errLine('blocked', { cmd })], events: [EV.blocked(cmd)] } };
  if (ctx.commands.includes(cmd) && Object.hasOwn(HANDLERS, cmd)) return { kind: 'run', cmd, args };
  if ((GAME_COMMANDS as readonly string[]).includes(cmd)) return { kind: 'stop', out: { lines: [errLine('notYet')], events: [] } };
  const suggestion = suggestCommand(cmd, ctx.commands);
  return {
    kind: 'stop',
    out: {
      lines: [suggestion ? errLine('unknown.suggest', { input: word, suggestion }) : errLine('unknown', { input: word })],
      events: [],
      failed: true,
    },
  };
}

function execute(text: string, ctx: RunContext): Output {
  const host = ctx.remote ? HOSTS[ctx.remote.host] : undefined;
  const env: Env | null = host && ctx.remote ? { ctx, host, remote: ctx.remote } : null;
  const parts = text.split('|');
  const [first, ...args] = parts[0].trim().split(/\s+/);
  const left = check(first, args, ctx);
  if (parts.length === 1) {
    if (left.kind === 'stop') return left.out;
    const out = HANDLERS[left.cmd](left.args, env, ctx);
    return { ...out, events: [EV.command(left.cmd), ...out.events] };
  }
  // Pipe: nur `<befehl> | grep <muster>`.
  const [rightWord, ...rightArgs] = parts.slice(1).join('|').trim().split(/\s+/);
  if (parts.length > 2 || rightWord.toLowerCase() !== 'grep') return { lines: [errLine('pipe.onlyGrep')], events: [] };
  const right = check(rightWord, rightArgs, ctx);
  if (right.kind === 'stop') return right.out;
  if (left.kind === 'stop') return left.out;
  if (!rightArgs[0]) return { lines: [errLine('grep.usage')], events: [] };
  const out = HANDLERS[left.cmd](left.args, env, ctx);
  // Fehler des linken Befehls (z. B. unbekannter Pfad) unverändert durchreichen, samt Fehlversuch.
  if (out.failed || out.lines.some((l) => l.kind === 'err')) return { ...out, events: [EV.command(left.cmd), ...out.events] };
  const filtered = pipeToGrep(out, rightArgs[0]);
  return { ...filtered, events: [EV.command(left.cmd), EV.command('grep'), ...filtered.events] };
}

/** Kürzt Ausgaben über `MAX_OUTPUT` Zeilen mit Hinweis. */
function truncate(lines: TermLine[]): TermLine[] {
  if (lines.length <= MAX_OUTPUT) return lines;
  return [...lines.slice(0, MAX_OUTPUT), outLine('truncated', { total: String(lines.length) })];
}

/** Führt eine Eingabe aus: erzeugt die neuen Zeilen, den neuen Verlauf und Ereignisse, ohne etwas zu verändern. */
export function runCommand(raw: string, term: TerminalState, ctx: RunContext): RunResult {
  const text = raw.slice(0, LIMITS.string);
  const echo: TermLine = { kind: 'in', key: 'echo', params: { prompt: promptText(ctx.name, ctx.remote), text } };
  const history = text.trim() ? [...term.history, text].slice(-LIMITS.terminalHistory) : term.history;
  if (!text.trim()) return { terminal: { lines: [...term.lines, echo].slice(-LIMITS.terminalLines), history }, event: null, events: [], failed: false };
  const out = execute(text.trim(), ctx);
  const cleared = out.events[0] === EV.command('clear');
  const lines = cleared ? [] : [...term.lines, echo, ...truncate(out.lines)];
  return {
    terminal: { lines: lines.slice(-LIMITS.terminalLines), history },
    event: out.events[0] ?? null,
    events: out.events,
    failed: !!out.failed,
    ...(out.remote ? { remote: out.remote } : {}),
  };
}

export type ParsedCommand =
  | { kind: 'empty' }
  | { kind: 'known'; cmd: string; args: string[] }
  | { kind: 'unknown'; input: string; suggestion: string | null };

export function parseCommand(raw: string, unlocked: string[]): ParsedCommand {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: 'empty' };
  const [first, ...args] = trimmed.split(/\s+/);
  const cmd = first.toLowerCase();
  if (unlocked.includes(cmd)) return { kind: 'known', cmd, args };
  return { kind: 'unknown', input: first, suggestion: suggestCommand(cmd, unlocked) };
}

export function suggestCommand(input: string, unlocked: string[]): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of unlocked) {
    const d = levenshtein(input, c);
    if (d < bestDist) {
      best = c;
      bestDist = d;
    }
  }
  return bestDist <= 2 ? best : null;
}

/** Tab-Vervollständigung: nur bei eindeutigem Treffer. */
export function completeCommand(partial: string, unlocked: string[]): string | null {
  const p = partial.trim().toLowerCase();
  if (!p) return null;
  const hits = unlocked.filter((c) => c.startsWith(p));
  return hits.length === 1 ? hits[0] : null;
}

/**
 * Tab in der Eingabezeile: ohne Leerzeichen den Befehl, sonst das letzte Wort als Pfad im aktuellen Ordner.
 * Eindeutig → `value` (neue Eingabe), mehrdeutig → `options` (Eingabe bleibt), sonst leer.
 */
export function completeInput(input: string, ctx: RunContext): { value?: string; options?: string[] } {
  // „cat “ mit Leerzeichen am Ende vervollständigt schon das Argument, nicht mehr den Befehl.
  if (!/\s/.test(input.trimStart())) {
    const c = completeCommand(input, ctx.commands);
    return c ? { value: c } : {};
  }
  const host = ctx.remote ? HOSTS[ctx.remote.host] : undefined;
  if (!host || !ctx.remote) return {};
  const cut = input.search(/\S*$/);
  const head = input.slice(0, cut);
  const r = completePath(host.root, host.home, ctx.remote.cwd, input.slice(cut), ctx.remote.granted);
  if (r.kind === 'one') return { value: head + r.value };
  if (r.kind === 'many') return { options: r.options };
  return {};
}
