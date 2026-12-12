/**
 * Netz-Befehle des Terminals (design.md A4): `ipconfig`, `ping`, `router`, `scan`, `nslookup`, `traceroute`.
 * Jeder Handler liefert Zeilen (Schlüssel + Parameter, keine Inhaltstexte), Ereignisse, ob es ein Fehlversuch war,
 * und den neuen Netzwerkzustand. Alles läuft gegen die Inhaltsdaten, nie gegen ein echtes Netz.
 */
import { NET_EVENTS as EV, type DeviceDef, type HostId, type NetDef, type NetState, type Style, type TermLine } from '../engine/types';
import { deviceById, discover, dnsWorks, isDnsServer, isPracticeName, parseTarget, resolveTarget, routeTo, routerClients, scanScope, type Resolved } from './net';

/** Router-Ausgaben haben höchstens so viele Zeilen (Spec terminal, „Router ansehen“). */
const MAX_OUTPUT_NET = 20;

export interface NetOutput {
  lines: TermLine[];
  events: string[];
  failed?: boolean;
  net?: NetState;
}

export interface NetEnv {
  host: HostId;
  net: NetDef;
  state: NetState;
  style: Style;
  /** Flags des Spielstands: `router dns` wartet auf `NetDef.dnsChangeFlag` (Mission 3, erst ab Beat 5). */
  flags: readonly string[];
}

const out = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'out', key, params } : { kind: 'out', key });
const err = (key: string, params?: Record<string, string>): TermLine => (params ? { kind: 'err', key, params } : { kind: 'err', key });

/** Befehle mit Ziel, deren Beispiel `net.invalid` nennt. */
export const NET_TARGET_COMMANDS = ['ping', 'scan', 'nslookup', 'traceroute', 'router'] as const;

/** Rückmeldung zu einem Ziel, das kein Gerät ist (ungültig, außerhalb, unbekannt, ohne DNS). */
function notADevice(r: Exclude<Resolved, { kind: 'device' }>, cmd: string): NetOutput {
  switch (r.kind) {
    case 'invalid':
      return { lines: [err('net.invalid', { cmd })], events: [] };
    case 'outside':
      return { lines: [err('net.outside')], events: [EV.outside] };
    case 'unknownIp':
      return { lines: [err('net.unknownIp', { ip: r.ip })], events: [EV.unknown], failed: true };
    case 'unknownName':
      return {
        lines: [err('net.unknownName', r.suggestion ? { name: r.name, suggestion: r.suggestion } : { name: r.name })],
        events: [EV.unknown],
        failed: true,
      };
    case 'noDns':
      return { lines: [err('net.noDns', { name: r.name })], events: [] };
  }
}

const dev = (env: NetEnv, d: DeviceDef) => ({ host: env.host, device: d.id });

/** `ipconfig` (auch `ip`, `ifconfig`): eigene Adresse, Netz, Gateway und DNS-Server. Entdeckt eigenes Gerät und Router. */
export function ipconfig(env: NetEnv): NetOutput {
  const self = deviceById(env.net, env.net.selfId)!;
  const router = deviceById(env.net, env.net.routerId)!;
  const dns = deviceById(env.net, env.state.dns)!;
  return {
    lines: [
      out('ipconfig.head', dev(env, self)),
      out('ipconfig.row', { ...dev(env, self), field: 'addr' }),
      out('ipconfig.row', { ...dev(env, router), field: 'net' }),
      out('ipconfig.row', { ...dev(env, router), field: 'gw' }),
      out('ipconfig.row', { ...dev(env, dns), field: 'dns' }),
    ],
    events: [],
    net: discover(env.net, env.state, [self.id, router.id]),
  };
}

/** Wege-Stationen, die eine Antwort von `d` mitbringt (Internet: die Route; im Netz: das Gerät selbst). */
const reached = (env: NetEnv, d: DeviceDef) => routeTo(env.net, d).map((x) => x.id);

export function ping(env: NetEnv, args: string[]): NetOutput {
  if (!args[0]) return { lines: [err('net.usage', { cmd: 'ping' })], events: [] };
  const r = resolveTarget(env.net, env.state, args[0]);
  if (r.kind !== 'device') return notADevice(r, 'ping');
  const d = r.device;
  if (d.kind === 'guest') return { lines: [err('net.denied.guest', dev(env, d))], events: [EV.denied(d.id)] };
  if (d.down) {
    return {
      lines: [out('ping.head', dev(env, d)), err('ping.lost', dev(env, d))],
      events: [EV.pingLost(d.id)],
      net: discover(env.net, env.state, d.route ? d.route.slice(0, -1).concat(d.id) : [d.id]),
    };
  }
  return {
    lines: [out('ping.head', dev(env, d)), ...[1, 2, 3].map((n) => out('ping.reply', { ...dev(env, d), n: String(n) })), out('ping.ok', dev(env, d))],
    events: [EV.pingOk(d.id)],
    net: discover(env.net, env.state, reached(env, d)),
  };
}

