/**
 * Reine Netz-Logik für Mission 3 (design.md A3, D10). Liest ausschließlich Inhaltsdaten (`NetDef`) und stellt nie eine
 * Netzwerkanfrage. Nachschlagen nur über `Map`s bzw. `Object.hasOwn`: Eingaben wie `__proto__` oder `constructor`
 * sind einfach unbekannt. Zeiten und Wege sind fest, es gibt keinen Zufall.
 */
import type { DeviceDef, NetDef, NetState, Style } from '../engine/types';
import { levenshtein } from './levenshtein';

/** Längste Eingabe, die als Ziel angeschaut wird (design.md D10). */
export const MAX_TARGET_INPUT = 64;
/** Längster Name (Gerätename oder Übungsname). */
export const MAX_NAME = 63;

const OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)';
/** IPv4 in strenger Form: vier Zahlen von 0 bis 255, ohne führende Nullen. */
export const IPV4 = new RegExp(`^${OCTET}(?:\\.${OCTET}){3}$`);
const NAME = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/;

export type Target = { kind: 'ip'; ip: string } | { kind: 'name'; name: string; dotted: boolean } | { kind: 'invalid' };

/** Versteht eine Eingabe als Adresse oder Name (Schreibweise egal), sonst `invalid`. */
export function parseTarget(input: string): Target {
  const raw = input.slice(0, MAX_TARGET_INPUT).trim().toLowerCase();
  if (IPV4.test(raw)) return { kind: 'ip', ip: raw };
  // Sieht aus wie eine Adresse (nur Ziffern und Punkte), ist aber keine: z. B. 10.0.0.300 oder 010.0.0.1.
  if (/^[\d.]+$/.test(raw)) return { kind: 'invalid' };
  if (raw.length === 0 || raw.length > MAX_NAME || !NAME.test(raw)) return { kind: 'invalid' };
  return { kind: 'name', name: raw, dotted: raw.includes('.') };
}

const ipNumber = (ip: string) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0);

/** Liegt die Adresse im Netz (CIDR, z. B. `10.0.0.0/24`)? */
export function inCidr(ip: string, cidr: string): boolean {
  const [base, bitsRaw] = cidr.split('/');
  const bits = Number(bitsRaw);
  if (!IPV4.test(ip) || !IPV4.test(base) || !Number.isInteger(bits) || bits < 0 || bits > 32) return false;
  const size = 2 ** (32 - bits);
  return Math.floor(ipNumber(ip) / size) === Math.floor(ipNumber(base) / size);
}

/** Übungsnamen enden auf `.example` oder `.test` (RFC 2606). */
export const isPracticeName = (name: string) => /\.(example|test)$/.test(name);

interface Index {
  byId: Map<string, DeviceDef>;
  byIp: Map<string, DeviceDef>;
  byName: Map<string, DeviceDef>;
}

const INDEX = new WeakMap<NetDef, Index>();

function index(net: NetDef): Index {
  let ix = INDEX.get(net);
  if (!ix) {
    ix = {
      byId: new Map(net.devices.map((d) => [d.id, d])),
      byIp: new Map(net.devices.map((d) => [d.ip, d])),
      byName: new Map(net.devices.map((d) => [d.name.toLowerCase(), d])),
    };
    INDEX.set(net, ix);
  }
  return ix;
}

/** Gerät nach ID (ohne Zugriff auf Objekt-Prototypen). */
export const deviceById = (net: NetDef, id: string | undefined): DeviceDef | undefined => (id === undefined ? undefined : index(net).byId.get(id));

export const isDnsServer = (net: NetDef, id: string) => Object.hasOwn(net.dnsServers, id);
export const dnsWorks = (net: NetDef, id: string) => isDnsServer(net, id) && net.dnsServers[id].works;

export type Resolved =
  | { kind: 'device'; device: DeviceDef }
  | { kind: 'unknownIp'; ip: string }
  | { kind: 'unknownName'; name: string; suggestion: string | null }
  | { kind: 'noDns'; name: string }
  | { kind: 'outside' }
  | { kind: 'invalid' };

function suggestName(name: string, candidates: string[]): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = levenshtein(name, c);
    if (d < bestDist) {
      best = c;
      bestDist = d;
    }
  }
  return bestDist <= 3 ? best : null;
}

/**
 * Löst ein Ziel auf (design.md D10): Gerät, unbekannt im Übungsnetz (mit Vorschlag), außerhalb der Übung oder ungültig.
 * Namen mit Punkt brauchen einen DNS-Server, der antwortet (`noDns`). Lokale Namen (ohne Punkt) kennt der Router.
 */
