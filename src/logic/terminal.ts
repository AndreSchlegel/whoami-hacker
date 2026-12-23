/**
 * Reine Terminal-Logik (design.md A5): Eingabe verstehen, Befehle über eine Tabelle ausführen, Vorschläge machen,
 * vervollständigen, Ausgabe als gespeicherte Zeilen (Schlüssel + Parameter) erzeugen. Dateizeilen werden nur als
 * Verweis (`file.line`) gespeichert und erst beim Anzeigen aus dem Inhalt aufgelöst.
 */

import { askText, isPlainHelp, normalize, soundsLikeCrisis } from './ask';
import { lexikonRequest, LEXIKON_QUERY_MAX, resolveTarget, targetTitle } from './lexikon';
import { COMMAND_TERMS } from '../content/de/lexikon-verweise';
import { LIMITS } from '../engine/limits';
import { HOSTS } from '../content/de/agpc';
import type { UiKey } from '../content/de/ui';
import { ui } from './text';
import { levenshtein } from './levenshtein';
import { completePath, displayPath, isDir, listDir, readFile, resolvePath, type Completion, type Resolved } from './fs';
import { decideKill, visibleProcesses } from './processes';
import { LOGIN_EVENTS, TERMINAL_EVENTS as EV, type AccessState, type DeviceDef, type FsNode, type HostDef, type HostId, type NetState, type RemoteState, type Style, type TermLine, type TerminalState } from '../engine/types';
import { activeHost, decideConnect, maskLogin } from './login';
import { ACCESS } from '../content/de/zugaenge';
import { TEXTS } from '../content/de/texts';
import { resolveText } from './text';
import { deviceById, IPV4 } from './net';
import { ipconfig, nslookup, ping, router, scan, traceroute, NET_TARGET_COMMANDS, type NetEnv, type NetOutput } from './netCommands';
import { CRYPTO_LINE_PARAMS, cryptoLineValid, hideKey, maskSecret, renderCryptoLine, runCrypto, type CryptoCommand } from './cryptoCommands';
import type { CryptoState } from '../engine/types';
import { OWN_FILES, OWN_HOME, OWN_ROOT, ownFileNode, ownRel, type OwnFile } from '../content/de/ownFiles';
import { BOX_DIR } from '../content/de/uebungskiste';
import { QUATSCH_WORDS, quatschById, quatschFor } from '../content/de/quatsch';
import { boxCommand, insideBox, isQuietBeat, ownView, type OwnState, type OwnView } from './uebungskiste';

export { levenshtein };

/** Alle Befehle, die das Spiel kennt (in der Reihenfolge von `help`). Freigeschaltet werden sie von der Story. */
export const GAME_COMMANDS = [
  'help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep', 'ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute',
  'caesar', 'haeufigkeit', 'pruefsumme', 'entschluessele',
] as const;

/** Andere Namen für einen Befehl (design.md A4): Sie gelten, sobald der Befehl freigeschaltet ist, und melden dessen Ereignis. */
const ALIASES = new Map<string, (typeof GAME_COMMANDS)[number]>([
  ['ip', 'ipconfig'],
  ['ifconfig', 'ipconfig'],
  // Abmelden (remote-login): Kinder kennen diese Wörter aus Spielen und Filmen.
  ['exit', 'trennen'],
  ['logout', 'trennen'],
  ['abmelden', 'trennen'],
  // Anmelden unter anderem Namen: derselbe Weg, getippte Zugänge werden maskiert (Review M2).
  ['login', 'verbinde'],
  ['anmelden', 'verbinde'],
  ['connect', 'verbinde'],
]);

/**
 * Bekannt, aber gesperrt: Erklärung statt „Meintest du …?“, kein Fehlversuch (design.md A5, Mission 3 D10).
 * Echte Netzwerk- und Angriffswerkzeuge gibt es im Spiel nicht; gescannt wird nur mit `scan` und mit Erlaubnis.
 */
const BLOCKED = new Map<string, UiKey>([
  ['rm', 'term.blocked.rm'],
  ['rmdir', 'term.blocked.rm'],
  ...['nmap', 'nc', 'netcat', 'hydra', 'wireshark'].map((t): [string, UiKey] => [t, 'term.blocked.tool']),
  // Fernzugang gibt es im Spiel nur mit `verbinde` und einem Zugang aus dem Auftrag (remote-login).
  ...['ssh', 'telnet', 'rlogin'].map((t): [string, UiKey] => [t, 'term.blocked.remote']),
  // Fremde Konten und Adminrechte gibt es nicht; ein Passwort dahinter wird nie gespeichert (Review M2).
  ...['su', 'sudo', 'passwd'].map((t): [string, UiKey] => [t, 'term.blocked.admin']),
  // Mission 4: Hashes knackt man nicht, und das Spiel hat dafür kein Werkzeug (design.md D11).
  ...['hashcat', 'john'].map((t): [string, UiKey] => [t, 'term.blocked.hash']),
]);
/** Namen echter Werkzeuge, die das Spiel ablehnt (für Inhaltstests: kein Lexikon-Begriff ruft sie auf). */
export const BLOCKED_COMMANDS: readonly string[] = [...BLOCKED.keys()];

/** Begründungen, die `kill` für geschützte oder harmlose Prozesse nennen darf. */
const KILL_REASONS: readonly UiKey[] = [
  'term.kill.reason.system',
  'term.kill.reason.desktop',
  'term.kill.reason.systemhelper',
  'term.kill.reason.protected',
  'term.kill.reason.harmless',
];

const isGameCommand = (cmd: string | undefined): cmd is (typeof GAME_COMMANDS)[number] => (GAME_COMMANDS as readonly string[]).includes(cmd ?? '');

/**
 * Lexikon im Terminal (add-lexikon-verweise D7): `lexikon` und `man` sind verfügbar, sobald `help` es ist. Abgeleitet,
 * nie in `commands` gespeichert; sie lösen keine Story-Ereignisse und keine Fehlversuche aus.
 */
