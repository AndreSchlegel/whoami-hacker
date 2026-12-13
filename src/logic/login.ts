/**
 * Reine Anmelde-Logik (Capability `remote-login`, design.md D1/D8): Was `verbinde <gerät>` bewirkt, entscheidet allein
 * diese Funktion aus den Inhaltsdaten und dem Spielstand. Sie stellt nie eine Netzwerkanfrage, kennt kein Passwort und
 * schlägt Geräte und Zugänge nur über eigene Schlüssel nach. Keine Antwort ist ein Fehlversuch.
 */
import { HOSTS } from '../content/de/agpc';
import { accessById } from '../content/de/zugaenge';
import type { AccessState, HostDef, HostId, RemoteState } from '../engine/types';
import { levenshtein } from './levenshtein';
import { inCidr, parseTarget } from './net';

/** Längstes Argument, das `verbinde` anschaut (design.md D8). */
export const MAX_CONNECT_ARG = 63;

/** Netze, deren Adressen „im Übungsnetz“ liegen: die Netze der Geräte und die Dokumentationsnetze (RFC 5737). */
const PRACTICE_NETS = [
  ...Object.values(HOSTS).flatMap((h) => (h.net ? [h.net.cidr] : [])),
  '192.0.2.0/24',
  '198.51.100.0/24',
  '203.0.113.0/24',
];

export type ConnectDecision =
  /** Anmeldung beginnt: Das Terminal wartet auf den Zugang `access`. */
  | { kind: 'start'; host: HostId; access: string }
  | { kind: 'usage'; host: HostId | null }
  /** Mehr als ein Wort: Wer einen Zugang dahinter tippt, bekommt den Weg über den Passwort-Manager erklärt (Review M2). */
  | { kind: 'typedArg'; host: HostId | null }
  /** Echte Adresse oder Name außerhalb von `.example`/`.test`: Übungs-Hinweis. */
  | { kind: 'outside' }
  /** Adresse im Übungsnetz: Anmelden geht nur mit dem Gerätenamen aus dem Auftrag. */
  | { kind: 'address' }
  /** Unbekanntes Gerät; ein Vorschlag nur zu einem Gerät mit aktivem Zugang. */
  | { kind: 'unknown'; suggestion: HostId | null }
  | { kind: 'noAccess'; host: HostId }
  | { kind: 'ended'; host: HostId; endedBy: string }
  | { kind: 'already'; host: HostId }
  | { kind: 'other'; host: HostId };

/** Rechner nur über eigene Schlüssel. */
export function hostDef(id: string | undefined): HostDef | undefined {
  return id !== undefined && Object.hasOwn(HOSTS, id) ? HOSTS[id as HostId] : undefined;
}

/** Aktiver Zugang für ein Gerät (höchstens einer), sonst `undefined`. */
export function activeAccessFor(access: readonly AccessState[], host: HostId): AccessState | undefined {
  return access.find((a) => a.active && accessById(a.id)?.host === host);
}

/** Gerät des einzigen aktiven Zugangs (der laufende Auftrag), sonst `null`. */
export function activeHost(access: readonly AccessState[]): HostId | null {
  const hosts = [...new Set(access.filter((a) => a.active).flatMap((a) => accessById(a.id)?.host ?? []))];
  return hosts.length === 1 ? hosts[0] : null;
}

/** Zuletzt beendeter Zugang für ein Gerät (für „Freigabe beendet von …“). */
function endedAccessFor(access: readonly AccessState[], host: HostId): AccessState | undefined {
  return [...access].reverse().find((a) => !a.active && accessById(a.id)?.host === host);
}

export interface ConnectContext {
  access: readonly AccessState[];
  remote: RemoteState | null | undefined;
}

/** Entscheidet über `verbinde <arg>` (design.md D8). */
export function decideConnect(arg: string | undefined, ctx: ConnectContext): ConnectDecision {
  const raw = (arg ?? '').slice(0, MAX_CONNECT_ARG).trim();
  if (!raw) return { kind: 'usage', host: activeHost(ctx.access) };
  if (/\s/.test(raw)) return { kind: 'typedArg', host: hostDef(raw.split(/\s+/)[0].toLowerCase())?.id ?? activeHost(ctx.access) };
  const target = parseTarget(raw);
  if (target.kind === 'ip') return PRACTICE_NETS.some((c) => inCidr(target.ip, c)) ? { kind: 'address' } : { kind: 'outside' };
  if (target.kind === 'name' && target.dotted) return /\.(example|test)$/.test(target.name) ? { kind: 'unknown', suggestion: null } : { kind: 'outside' };
  const name = target.kind === 'name' ? target.name : raw.toLowerCase();
  const host = hostDef(name);
  if (!host) {
    // Vorschläge nur zu Geräten mit aktivem Zugang: Der Name soll nicht zum Ausprobieren einladen (design.md D8).
    const current = activeHost(ctx.access);
    const close = current && target.kind === 'name' && levenshtein(name, current) <= 2 ? current : null;
    return { kind: 'unknown', suggestion: close };
  }
  if (ctx.remote) return ctx.remote.host === host.id ? { kind: 'already', host: host.id } : { kind: 'other', host: ctx.remote.host };
  const active = activeAccessFor(ctx.access, host.id);
  if (active) return { kind: 'start', host: host.id, access: active.id };
  const ended = endedAccessFor(ctx.access, host.id);
  if (ended) return { kind: 'ended', host: host.id, endedBy: accessById(ended.id)!.endedBy };
  return { kind: 'noAccess', host: host.id };
}

/** Befehle, hinter deren erstem Argument ein Zugang stehen könnte (`verbinde ag-pc <zugang>`, `ssh ag@ag-pc <zugang>`). */
const KEEP_FIRST = new Set(['verbinde', 'ssh', 'telnet', 'rlogin', 'login', 'anmelden', 'connect']);
/** Befehle, deren Argumente überhaupt nie gebraucht werden und ein Passwort sein könnten. */
const MASK_ALL = new Set(['trennen', 'exit', 'logout', 'abmelden', 'su', 'sudo', 'passwd']);
const LOGIN_MASK = '•••';

/**
 * Maskiert in einer Eingabe alles, was ein getippter Zugang sein könnte (Review Anmeldung M2), bevor Echo oder Verlauf
 * entstehen: Bei Anmelde-Befehlen bleibt nur das erste Argument (Gerät bzw. Ziel), der Rest samt Pipe wird „•••“.
 */
export function maskLogin(text: string): string {
  const lead = /^\s*/.exec(text)?.[0] ?? '';
  const tokens = text.trim().split(/\s+/);
  const word = (tokens[0] ?? '').toLowerCase();
  const keep = KEEP_FIRST.has(word) ? 2 : MASK_ALL.has(word) ? 1 : -1;
  if (keep < 0 || tokens.length <= keep) return text;
  return `${lead}${tokens.slice(0, keep).join(' ')} ${LOGIN_MASK}`;
}
