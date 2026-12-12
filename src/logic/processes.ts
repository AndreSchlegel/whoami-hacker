/** Prozesse eines fremden Rechners (design.md A4): sichtbare Zeilen je Stil, `kill`-Entscheidung, CPU-Last. Rein. */
import type { HostDef, ProcessDef, Style } from '../engine/types';

const STYLE_RANK: Record<Style, number> = { user: 0, admin: 1, root: 2 };

/** Zeilen, die `ps` im Stil zeigt (Obermenge mit festen PIDs, nach PID sortiert); gestoppte fehlen. */
export function visibleProcesses(procs: readonly ProcessDef[], style: Style, killed: readonly string[]): ProcessDef[] {
  return procs.filter((p) => STYLE_RANK[p.minStyle] <= STYLE_RANK[style] && !killed.includes(p.id)).sort((a, b) => a.pid - b.pid);
}

export type KillDecision =
  | { kind: 'stopped'; proc: ProcessDef }
  | { kind: 'already'; proc: ProcessDef }
  | { kind: 'kept'; proc: ProcessDef }
  | { kind: 'unknown' };

/** Was `kill <pid>` bewirkt: Nur das Ziel wird angehalten (der Auftrag erlaubt nichts anderes). Unabhängig vom Stil. */
export function decideKill(procs: readonly ProcessDef[], pid: number, killed: readonly string[]): KillDecision {
  const proc = procs.find((p) => p.pid === pid);
  if (!proc) return { kind: 'unknown' };
  if (killed.includes(proc.id)) return { kind: 'already', proc };
  return proc.kind === 'target' ? { kind: 'stopped', proc } : { kind: 'kept', proc };
}

/** CPU-Last für die Systemanzeige: Grundlast plus laufende Ziel-Prozesse, höchstens 99 %. */
export function cpuLoad(host: HostDef, killed: readonly string[]): number {
  const busy = host.processes.filter((p) => p.kind === 'target' && !killed.includes(p.id)).reduce((sum, p) => sum + p.cpu, 0);
  return Math.min(99, host.idleLoad + busy);
}