export const LEXIKON_COMMAND = 'lexikon';
const LEXIKON_WORDS = ['lexikon', 'man'];
const hasLexikon = (commands: readonly string[]) => commands.includes('help');
/** Befehle für `help`, Tab-Ergänzung und Tippfehler-Vorschläge: freigeschaltete plus `lexikon`. */
export const visibleCommands = (commands: readonly string[]): string[] => (hasLexikon(commands) ? [...commands, LEXIKON_COMMAND] : [...commands]);
/** Zeilen und Hilfetexte, die einen Befehl nennen dürfen: Spielbefehle und `lexikon`. */
const isHelpCommand = (cmd: string | undefined): boolean => isGameCommand(cmd) || cmd === LEXIKON_COMMAND;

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
  care: [],
  'care.plain': [],
  // Antwort auf Quatsch: nur die Kennung aus `QUATSCH`, nie das getippte Wort.
  quatsch: ['id', 'n'],
  'quatsch.art': ['id'],
  // Übungskiste: Hinweis ohne laufenden Auftrag, mit dem Befehl dorthin.
  'box.hint': ['cmd'],
  'box.inside': [],
  echo: ['prompt', 'text'],
  unknown: ['input'],
  'unknown.suggest': ['input', 'suggestion'],
  'help.row': ['cmd'],
  'help.footer': [],
  'help.detail': ['cmd'],
  'help.example': ['cmd'],
  'help.unknown': ['cmd'],
  // Lexikon (add-lexikon-verweise D7): Ziel bzw. Suchwort, beides beim Laden geprüft.
  'help.lexikon': ['cmd'],
  'lexikon.open': ['target'],
  'lexikon.search': ['query'],
  'whoami.name': ['name'],
  'whoami.welcome': [],
  'whoami.account': ['host'],
  'whoami.remote': ['name'],
  // ── An- und Abmelden (remote-login): nie eine Eingabe aus der Zeile „Zugang:“ ──
  'login.connecting': ['host'],
  'login.account': ['host'],
  'login.inserted': [],
  'login.greet': ['host', 'n'],
  'login.typed': [],
  'login.aborted': [],
  'login.needed': ['host'],
  'login.usage': ['host'],
  'login.typedArg': ['host'],
  'login.outside': [],
  'login.address': [],
  'login.unknown': ['suggestion'],
  'login.noAccess': ['host'],
  'login.ended': ['host', 'by'],
  'login.already': ['host'],
  'login.other': ['host'],
  'logout.done': ['host'],
  'logout.already': [],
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
  'ls.noHidden': [],
  'file.line': ['host', 'file', 'n', 'num'],
  // Datei auf dem eigenen Laptop (Labor-Datei aus Mission 5, Übungskiste): nur ein Verweis auf `OWN_ROOT`.
  'own.line': ['file', 'n', 'num'],
  truncated: ['total', 'kurz'],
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
  // ── Netz (Mission 3) ──
  'net.none': [],
  'net.usage': ['cmd'],
  'net.invalid': ['cmd'],
  'net.outside': [],
  'net.unknownIp': ['ip', 'kurz'],
  'net.unknownName': ['name', 'suggestion', 'kurz'],
  'net.denied.guest': ['host', 'device'],
  'net.denied.internet': ['host', 'device'],
  'net.noDns': ['name'],
  'net.hack': [],
  'ipconfig.head': ['host', 'device'],
  'ipconfig.row': ['host', 'device', 'field'],
  'ping.head': ['host', 'device'],
  'ping.reply': ['host', 'device', 'n'],
  'ping.ok': ['host', 'device'],
  'ping.lost': ['host', 'device'],
  'router.net': ['host'],
  'router.dns': ['host', 'device'],
  'router.providerDns': ['host', 'device'],
  'router.wlanHead': [],
  'router.wlan': ['host', 'n'],
  'router.devHead': [],
  'router.dev': ['host', 'device'],
  'router.blocked': [],
  'router.dnsUsage': [],
  'router.dnsSet': ['host', 'device'],
  'router.dnsSame': ['host', 'device'],
  'router.dnsKept': ['ip'],
  'scan.head': ['host', 'device'],
  'scan.port': ['host', 'device', 'port', 'style'],
  'scan.none': ['host', 'device'],
  'scan.noAnswer': ['host', 'device'],
  'dns.ask': ['host', 'device'],
  'dns.timeout': ['host', 'device'],
  'dns.answer': ['host', 'server', 'device'],
  'dns.nx': ['name', 'suggestion'],
  'dns.notServer': ['host', 'device'],
  'dns.usage': [],
  'dns.local': [],
  'trace.head': ['host', 'device'],
  'trace.hop': ['host', 'device', 'n'],
  'trace.lost': ['n'],
  'trace.usage': [],
  // ── Krypto (Mission 4) ──
  ...CRYPTO_LINE_PARAMS,
};

/** Werte, die auf Inhalte verweisen, müssen bekannt sein; sonst ist die Zeile ungültig. */
const VALUE_CHECKS: Record<string, (v: string) => boolean> = {
  host: (v) => !!hostById(v),
  reason: (v) => (KILL_REASONS as readonly string[]).includes(v),
  type: (v) => ['dir', 'file', 'locked'].includes(v),
  field: (v) => ['addr', 'net', 'gw', 'dns'].includes(v),
  style: (v) => ['user', 'admin', 'root'].includes(v),
  ip: (v) => IPV4.test(v),
  n: (v) => /^[1-9]?\d$/.test(v),
  port: (v) => /^\d{1,5}$/.test(v),
  cmd: () => true,
  suggestion: () => true,
  by: (v) => Object.values(ACCESS).some((a) => a.endedBy === v),
};

/** Gerät einer gespeicherten Zeile im Netz ihres Rechners (null, wenn es das nicht gibt). */
function lineDevice(p: Record<string, string>, key: 'device' | 'server' = 'device'): DeviceDef | undefined {
  const net = hostById(p.host)?.net;
  return net ? deviceById(net, p[key]) : undefined;
}

/** Verweise in Netz-Zeilen: Gerät, Server, Port und WLAN müssen im Netz des Rechners existieren. */
function netRefsValid(key: string, p: Record<string, string>): boolean {
  if (p.device !== undefined && !lineDevice(p)) return false;
  if (p.server !== undefined && !lineDevice(p, 'server')) return false;
  if (p.port !== undefined && !lineDevice(p)?.ports.some((x) => String(x.port) === p.port)) return false;
  if (key === 'router.wlan' && !(Number(p.n) < (hostById(p.host)?.net?.wlans.length ?? 0))) return false;
  if ((key === 'net.usage' || key === 'net.invalid') && !(NET_TARGET_COMMANDS as readonly string[]).includes(p.cmd ?? '')) return false;
  return true;
}

/**
 * Prüft eine geladene Zeile: unbekannter Schlüssel oder unbekannter Verweis → null (Zeile entfällt);
 * unbekannte Parameter werden verworfen.
 */
export function sanitizeTermLine(l: TermLine): TermLine | null {
  if (!Object.hasOwn(LINE_PARAMS, l.key)) return null;
  const allowed = LINE_PARAMS[l.key];
  const params = Object.fromEntries(Object.entries(l.params ?? {}).filter(([k]) => allowed.includes(k)));
  for (const [k, v] of Object.entries(params)) if (Object.hasOwn(VALUE_CHECKS, k) && !VALUE_CHECKS[k](v)) return null;
  if (['help.row', 'help.detail', 'help.example'].includes(l.key) && !isHelpCommand(params.cmd)) return null;
  if (l.key === 'help.lexikon' && !Object.hasOwn(COMMAND_TERMS, params.cmd ?? '')) return null;
  if (l.key === 'lexikon.open' && !resolveTarget(params.target ?? '')) return null;
  if (l.key === 'lexikon.search' && (params.query ?? '').length > LEXIKON_QUERY_MAX) return null;
  if (l.key === 'blocked' && !BLOCKED.has(params.cmd ?? '')) return null;
  if (l.key === 'login.unknown' && params.suggestion !== undefined && !hostById(params.suggestion)) return null;
  if (l.key === 'quatsch' && !quatschById(params.id)?.answers[Number(params.n)]) return null;
  if (l.key === 'quatsch.art' && !quatschById(params.id)?.art) return null;
  if (l.key === 'box.hint' && !BOX_COMMANDS.includes(params.cmd ?? '')) return null;
  if (l.key === 'own.line' && ownLine(params) === undefined) return null;
  if (l.key === 'login.greet' && !(Number(params.n) < (hostById(params.host)?.greeting.length ?? 0))) return null;
  if (!netRefsValid(l.key, params)) return null;
  if (!cryptoLineValid(l.key, params)) return null;
  return Object.keys(params).length ? { kind: l.kind, key: l.key, params } : { kind: l.kind, key: l.key };
}

/** Wege zur Übungskiste, die eine gespeicherte Zeile nennen darf. */
const BOX_COMMANDS: readonly string[] = [`cd ${BOX_DIR}`, `cd ~/${BOX_DIR}`];

/** Höchstens so viele Ausgabezeilen pro Befehl; darüber wird gekürzt (Spec „Kurze Ausgaben“). */
export const MAX_OUTPUT = 20;

export const COMMAND_HELP: Readonly<Record<string, string>> = Object.fromEntries(
  [...GAME_COMMANDS, LEXIKON_COMMAND].map((c) => [c, ui(`term.help.${c}` as UiKey)]),
);