export function resolveTarget(net: NetDef, state: NetState, input: string): Resolved {
  const t = parseTarget(input);
  const ix = index(net);
  if (t.kind === 'invalid') return { kind: 'invalid' };
  if (t.kind === 'ip') {
    const dev = ix.byIp.get(t.ip);
    if (dev) return { kind: 'device', device: dev };
    return inCidr(t.ip, net.cidr) ? { kind: 'unknownIp', ip: t.ip } : { kind: 'outside' };
  }
  if (t.dotted && !isPracticeName(t.name)) return { kind: 'outside' };
  const local = (d: DeviceDef) => !d.name.includes('.');
  const dev = ix.byName.get(t.name);
  if (t.dotted && !dnsWorks(net, state.dns)) return { kind: 'noDns', name: t.name };
  if (dev && local(dev) === !t.dotted) return { kind: 'device', device: dev };
  const candidates = net.devices.filter((d) => local(d) === !t.dotted && d.kind !== 'ghost').map((d) => d.name.toLowerCase());
  return { kind: 'unknownName', name: t.name, suggestion: suggestName(t.name, candidates) };
}

const STYLE_RANK: Record<Style, number> = { user: 0, admin: 1, root: 2 };
export const visibleInStyle = (d: DeviceDef, style: Style) => STYLE_RANK[d.minStyle] <= STYLE_RANK[style];

/** Anfangszustand nach `connect`: nur das eigene Gerät ist bekannt, eingetragen ist der DNS-Server aus den Inhalten. */
export function initialNetState(net: NetDef): NetState {
  return { discovered: [net.selfId], scanned: [], flagged: [], dns: net.initialDns };
}

/** Geräte, die der Router als verbunden listet (`router geraete`), im aktuellen Stil. */
export function routerClients(net: NetDef, style: Style): DeviceDef[] {
  return net.devices.filter((d) => (d.kind === 'self' || d.kind === 'treff' || d.kind === 'guest') && visibleInStyle(d, style));
}

/**
 * Entdeckte Geräte, die Karte und Liste zeigen. Der Stil bestimmt die Sichtbarkeit; die IDs bleiben gleich, sodass ein
 * Stilwechsel nichts verschiebt (design.md D5).
 */
export function visibleDevices(net: NetDef, style: Style, state: NetState): DeviceDef[] {
  return net.devices.filter((d) => state.discovered.includes(d.id) && visibleInStyle(d, style));
}

/** Fügt entdeckte Geräte hinzu (nur bekannte IDs, ohne Doppelte, Reihenfolge der Inhalte). */
export function discover(net: NetDef, state: NetState, ids: readonly string[]): NetState {
  const add = ids.filter((id) => !!deviceById(net, id) && !state.discovered.includes(id));
  if (add.length === 0) return state;
  const all = new Set([...state.discovered, ...add]);
  return { ...state, discovered: net.devices.filter((d) => all.has(d.id)).map((d) => d.id) };
}

/** Darf das Gerät angepingt werden? Gäste nie (Scope). */
export const canPing = (d: DeviceDef) => d.kind !== 'guest';

/** Scope des Scans: nur das eigene Gerät, der Router und die Geräte des Treffs (design.md A3). */
export function scanScope(d: DeviceDef): 'ok' | 'guest' | 'internet' | 'down' {
  if (d.kind === 'guest') return 'guest';
  if (d.kind === 'internet') return 'internet';
  if (d.down) return 'down';
  return 'ok';
}

/** Weg vom Router zum Gerät (`traceroute`): Internet über die Route, im Netz direkt. */
export function routeTo(net: NetDef, d: DeviceDef): DeviceDef[] {
  if (d.route) return d.route.flatMap((id) => deviceById(net, id) ?? []);
  return [d];
}

/** Prüft einen Netzwerkzustand gegen die Inhalte (Ladeprüfung, Reducer-Grenzen). */
export function validNetState(net: NetDef, s: NetState): boolean {
  const ix = index(net);
  const ok = (xs: unknown) =>
    Array.isArray(xs) && xs.length <= net.devices.length && new Set(xs).size === xs.length && xs.every((x) => typeof x === 'string' && ix.byId.has(x));
  return (
    ok(s.discovered) &&
    ok(s.scanned) &&
    ok(s.flagged) &&
    typeof s.dns === 'string' &&
    isDnsServer(net, s.dns) &&
    s.discovered.includes(net.selfId) &&
    s.scanned.every((id) => s.discovered.includes(id)) &&
    s.flagged.every((id) => s.scanned.includes(id))
  );
}