export function scan(env: NetEnv, args: string[]): NetOutput {
  const opt = args.find((a) => a.startsWith('-'));
  if (opt) return { lines: [err('opt.unknown', { opt, cmd: 'scan' })], events: [] };
  if (!args[0]) return { lines: [err('net.usage', { cmd: 'scan' })], events: [] };
  const r = resolveTarget(env.net, env.state, args[0]);
  if (r.kind !== 'device') return notADevice(r, 'scan');
  const d = r.device;
  switch (scanScope(d)) {
    case 'guest':
      return { lines: [err('net.denied.guest', dev(env, d))], events: [EV.denied(d.id)] };
    case 'internet':
      return { lines: [err('net.denied.internet', dev(env, d))], events: [EV.denied(d.id)] };
    case 'down':
      return { lines: [out('scan.head', dev(env, d)), err('scan.noAnswer', dev(env, d))], events: [], net: discover(env.net, env.state, [d.id]) };
    case 'ok': {
      const found = discover(env.net, env.state, [d.id]);
      const scanned = found.scanned.includes(d.id) ? found.scanned : [...found.scanned, d.id];
      const ports = d.ports.length
        ? d.ports.map((p) => out('scan.port', { ...dev(env, d), port: String(p.port), style: env.style }))
        : [out('scan.none', dev(env, d))];
      return { lines: [out('scan.head', dev(env, d)), ...ports], events: [EV.scanDone(d.id)], net: { ...found, scanned } };
    }
  }
}

/** `router`: Übersicht, `router geraete`, `router dns <adresse>`. Alles andere steht nicht im Auftrag. */
export function router(env: NetEnv, args: string[]): NetOutput {
  const sub = (args[0] ?? '').toLowerCase();
  const routerDev = deviceById(env.net, env.net.routerId)!;
  if (sub === '') {
    const dns = deviceById(env.net, env.state.dns)!;
    const provider = deviceById(env.net, env.net.providerDns)!;
    const lines = [out('router.net', { host: env.host }), out('router.dns', dev(env, dns))];
    if (env.net.providerDnsStyles.includes(env.style)) lines.push(out('router.providerDns', dev(env, provider)));
    lines.push(out('router.wlanHead'), ...env.net.wlans.map((_, n) => out('router.wlan', { host: env.host, n: String(n) })));
    return { lines: lines.slice(0, MAX_OUTPUT_NET), events: [], net: discover(env.net, env.state, [routerDev.id]) };
  }
  if (sub === 'geraete' || sub === 'geräte') {
    const clients = routerClients(env.net, env.style);
    return {
      lines: [out('router.devHead'), ...clients.map((d) => out('router.dev', dev(env, d)))].slice(0, MAX_OUTPUT_NET),
      events: [],
      net: discover(env.net, env.state, [routerDev.id, ...clients.map((d) => d.id)]),
    };
  }
  if (sub === 'dns') {
    // Die DNS-Einstellung steht erst nach der Grenze an (Beat 5); vorher wie ein noch nicht freigeschalteter Befehl.
    if (env.net.dnsChangeFlag && !env.flags.includes(env.net.dnsChangeFlag)) return { lines: [err('notYet')], events: [] };
    return setDns(env, args[1]);
  }
  return { lines: [err('router.blocked')], events: ['cmd.blocked:router'] };
}

/** `router dns <adresse>`: übernimmt nur einen DNS-Server, der antwortet (design.md D5/R4). */
function setDns(env: NetEnv, input: string | undefined): NetOutput {
  if (!input) return { lines: [err('router.dnsUsage')], events: [] };
  const t = parseTarget(input);
  if (t.kind !== 'ip') return { lines: [err('net.invalid', { cmd: 'router' })], events: [] };
  const r = resolveTarget(env.net, env.state, t.ip);
  if (r.kind === 'outside') return { lines: [err('net.outside')], events: [EV.outside] };
  if (r.kind !== 'device') return { lines: [err('router.dnsKept', { ip: t.ip })], events: [EV.dnsKept], failed: true };
  const d = r.device;
  // Gäste-Geräte stehen nicht im Auftrag: Scope-Erklärung, kein Fehlversuch.
  if (d.kind === 'guest') return { lines: [err('net.denied.guest', dev(env, d))], events: [EV.denied(d.id)] };
  if (d.id === env.state.dns) return { lines: [out('router.dnsSame', dev(env, d))], events: [] };
  if (isDnsServer(env.net, d.id) && dnsWorks(env.net, d.id)) {
    const fixed = discover(env.net, env.state, [...reached(env, d), ...routeTo(env.net, deviceById(env.net, env.net.webId)!).map((x) => x.id)]);
    return { lines: [out('net.hack'), out('router.dnsSet', dev(env, d))], events: [EV.dnsFixed], net: { ...fixed, dns: d.id } };
  }
  return { lines: [err('router.dnsKept', { ip: d.ip })], events: [EV.dnsKept], failed: true };
}