/**
 * Datenschutz: Eingaben in der Zeile „Zugang:“ (remote-login) erreichen diese Logik nie. Das Terminal verwirft sie vor
 * jedem Dispatch, es entsteht nur die Zeile `login.typed` (Reducer `loginTyped`), nichts in `history` oder `lines`.
 */
export const WELCOME_LINE: TermLine = { kind: 'out', key: 'welcome' };

export function initialTerminal(): TerminalState {
  return { lines: [WELCOME_LINE], history: [] };
}

/**
 * Prompt mit Konto, Rechner und Pfad: auf dem eigenen Laptop der Hackername (`Nova@neon:~$`, in der Übungskiste
 * `Nova@neon:~/uebungskiste$`), auf einem fremden Gerät
 * das Konto des Geräts (`ag@ag-pc:~/Dokumente$`, remote-login).
 */
export function promptText(name: string | null, remote: RemoteState | null | undefined, ownCwd: string = OWN_HOME): string {
  const who = name ?? ui('common.default');
  if (!remote) return `${who}@neon:${displayPath(ownCwd, OWN_HOME)}$`;
  const host = hostById(remote.host);
  return `${host?.account ?? who}@${remote.host}:${displayPath(remote.cwd, host?.home ?? '')}$`;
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

/** Zeile einer Datei auf dem eigenen Laptop (undefined, wenn es sie nicht gibt). */
const ownLine = (p: Record<string, string>): string | undefined => ownFileNode(p.file)?.lines?.[Number(p.n ?? NaN)]?.text;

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
    case 'care':
      return ui('term.care');
    case 'care.plain':
      return `${ui('term.plainHelp')} ${askText({ key: 'ask.help' }, 'admin')}`;
    case 'quatsch':
      return ui(quatschById(p.id)?.answers[Number(p.n)] ?? 'term.quatsch.test');
    case 'quatsch.art':
      return ui(quatschById(p.id)?.art?.label ?? 'term.quatsch.matrix.art');
    case 'box.hint':
      return ui('term.box.hint', { cmd: p.cmd ?? '' });
    case 'box.inside':
      return ui('term.box.inside');
    case 'welcome':
      return ui('term.welcome');
    case 'echo':
      return `${p.prompt ?? ''} ${p.text ?? ''}`;
    case 'unknown':
      return ui('term.unknown', { input: p.input ?? '' });
    case 'unknown.suggest':
      return ui('term.unknownSuggest', { input: p.input ?? '', suggestion: p.suggestion ?? '' });
    case 'help.row':
      return `  ${(p.cmd ?? '').padEnd(10)} ${isHelpCommand(p.cmd) ? COMMAND_HELP[p.cmd ?? ''] : ''}`;
    case 'help.footer':
      return ui('term.help.footer');
    case 'help.detail':
      return isHelpCommand(p.cmd) ? ui(`term.detail.${p.cmd}` as UiKey) : ui('term.unknownHelp', { cmd: p.cmd ?? '' });
    case 'help.example':
      return isHelpCommand(p.cmd) ? ui(`term.example.${p.cmd}` as UiKey) : '';
    case 'help.lexikon':
      return ui('term.lexikon.more', { cmd: p.cmd ?? '' });
    case 'lexikon.open':
      return ui('term.lexikon.open', { title: targetTitle(p.target ?? '') ?? '' });
    case 'lexikon.search':
      return p.query ? ui('term.lexikon.search', { query: p.query }) : ui('term.lexikon.overview');
    case 'help.unknown':
      return ui('term.unknownHelp', { cmd: p.cmd ?? '' });
    case 'whoami.name':
      return p.name ?? ui('common.default');
    case 'whoami.welcome':
      return ui('term.whoamiWelcome');
    case 'whoami.account':
      return hostById(p.host)?.account ?? '';
    case 'whoami.remote':
      return ui('term.whoamiRemote', { name: p.name ?? ui('common.default') });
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
    case 'ls.noHidden':
      return ui('term.noHidden');
    case 'file.line': {
      const text = fileLineText(l) ?? '';
      return p.num ? `${p.num}: ${text}` : text;
    }
    case 'own.line': {
      const text = ownLine(p) ?? '';
      return p.num ? `${p.num}: ${text}` : text;
    }
    case 'truncated':
      return ui(p.kurz ? 'term.truncated.kurz' : 'term.truncated', { total: p.total ?? '' });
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
      return renderLoginLine(l) ?? renderNetLine(l) ?? renderCryptoLine(l) ?? l.key;
  }
}

/** Text der Anmelde-Zeilen (remote-login); null bei fremden Schlüsseln. Gerät, Konto und Gruß kommen aus den Inhalten. */
function renderLoginLine(l: TermLine): string | null {
  const p = l.params ?? {};
  const host = p.host ?? '';
  switch (l.key) {
    case 'login.connecting':
      return ui('term.login.connecting', { host });
    case 'login.account':
      return ui('term.login.account', { account: hostById(p.host)?.account ?? '' });
    case 'login.inserted':
      return ui('term.login.inserted');
    case 'login.greet': {
      const key = hostById(p.host)?.greeting[Number(p.n)];
      return key ? ui(key) : '';
    }
    case 'login.typed':
      return ui('term.login.typed');
    case 'login.aborted':
      return ui('term.login.aborted');
    case 'login.needed':
      return p.host ? ui('term.login.needed', { host }) : ui('term.login.noTask');
    case 'login.typedArg':
      return p.host ? ui('term.login.typedArgHost', { host }) : ui('term.login.typed');
    case 'login.usage':
      return p.host ? ui('term.login.usage', { host }) : ui('term.login.usageNone');
    case 'login.outside':
      return ui('term.login.outside');
    case 'login.address':
      return ui('term.login.address');
    case 'login.unknown':
      return p.suggestion ? ui('term.login.unknownSuggest', { suggestion: p.suggestion }) : ui('term.login.unknown');
    case 'login.noAccess':
      return ui('term.login.noAccess', { host });
    case 'login.ended':
      return ui('term.login.ended', { host, by: p.by ?? '' });
    case 'login.already':
      return ui('term.login.already', { host });
    case 'login.other':
      return ui('term.login.other', { host });
    case 'logout.done':
      return ui('term.logout.done', { host });
    case 'logout.already':
      return ui('term.logout.already');
    default:
      return null;
  }
}

/** Platzhalter eines Geräts für Texte: Name, Adresse, Laufzeit. */
function devParams(d: DeviceDef | undefined): Record<string, string> {
  return d ? { name: d.name, ip: d.ip, ms: d.ms > 0 ? String(d.ms) : '<1' } : { name: '?', ip: '?', ms: '?' };
}

const NET_EXAMPLES: Record<string, UiKey> = {
  ping: 'term.net.example.ping',
  scan: 'term.net.example.scan',
  traceroute: 'term.net.example.traceroute',
  nslookup: 'term.net.example.nslookup',
  router: 'term.net.example.router',
};

/** Text der Netz-Zeilen (Mission 3); null bei fremden Schlüsseln. Namen und Adressen kommen aus den Inhalten. */
function renderNetLine(l: TermLine): string | null {
  const p = l.params ?? {};
  const d = devParams(lineDevice(p));
  const example = () => ui(Object.hasOwn(NET_EXAMPLES, p.cmd ?? '') ? NET_EXAMPLES[p.cmd!] : 'term.net.example.ping');
  switch (l.key) {
    case 'net.none':
      return ui('term.net.none');
    case 'net.usage':
      return ui('term.net.usage', { example: example() });
    case 'net.invalid':
      return ui('term.net.invalid', { example: example() });
    case 'net.outside':
      return ui('term.net.outside');
    case 'net.unknownIp':
      return ui(p.kurz ? 'term.net.unknownIp.kurz' : 'term.net.unknownIp', { ip: p.ip ?? '' });
    case 'net.unknownName':
      return p.suggestion ? ui('term.net.unknownNameSuggest', { name: p.name ?? '', suggestion: p.suggestion }) : ui(p.kurz ? 'term.net.unknownName.kurz' : 'term.net.unknownName', { name: p.name ?? '' });
    case 'net.denied.guest':
      return ui('term.net.deniedGuest', d);
    case 'net.denied.internet':
      return ui('term.net.deniedInternet', d);
    case 'net.noDns':
      return ui('term.net.noDns', { name: p.name ?? '' });
    case 'net.hack':
      return ui('term.net.hack');
    case 'ipconfig.head':
      return ui('term.ipconfig.head', d);
    case 'ipconfig.row': {
      const net = hostById(p.host)?.net;
      switch (p.field) {
        case 'addr':
          return ui('term.ipconfig.addr', d);
        case 'net':
          return ui('term.ipconfig.net', { cidr: net?.cidr ?? '' });
        case 'gw':
          return ui('term.ipconfig.gw', d);
        default:
          return ui('term.ipconfig.dns', d);
      }
    }
    case 'ping.head':
      return ui('term.ping.head', d);
    case 'ping.reply':
      return ui('term.ping.reply', d);
    case 'ping.ok':
      return ui('term.ping.ok', d);
    case 'ping.lost':
      return ui('term.ping.lost', d);
    case 'router.net':
      return ui('term.router.net', { cidr: hostById(p.host)?.net?.cidr ?? '' });
    case 'router.dns':
      return ui('term.router.dns', d);
    case 'router.providerDns':
      return ui('term.router.providerDns', d);
    case 'router.wlanHead':
      return ui('term.router.wlanHead');
    case 'router.wlan':
      return `  ${hostById(p.host)?.net?.wlans[Number(p.n)] ?? ''}`;
    case 'router.devHead':
      return ui('term.router.devHead');
    case 'router.dev': {
      const dev = lineDevice(p);
      return `  ${d.name.padEnd(17)} ${d.ip.padEnd(11)}${dev?.kind === 'guest' ? `  ${ui('term.router.guest')}` : ''}`;
    }
    case 'router.blocked':
      return ui('term.router.blocked');
    case 'router.dnsUsage':
      return ui('term.router.dnsUsage');
    case 'router.dnsSet':
      return ui('term.router.dnsSet', d);
    case 'router.dnsSame':
      return ui('term.router.dnsSame', d);
    case 'router.dnsKept':
      return ui('term.router.dnsKept', { ip: p.ip ?? '' });
    case 'scan.head':
      return ui('term.scan.head', d);
    case 'scan.port': {
      const port = lineDevice(p)?.ports.find((x) => String(x.port) === p.port);
      if (!port) return '';
      const style = (['user', 'admin', 'root'] as const).find((s) => s === p.style) ?? 'admin';
      const meaning = resolveText(TEXTS[port.meaning], style);
      return `  ${`${port.port}/${port.service}`.padEnd(10)} ${meaning}`.trimEnd();
    }
    case 'scan.none':
      return ui('term.scan.none');
    case 'scan.noAnswer':
      return ui('term.scan.noAnswer', d);
    case 'dns.ask':
      return ui('term.dns.ask', d);
    case 'dns.timeout':
      return ui('term.dns.timeout', d);
    case 'dns.answer':
      return ui('term.dns.answer', { ...d, server: lineDevice(p, 'server')?.ip ?? '?' });
    case 'dns.nx':
      return p.suggestion ? ui('term.dns.nxSuggest', { name: p.name ?? '', suggestion: p.suggestion }) : ui('term.dns.nx', { name: p.name ?? '' });
    case 'dns.notServer':
      return ui('term.dns.notServer', d);
    case 'dns.usage':
      return ui('term.dns.usage');
    case 'dns.local':
      return ui('term.dns.local');
    case 'trace.head':
      return ui('term.trace.head', d);
    case 'trace.hop':
      return `  ${p.n ?? ''}  ${d.name} (${d.ip})  ${d.ms} ms`;
    case 'trace.lost':
      return ui('term.trace.lost', { n: p.n ?? '' });
    case 'trace.usage':
      return ui('term.trace.usage');
    default:
      return null;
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
  /** Neuer Netzwerkzustand (Mission 3), falls sich etwas geändert hat (entdeckt, gescannt, DNS). */
  net?: NetState;
  /** Neuer Krypto-Zustand (Mission 4), falls sich etwas geändert hat (geprüft, entschlüsselt). */
  crypto?: CryptoState;
  /** `verbinde`: Das Terminal wartet ab jetzt auf den Zugang für dieses Gerät (remote-login). */
  login?: HostId;
  /** `trennen`: Die Sitzung endet (der Reducer schreibt den Stand des Geräts nach `devices`). */
  logout?: boolean;
  /** `cd` auf dem eigenen Laptop (Übungskiste): neuer Ordner, nur zur Laufzeit. */
  ownCwd?: string;
}

export interface RunContext extends OwnState {
  commands: string[];
  flags: string[];
  name: string | null;
  style?: Style;
  remote?: RemoteState | null;
  /** Zustand im Netz des verbundenen Rechners (Mission 3). */
  net?: NetState | null;
  /** Krypto-Zustand (Mission 4). */
  crypto?: CryptoState | null;
  /** Gesammelte Hinweis-Karten (Schlüssel von der Pinnwand, Mission 4). */
  clues?: string[];
  /** Geteilte Zugänge im Passwort-Manager (remote-login). */
  access?: AccessState[];
  /** Freigeschaltete Handbuch-Einträge: entscheiden, ob `lexikon <wort>` ein Ziel öffnet (add-lexikon-verweise D5). */
  handbook?: string[];
}

/** Ergebnis eines einzelnen Befehls, ohne Echo und Kürzung. */
interface Output {
  lines: TermLine[];
  events: string[];
  failed?: boolean;
  remote?: RemoteState;
  net?: NetState;
  crypto?: CryptoState;
  login?: HostId;
  logout?: boolean;
  ownCwd?: string;
}

const outLine = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'out', key, params } : { kind: 'out', key });
const errLine = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'err', key, params } : { kind: 'err', key });

interface Env {
  ctx: RunContext;
  host: HostDef;
  remote: RemoteState;
}

/** Was Dateibefehle brauchen: ein Dateibaum mit aktuellem Ordner, auf einem fremden Gerät oder auf dem eigenen Laptop. */
interface FileEnv {
  root: FsNode;
  home: string;
  cwd: string;
  granted: readonly string[];
  flags: readonly string[];
  /** Verweis auf eine Dateizeile in der gespeicherten Ausgabe. */
  line: (path: string, params: Record<string, string>) => TermLine;
  /** Neuer Ordner nach `cd`. */
  moved: (cwd: string) => Partial<Output>;
}

const remoteFiles = (env: Env): FileEnv => ({
  root: env.host.root,
  home: env.host.home,
  cwd: env.remote.cwd,
  granted: env.remote.granted,
  flags: env.ctx.flags,
  line: (path, params) => outLine('file.line', { host: env.host.id, file: path, ...params }),
  moved: (cwd) => ({ remote: { ...env.remote, cwd } }),
});

const boxFiles = (view: OwnView): FileEnv => ({
  root: OWN_ROOT,
  home: OWN_HOME,
  cwd: view.cwd,
  granted: [],
  flags: view.flags,
  line: (path, params) => outLine('own.line', { file: ownRel(path), ...params }),
  moved: (cwd) => ({ ownCwd: cwd }),
});