/** `nslookup <name> [server]`: fragt den eingetragenen oder den angegebenen DNS-Server. */
export function nslookup(env: NetEnv, args: string[]): NetOutput {
  if (!args[0]) return { lines: [err('dns.usage')], events: [] };
  const t = parseTarget(args[0]);
  if (t.kind === 'invalid') return { lines: [err('net.invalid', { cmd: 'nslookup' })], events: [] };
  if (t.kind === 'ip') return { lines: [err('dns.usage')], events: [] };
  if (t.dotted && !isPracticeName(t.name)) return { lines: [err('net.outside')], events: [EV.outside] };
  // Lokale Namen (ohne Punkt) kennt nur der Router, kein DNS-Server im Internet. Gäste stehen nicht im Auftrag.
  if (!t.dotted) {
    const local = env.net.devices.find((d) => d.name.toLowerCase() === t.name && d.kind !== 'ghost' && d.kind !== 'internet');
    if (local?.kind === 'guest') return { lines: [err('net.denied.guest', dev(env, local))], events: [EV.denied(local.id)] };
    return { lines: [err('dns.local')], events: [] };
  }
  let serverId = env.state.dns;
  if (args[1]) {
    const r = resolveTarget(env.net, env.state, args[1]);
    if (r.kind !== 'device') return notADevice(r, 'nslookup');
    // Der Router leitet Anfragen an den eingetragenen Server weiter.
    if (r.device.id !== env.net.routerId) {
      if (!isDnsServer(env.net, r.device.id)) return { lines: [err('dns.notServer', dev(env, r.device))], events: [] };
      serverId = r.device.id;
    }
  }
  const server = deviceById(env.net, serverId)!;
  const ask = out('dns.ask', dev(env, server));
  if (!dnsWorks(env.net, serverId)) {
    return {
      lines: [ask, err('dns.timeout', dev(env, server))],
      events: [EV.dnsTimeout(serverId)],
      net: discover(env.net, env.state, server.route ? server.route.slice(0, -1).concat(server.id) : [server.id]),
    };
  }
  const net = discover(env.net, env.state, reached(env, server));
  const found = env.net.devices.find((d) => d.name.toLowerCase() === t.name && d.kind !== 'ghost');
  if (!found) {
    const r = resolveTarget(env.net, { ...env.state, dns: serverId }, t.name);
    const suggestion = r.kind === 'unknownName' ? r.suggestion : null;
    return {
      lines: [ask, err('dns.nx', suggestion ? { name: t.name, suggestion } : { name: t.name })],
      events: [EV.dnsOk(serverId), EV.unknown],
      failed: true,
      net,
    };
  }
  return { lines: [ask, out('dns.answer', { host: env.host, server: server.id, device: found.id })], events: [EV.dnsOk(serverId)], net };
}

/** `traceroute <ziel>`: Stationen mit festen Laufzeiten; Namen nur mit einem DNS-Server, der antwortet. */
export function traceroute(env: NetEnv, args: string[]): NetOutput {
  if (!args[0]) return { lines: [err('trace.usage')], events: [] };
  const r = resolveTarget(env.net, env.state, args[0]);
  if (r.kind !== 'device') return notADevice(r, 'traceroute');
  const d = r.device;
  if (d.kind === 'guest') return { lines: [err('net.denied.guest', dev(env, d))], events: [EV.denied(d.id)] };
  const hops = routeTo(env.net, d);
  const lines: TermLine[] = [out('trace.head', dev(env, d))];
  const seen: string[] = [];
  for (const [i, hop] of hops.entries()) {
    if (hop.down) {
      lines.push(err('trace.lost', { n: String(i + 1) }));
      return { lines, events: [], net: discover(env.net, env.state, seen) };
    }
    seen.push(hop.id);
    lines.push(out('trace.hop', { ...dev(env, hop), n: String(i + 1) }));
  }
  return { lines, events: [EV.traceDone(d.id)], net: discover(env.net, env.state, seen) };
}