/** Auf dem eigenen Laptop ist alles freiwillig: keine Ereignisse, kein Fehlversuch. */
const voluntary = (out: Output): Output => ({ lines: out.lines, events: [], ...(out.ownCwd ? { ownCwd: out.ownCwd } : {}) });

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

const resolveIn = (env: FileEnv, input: string) => resolvePath(env.root, env.home, env.cwd, input, env.granted, env.flags);

function fileLines(env: FileEnv, path: string, matches?: (text: string) => boolean): TermLine[] {
  const lines = readFile(env.root, path, env.granted, env.flags) ?? [];
  return lines.flatMap((l, n) =>
    !matches || matches(l.text)
      ? [env.line(path, { n: String(n), ...(matches ? { num: String(n + 1) } : {}) })]
      : [],
  );
}

type Handler = (args: string[], env: Env | null, ctx: RunContext) => Output;

/**
 * Gemeinsamer Wächter für Fern-Befehle (design.md D7): Ohne Sitzung sagt das Terminal, dass man auf dem eigenen Laptop
 * ist, und nennt `verbinde` mit dem Gerät des laufenden Auftrags. Ohne Auftrag zeigt es den Weg zur Übungskiste, wenn
 * sie offen ist. Kein Fehlversuch.
 */
export function loginNeeded(ctx: OwnState): Output {
  const host = activeHost(ctx.access ?? []);
  const view = host ? null : ownView(ctx);
  if (view) return { lines: [insideBox(view) ? errLine('box.inside') : errLine('box.hint', { cmd: boxCommand(view) })], events: [] };
  return { lines: [errLine('login.needed', host ? { host } : undefined)], events: [] };
}

const needsRemote =
  (fn: (args: string[], env: Env) => Output): Handler =>
  (args, env, ctx) =>
    env ? fn(args, env) : loginNeeded(ctx);

/** Labor-Dateien, die die Story auf dem eigenen Laptop freigegeben hat (Mission 5, D18). */
const ownFiles = (flags: readonly string[]): OwnFile[] => OWN_FILES.filter((f) => flags.includes(f.flag));

/** Zeilen einer Labor-Datei, mit `matches` nur die passenden samt Nummer. Keine Ereignisse: Die Aufgabe ist freiwillig. */
const ownLines = (f: OwnFile, matches?: (text: string) => boolean): TermLine[] =>
  f.lines.flatMap((text, n) => (!matches || matches(text) ? [outLine('own.line', { file: f.name, n: String(n), ...(matches ? { num: String(n + 1) } : {}) })] : []));

/** Labor-Datei aus Mission 5: antwortet auf `ls`, `cat` und `grep` auch dann, wenn die Übungskiste zu ist. */
type LabReader = (args: string[], files: OwnFile[]) => TermLine[] | null;

/**
 * Dateibefehle (`pwd`, `ls`, `cd`, `cat`, `grep`): auf einem fremden Gerät in dessen Dateibaum, sonst auf dem eigenen
 * Laptop in der offenen Übungskiste. Die Labor-Datei findet man dort wie bisher unter ihrem Namen, in jedem Ordner. Ist
 * nichts davon da, folgt der Hinweis zur Anmeldung.
 */
const files =
  (fn: (args: string[], env: FileEnv) => Output, lab?: LabReader): Handler =>
  (args, env, ctx) => {
    if (env) return fn(args, remoteFiles(env));
    const own = ownFiles(ctx.flags);
    const lines = own.length && lab ? lab(args, own) : null;
    if (lines) return { lines, events: [] };
    const view = ownView(ctx);
    return view ? voluntary(fn(args, boxFiles(view))) : loginNeeded(ctx);
  };
const ownFile = (files: OwnFile[], arg: string | undefined) => files.find((f) => f.name === arg?.replace(/^(\.|~)\//, ''));

/** Netz-Befehle laufen nur auf einem verbundenen Rechner mit Netz (Mission 3). */
const needsNet =
  (fn: (env: NetEnv, args: string[]) => NetOutput): Handler =>
  (args, env, ctx) => {
    const net = env?.host.net;
    if (!env) return loginNeeded(ctx);
    if (!net || !ctx.net) return { lines: [errLine('net.none')], events: [] };
    return fn({ host: env.host.id, net, state: ctx.net, style: ctx.style ?? 'admin', flags: ctx.flags }, args);
  };

/** Krypto-Befehle laufen auf dem verbundenen Rechner, mit Dateien aus seinem Dateibaum (Mission 4), oder in der Übungskiste. */
const crypto =
  (cmd: CryptoCommand): Handler =>
  (args, env, ctx) => {
    const view = env ? null : ownView(ctx);
    // Auf dem eigenen Laptop nur für die Zettel und Rezepte der Übungskiste; `entschluessele` braucht einen Auftrag.
    if (!env && (!view || cmd === 'entschluessele')) return loginNeeded(ctx);
    const tree = env ? remoteFiles(env) : boxFiles(view!);
    const out = runCrypto(cmd, args, {
      ref: (path): Record<string, string> => (env ? { host: env.host.id, file: path } : { file: ownRel(path) }),
      flags: tree.flags,
      crypto: ctx.crypto,
      clues: ctx.clues ?? [],
      resolve: (input) => resolveIn(tree, input),
      pathError,
    });
    return env ? out : voluntary(out);
  };

/** `verbinde <gerät>` (design.md D1/D8): beginnt eine Anmeldung oder erklärt, warum nicht. Nie ein Fehlversuch. */
function connect(args: string[], ctx: RunContext): Output {
  const d = decideConnect(args.join(' '), { access: ctx.access ?? [], remote: ctx.remote });
  const line = (key: string, params?: Record<string, string>) => ({ lines: [errLine(key, params)], events: [] });
  switch (d.kind) {
    case 'start':
      return { lines: [outLine('login.connecting', { host: d.host }), outLine('login.account', { host: d.host })], events: [], login: d.host };
    case 'usage':
      return line('login.usage', d.host ? { host: d.host } : undefined);
    case 'typedArg':
      return line('login.typedArg', d.host ? { host: d.host } : undefined);
    case 'outside':
      return line('login.outside');
    case 'address':
      return line('login.address');
    case 'unknown':
      return line('login.unknown', d.suggestion ? { suggestion: d.suggestion } : undefined);
    case 'noAccess':
      return line('login.noAccess', { host: d.host });
    case 'ended':
      return line('login.ended', { host: d.host, by: d.endedBy });
    case 'already':
      return { lines: [outLine('login.already', { host: d.host })], events: [] };
    case 'other':
      return line('login.other', { host: d.host });
  }
}

const listFiles = files((args, env) => {
  const opts = args.filter((a) => a.startsWith('-'));
  const bad = opts.find((o) => o !== '-a');
  if (bad) return { lines: [errLine('opt.unknown', { opt: bad, cmd: 'ls' })], events: [] };
  const all = opts.includes('-a');
  const target = args.find((a) => !a.startsWith('-')) ?? '.';
  const r = resolveIn(env, target);
  if (!r.ok) return pathError(r);
  if (!isDir(r.node)) return { lines: [outLine('ls.entry', { name: r.node.name, type: 'file', path: r.path })], events: [] };
  const entries = listDir(env.root, r.path, env.granted, all, env.flags);
  if (entries.length === 0) return { lines: [outLine('ls.empty')], events: [] };
  const lines = entries.map((e) => outLine('ls.entry', { name: e.name, type: e.type, path: e.path }));
  // `terminal:ls-a` heißt „Verstecktes gesehen“: Nur dann lobt Nyx (Spieletest F7). Sonst sagt eine Zeile, dass hier
  // nichts versteckt ist, damit niemand am falschen Ordner hängen bleibt.
  if (all && !showsHidden(lines)) return { lines: [...lines, outLine('ls.noHidden')], events: [] };
  return { lines, events: all ? [EV.lsAll] : [] };
});

/** `ls` ohne Übungskiste: nur die Labor-Datei aus Mission 5, sonst der Hinweis zur Anmeldung. */
const listLab: Handler = (args, _env, ctx) => {
  const own = ownFiles(ctx.flags);
  if (!own.length || args.some((a) => !['-a', '.', '~'].includes(a))) return loginNeeded(ctx);
  return { lines: own.map((f) => outLine('ls.entry', { name: f.name, type: 'file', path: f.name })), events: [] };
};

/** Befehlstabelle: Name → Handler mit Argumenten und Kontext (design.md A5). */
const HANDLERS: Record<string, Handler> = {
  clear: () => ({ lines: [], events: [] }),
  help: (args, _env, ctx) => {
    // Liste plus genau eine Fußzeile zum Nachschlagen (add-themen-einfuehrungen D8), nicht nach `help <befehl>`.
    if (args.length === 0) return { lines: [...visibleCommands(ctx.commands).map((c) => outLine('help.row', { cmd: c })), outLine('help.footer')], events: [] };
    const lower = args[0].toLowerCase();
    const cmd = LEXIKON_WORDS.includes(lower) ? LEXIKON_COMMAND : lower;
    if (!visibleCommands(ctx.commands).includes(cmd)) return { lines: [errLine('help.unknown', { cmd: args[0] })], events: [] };
    const lines = [outLine('help.detail', { cmd }), outLine('help.example', { cmd })];
    // Brücke ins Lexikon (add-lexikon-verweise D7): nicht für `lexikon` selbst.
    if (cmd !== LEXIKON_COMMAND && Object.hasOwn(COMMAND_TERMS, cmd)) lines.push(outLine('help.lexikon', { cmd }));
    return { lines, events: [] };
  },
  lexikon: (args, _env, ctx) => {
    const req = lexikonRequest(args, { handbook: ctx.handbook ?? [] });
    return { lines: [req.kind === 'target' ? outLine('lexikon.open', { target: req.target }) : outLine('lexikon.search', { query: req.query })], events: [] };
  },
  whoami: (_args, env, ctx) => {
    // Auf einem fremden Gerät: das Konto des Geräts und ein Satz zum eigenen Namen (remote-login).
    const out: TermLine[] = env
      ? [outLine('whoami.account', { host: env.host.id }), outLine('whoami.remote', { name: ctx.name ?? ui('common.default') })]
      : [outLine('whoami.name', { name: ctx.name ?? ui('common.default') })];
    if (!ctx.flags.includes('terminal:whoami')) out.push(outLine('whoami.welcome'));
    return { lines: out, events: [] };
  },
  verbinde: (args, _env, ctx) => connect(args, ctx),
  trennen: (_args, env) =>
    env
      ? { lines: [outLine('logout.done', { host: env.host.id })], events: [LOGIN_EVENTS.logout(env.host.id)], logout: true }
      : { lines: [outLine('logout.already')], events: [] },
  pwd: files((_args, env) => ({ lines: [outLine('pwd', { path: env.cwd })], events: [] })),
  ls: (args, env, ctx) => (env || ownView(ctx) ? listFiles : listLab)(args, env, ctx),
  cd: files((args, env) => {
    const r = resolveIn(env, args[0] ?? '~');
    if (!r.ok) return pathError(r);
    if (!isDir(r.node)) return { lines: [errLine('notDir', { name: r.node.name })], events: [] };
    return { lines: [], events: [], ...env.moved(r.path) };
  }),
  cat: files(
    (args, env) => {
      if (!args[0]) return { lines: [errLine('cat.usage')], events: [] };
      const r = resolveIn(env, args[0]);
      if (!r.ok) return pathError(r);
      if (isDir(r.node)) return { lines: [errLine('isDir', { name: args[0].replace(/\/+$/, '') })], events: [] };
      return { lines: fileLines(env, r.path), events: [EV.fileRead(r.path)] };
    },
    (args, own) => {
      if (!args[0]) return [errLine('cat.usage')];
      const f = ownFile(own, args[0]);
      return f ? ownLines(f) : null;
    },
  ),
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
  grep: files(
    (args, env) => {
      const [pattern, file] = args;
      if (!pattern || !file) return { lines: [errLine('grep.usage')], events: [] };
      const r = resolveIn(env, file);
      if (!r.ok) return pathError(r);
      if (isDir(r.node)) return { lines: [errLine('isDir', { name: file.replace(/\/+$/, '') })], events: [] };
      const needle = pattern.toLowerCase();
      const lines = fileLines(env, r.path, (t) => t.toLowerCase().includes(needle));
      if (lines.length === 0) return { lines: [outLine('grep.none', { pattern })], events: [] };
      return { lines, events: lines.map((l) => EV.grepMatch(r.path, Number(l.params!.n) + 1)) };
    },
    (args, own) => {
      if (args.length < 2 || args[0].startsWith('-')) return [errLine('grep.usage')];
      const f = ownFile(own, args[1]);
      if (!f) return null;
      const lines = ownLines(f, (t) => t.toLowerCase().includes(args[0].toLowerCase()));
      return lines.length ? lines : [outLine('grep.none', { pattern: args[0] })];
    },
  ),
  ipconfig: needsNet((env) => ipconfig(env)),
  ping: needsNet(ping),
  router: needsNet(router),
  scan: needsNet(scan),
  nslookup: needsNet(nslookup),
  traceroute: needsNet(traceroute),
  caesar: crypto('caesar'),
  haeufigkeit: crypto('haeufigkeit'),
  pruefsumme: crypto('pruefsumme'),
  entschluessele: crypto('entschluessele'),
};

/** Ist unter den Zeilen ein versteckter Eintrag (Name mit Punkt am Anfang)? */
const showsHidden = (lines: readonly TermLine[]) => lines.some((l) => l.key === 'ls.entry' && !!l.params?.name?.startsWith('.'));

/** Filtert die Ausgabe eines Befehls wie `grep` (Kopfzeile von `ps` bleibt). */
function pipeToGrep(out: Output, pattern: string): Output {
  const needle = pattern.toLowerCase();
  // Hat der Filter alles Versteckte entfernt, wurde es nicht gesehen.
  const left = { ...out, lines: out.lines.filter((l) => l.key !== 'ls.noHidden') };
  const kept = left.lines.filter((l) => HEAD_KEYS.includes(l.key) || (l.kind === 'out' && renderTermLine(l).toLowerCase().includes(needle)));
  const lines = kept.map((l) => (l.key === 'file.line' || l.key === 'own.line' ? { ...l, params: { ...l.params, num: String(Number(l.params?.n) + 1) } } : l));
  const events = lines.filter((l) => l.key === 'file.line').map((l) => EV.grepMatch(l.params!.file, Number(l.params!.n) + 1));
  if (!showsHidden(lines)) left.events = left.events.filter((e) => e !== EV.lsAll);
  if (!lines.some((l) => !HEAD_KEYS.includes(l.key))) return { lines: [outLine('grep.none', { pattern })], events: [...left.events], remote: left.remote, net: left.net, crypto: left.crypto, login: left.login, logout: left.logout, ownCwd: left.ownCwd };
  return { lines, events: [...left.events, ...events], remote: left.remote, net: left.net, crypto: left.crypto, login: left.login, logout: left.logout, ownCwd: left.ownCwd, failed: left.failed };
}

/** Kopfzeilen, die `| grep` stehen lässt. */
const HEAD_KEYS = ['ps.head', 'router.devHead', 'scan.head', 'caesar.head', 'caesar.allHead', 'freq.head'];

type Step = { kind: 'run'; cmd: string; args: string[] } | { kind: 'stop'; out: Output };

/** Prüft einen Befehlsnamen: gesperrt, noch nicht freigeschaltet, unbekannt oder ausführbar. */
function check(word: string, args: string[], ctx: RunContext): Step {
  const lower = word.toLowerCase();
  // `ssh ag@ag-pc <zugang>`: Der Zugang wird nicht getippt (Review M2); das Echo ist schon maskiert.
  if ((lower === 'ssh' || lower === 'telnet' || lower === 'rlogin') && args.length > 1) return { kind: 'stop', out: { lines: [errLine('login.typedArg')], events: [EV.blocked(lower)] } };
  if (BLOCKED.has(lower)) return { kind: 'stop', out: { lines: [errLine('blocked', { cmd: lower })], events: [EV.blocked(lower)] } };
  if (LEXIKON_WORDS.includes(lower) && hasLexikon(ctx.commands)) return { kind: 'run', cmd: LEXIKON_COMMAND, args };
  const cmd = ALIASES.get(lower) ?? lower;
  if (ctx.commands.includes(cmd) && Object.hasOwn(HANDLERS, cmd)) return { kind: 'run', cmd, args };
  if ((GAME_COMMANDS as readonly string[]).includes(cmd)) return { kind: 'stop', out: { lines: [errLine('notYet')], events: [] } };
  const suggestion = suggestCommand(cmd, visibleCommands(ctx.commands));
  return {
    kind: 'stop',
    out: {
      lines: [suggestion ? errLine('unknown.suggest', { input: word, suggestion }) : errLine('unknown', { input: word })],
      events: [],
      // Ein Tippfehler zählt. Ein Wort, das keinem Befehl ähnelt, ist Ausprobieren und kein Scheitern.
      failed: suggestion !== null,
    },
  };
}

/**
 * Wörter nach `lexikon`/`man`, wenn die Eingabe das Lexikon öffnet (ohne Pipe, nur mit `help`); sonst `null`. Das
 * Terminal-Fenster öffnet damit das Lexikon mit derselben Auflösung wie die Ausgabezeile.
 */
export function lexikonArgs(raw: string, commands: readonly string[]): string[] | null {
  if (raw.includes('|') || !hasLexikon(commands)) return null;
  const [first, ...args] = raw.trim().split(/\s+/);
  return LEXIKON_WORDS.includes((first ?? '').toLowerCase()) ? args : null;
}

/** Anführungszeichen und andere Zeichen am Rand eines Worts. */
const bare = (word: string | undefined) => (word ?? '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLowerCase();
/** Rief die Eingabe das Lexikon auf, auch vertippt mit Anführungszeichen, `;`, `&&` oder hinter einer Pipe? */
const asksLexikon = (raw: string) => /lexikon/i.test(raw) || raw.split(/[|;&]/).some((part) => LEXIKON_WORDS.includes(bare(part.trim().split(/\s+/)[0])));

/** `help <wort>` ohne Suchwort: Nur ein bekannter Befehl bleibt stehen. `null`, wenn die Eingabe kein `help` ist. */
function helpText(raw: string): string | null {
  const [first, ...args] = raw.trim().split(/\s+/);
  if (first.toLowerCase() !== 'help' || raw.includes('|')) return null;
  if (args.length === 0) return raw;
  const word = args[0].toLowerCase();
  if (!isHelpCommand(word) && !LEXIKON_WORDS.includes(word)) return first;
  return args.length === 1 ? raw : `${first} ${args[0]}`;
}

/** Steht statt einer Eingabe, die kein Befehl ist: Sie kann alles enthalten, auch ein Passwort oder ein Suchwort. */
const HIDDEN_INPUT = '…';
/** Beginnt die Eingabe (auch hinter jeder Pipe) mit einem Wort, das das Spiel kennt? */
/** Meldungen, die einen Befehl empfehlen: Ist er noch nicht frei, steht dort die kurze Fassung ohne ihn. */
const TIPS: Readonly<Record<string, string>> = { truncated: 'grep', 'net.unknownIp': 'router', 'net.unknownName': 'router' };
const withoutLockedTips = (lines: readonly TermLine[], commands: readonly string[]): TermLine[] =>
  lines.map((l) => (Object.hasOwn(TIPS, l.key) && !commands.includes(TIPS[l.key]) ? { ...l, params: { ...l.params, kurz: '1' } } : l));

/** „kill“ ohne Prozessnummer („kill mich bitte“) kann ein Hilferuf sein. */
const killCry = (raw: string): boolean => /^\s*kill\s+(?!\d+\s*$)\S/i.test(raw) && soundsLikeCrisis(raw);

const isCommand = (raw: string): boolean =>
  !killCry(raw) &&
  raw.split('|').every((part) => {
    const word = (part.trim().split(/\s+/)[0] ?? '').toLowerCase();
    const cmd = ALIASES.get(word) ?? word;
    return (GAME_COMMANDS as readonly string[]).includes(cmd) || LEXIKON_WORDS.includes(word) || BLOCKED.has(word);
  });

/**
 * Klingt eine Eingabe im Terminal nach einer Notlage? Echte Befehle nie; hinter `help`, `lexikon` und `man` erst ein
 * ganzer Satz, damit „man mobbing“ den Artikel öffnet.
 */
export function isCryForHelp(raw: string, commands: readonly string[]): boolean {
  const text = raw.trim();
  const words = text.split(/\s+/).length;
  // Ein Wort aus `QUATSCH` darf einen Hilferuf weder auslösen noch verdecken: Geprüft wird mit und ohne diese Wörter.
  const rest = text.split(/\s+/).filter((w) => !QUATSCH_WORDS.has(bare(w))).join(' ');
  const asks = lexikonArgs(text, commands) !== null ? words > (/^man\s/i.test(text) ? 2 : 3) : /^help\s/i.test(text) ? words > 2 : !isCommand(text);
  return asks && (soundsLikeCrisis(text) || soundsLikeCrisis(rest));
}

/** Rufnummern und Wörter, die jemand in Not auch ins Terminal tippen könnte. */
const EMERGENCY = /^(?:112|110|116 ?111|notruf|notfall|sos)$/;

/**
 * Ruft jemand schlicht um Hilfe („hilfe“, „test hilfe“, „hilfeee er kommt“, „112“)? Dann nennt das Terminal beide Wege:
 * `help` für das Spiel und echte Menschen. Ein Wort aus `QUATSCH` verdeckt das nicht, ein echter Befehl schon.
 */
function asksForHelp(raw: string): boolean {
  if (isCommand(raw)) return false;
  const norm = normalize(raw).trim();
  return isPlainHelp(normalize(raw)) || EMERGENCY.test(norm) || norm.split(' ').some((w) => /^(?:hilf|hilfe+)$/.test(w));
}

/** Eingabezeile, wie sie gespeichert wird. */
const withoutSearch = (raw: string): string => helpText(raw) ?? (asksLexikon(raw) ? LEXIKON_COMMAND : raw.trim() === '' || isCommand(raw) ? raw : HIDDEN_INPUT);

/**
 * Was im Lexikon gesucht wurde, bleibt privat (prepare-social-missionen D7): Die Eingabezeile wird zu `lexikon` ohne
 * Wort, die Ausgabe darunter verliert Ziel und Suchwort, `history` den ganzen Eintrag. Das gilt auch für `help <wort>` mit
 * unbekanntem Wort. Ebenso bleibt von einer Eingabe, die kein Befehl ist, nichts übrig (Testlauf 2026-12-22, S3 und S4). Läuft beim Speichern und beim Laden, damit auch ältere Stände sauber werden. Im offenen Terminal
 * bleibt alles bis zum Neuladen sichtbar.
 */
export function withoutLexikonSearch(term: TerminalState): TerminalState {
  // Ohne Suchwort zeigt `lexikon.search` den neutralen Satz „Lexikon geöffnet“.
  const neutral = (l: TermLine): TermLine => ({ kind: l.kind, key: 'lexikon.search' });
  let searched = false;
  return {
    lines: term.lines.filter((l) => l.key !== 'care' && l.key !== 'care.plain').map((l) => {
      if (l.kind === 'in' && l.key === 'echo') {
        const raw = l.params?.text ?? '';
        const text = withoutSearch(raw);
        searched = text === LEXIKON_COMMAND;
        return text === raw ? l : { ...l, params: { ...l.params, text } };
      }
      if (l.key === 'unknown' || l.key === 'unknown.suggest') return { ...l, params: { ...l.params, input: HIDDEN_INPUT } };
      if (l.key === 'help.unknown') return { ...l, params: { cmd: '…' } };
      if (l.key === 'lexikon.open' || l.key === 'lexikon.search') return neutral(l);
      // Meldungen unter einer solchen Eingabe können das Wort wiederholen („Diesen Befehl kenne ich nicht: …“).
      const repeats = l.kind === 'err' || l.key === 'grep.none';
      return l.params && repeats && (searched || asksLexikon(l.params.input ?? '')) ? neutral(l) : l;
    }),
    history: term.history.filter((h) => withoutSearch(h) === h && (helpText(h) !== null || !asksLexikon(h))),
  };
}

/** Ereignis eines ausgeführten Befehls; `lexikon` meldet keines (sonst entstünde ein Flag im Spielstand). */
const commandEvent = (cmd: string): string[] => (cmd === LEXIKON_COMMAND ? [] : [EV.command(cmd)]);

/** Antwort auf Quatsch: nur wenn die ganze Eingabe ein Wort aus der Liste ist, nie in einer heiklen Mission. Kein Fehlversuch. */
function nonsense(text: string, ctx: RunContext, before: readonly TermLine[]): Output | null {
  const q = quatschFor(text);
  if (!q || isQuietBeat(ctx.beat, ctx.flags)) return null;
  const told = before.filter((l) => l.key === 'quatsch' && l.params?.id === q.id).length;
  const answer = outLine('quatsch', { id: q.id, n: String(told % q.answers.length) });
  return { lines: q.art ? [outLine('quatsch.art', { id: q.id }), answer] : [answer], events: [] };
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
    return { ...out, events: [...commandEvent(left.cmd), ...out.events] };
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
  if (out.failed || out.lines.some((l) => l.kind === 'err')) return { ...out, events: [...commandEvent(left.cmd), ...out.events] };
  const filtered = pipeToGrep(out, rightArgs[0]);
  return { ...filtered, events: [...commandEvent(left.cmd), EV.command('grep'), ...filtered.events] };
}

/** Kürzt Ausgaben über `MAX_OUTPUT` Zeilen mit Hinweis. */
function truncate(lines: TermLine[]): TermLine[] {
  if (lines.length <= MAX_OUTPUT) return lines;
  // Die Befehlsliste von `help` (erkennbar an ihrer Fußzeile) ist das Nachschlagewerk und wird nie gekürzt:
  // Sonst fehlen bei vielen freigeschalteten Befehlen (Mission 4) gerade die neuesten.
  if (lines.at(-1)?.key === 'help.footer') return lines;
  return [...lines.slice(0, MAX_OUTPUT), outLine('truncated', { total: String(lines.length) })];
}

/** Führt eine Eingabe aus: erzeugt die neuen Zeilen, den neuen Verlauf und Ereignisse, ohne etwas zu verändern. */
export function runCommand(raw: string, term: TerminalState, ctx: RunContext): RunResult {
  // Ein Schlüssel landet nie in Zeilen oder Verlauf (design.md D11): gespeichert wird „•••“. Der bekannte Schlüssel
  // wird überall ersetzt, bevor die Eingabe ausgeführt wird; ein anderer dritter Teil bei entschluessele zusätzlich.
  const text = hideKey(raw.slice(0, LIMITS.string));
  // Maskieren kann die Zeile verlängern („b“ wird zu „•••“), gespeichert wird höchstens LIMITS.string.
  const shown = maskLogin(maskSecret(text)).slice(0, LIMITS.string);
  const echo: TermLine = { kind: 'in', key: 'echo', params: { prompt: promptText(ctx.name, ctx.remote, ownView(ctx)?.cwd), text: shown } };
  const history = text.trim() ? [...term.history, shown].slice(-LIMITS.terminalHistory) : term.history;
  if (!text.trim()) return { terminal: { lines: [...term.lines, echo].slice(-LIMITS.terminalLines), history }, event: null, events: [], failed: false };
  // Ein Hilferuf im Terminal ist kein Tippfehler: Es zeigt den Weg zu echten Menschen und zählt nichts. Davon bleibt nichts gespeichert.
  // Diese Prüfung steht immer vor allen anderen Antworten, auch vor dem Quatsch. „Hilf mir“ allein bekommt beide Wege genannt.
  const out: Output = isCryForHelp(text, ctx.commands)
    ? { lines: [outLine('care')], events: [] }
    : asksForHelp(text)
      ? { lines: [outLine('care.plain')], events: [] }
      : (nonsense(text, ctx, term.lines) ?? execute(text.trim(), ctx));
  const cleared = out.events[0] === EV.command('clear');
  const lines = cleared ? [] : [...term.lines, echo, ...withoutLockedTips(truncate(out.lines), ctx.commands)];
  return {
    terminal: { lines: lines.slice(-LIMITS.terminalLines), history },
    event: out.events[0] ?? null,
    events: out.events,
    failed: !!out.failed,
    ...(out.remote ? { remote: out.remote } : {}),
    ...(out.net ? { net: out.net } : {}),
    ...(out.crypto ? { crypto: out.crypto } : {}),
    ...(out.login ? { login: out.login } : {}),
    ...(out.logout ? { logout: true } : {}),
    ...(out.ownCwd ? { ownCwd: out.ownCwd } : {}),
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

/** Bei Befehlen aus zwei oder drei Buchstaben ist nur ein Fehler ein Tippfehler („wow“ meint nicht `cd`), dazu vertauschte Buchstaben („sl“). */
const maxTypos = (input: string, cmd: string) => (cmd.length > 3 || [...input].sort().join('') === [...cmd].sort().join('') ? 2 : 1);

export function suggestCommand(input: string, unlocked: string[]): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of unlocked) {
    const d = levenshtein(input, c);
    if (d < bestDist && d <= maxTypos(input, c)) {
      best = c;
      bestDist = d;
    }
  }
  return best;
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
    const c = completeCommand(input, visibleCommands(ctx.commands));
    return c ? { value: c } : {};
  }
  const host = ctx.remote ? HOSTS[ctx.remote.host] : undefined;
  const cut = input.search(/\S*$/);
  const head = input.slice(0, cut);
  if (!host || !ctx.remote) {
    const word = input.slice(cut);
    const view = ownView(ctx);
    if (view) return completed(head, completePath(OWN_ROOT, OWN_HOME, view.cwd, word, [], view.flags));
    const own = word ? ownFiles(ctx.flags).filter((f) => f.name.startsWith(word)) : [];
    return own.length === 1 ? { value: head + own[0].name } : {};
  }
  return completed(head, completePath(host.root, host.home, ctx.remote.cwd, input.slice(cut), ctx.remote.granted, ctx.flags));
}

function completed(head: string, c: Completion): { value?: string; options?: string[] } {
  if (c.kind === 'one') return { value: head + c.value };
  return c.kind === 'many' ? { options: c.options } : {};
}
