/** Reine Terminal-Logik: Eingabe verstehen, Vorschläge machen, vervollständigen, Ausgabe erzeugen. */

import { LIMITS } from '../engine/limits';
import type { TermLine, TerminalState } from '../engine/types';

export const COMMAND_HELP: Record<string, string> = {
  help: 'zeigt alle Befehle, die du schon kannst',
  whoami: 'zeigt, wer du bist (Englisch: „Wer bin ich?“)',
  clear: 'leert das Terminal',
};

/**
 * Datenschutz: Künftige login-artige Befehle (Passwörter, Zugangsdaten) dürfen die Eingabe NICHT in `history` oder
 * `lines` speichern – analog zu `attempts.key`, das nie persistiert wird.
 */
export const WELCOME_LINE: TermLine = { kind: 'out', key: 'welcome' };

export function initialTerminal(): TerminalState {
  return { lines: [WELCOME_LINE], history: [] };
}

/** Fertiger Text einer gespeicherten Zeile. Unbekannte Schlüssel (z. B. aus neueren Ständen) bleiben sichtbar, statt zu brechen. */
export function renderTermLine(l: TermLine): string {
  const p = l.params ?? {};
  switch (l.key) {
    case 'welcome':
      return 'NEON-Terminal v0.1 – tipp „help“ für eine Liste der Befehle.';
    case 'echo':
      return `${p.prompt ?? ''} ${p.text ?? ''}`;
    case 'unknown':
      return `Diesen Befehl kenne ich nicht: ${p.input ?? ''}. Tipp „help“ für eine Liste.`;
    case 'unknown.suggest':
      return `Diesen Befehl kenne ich nicht: ${p.input ?? ''}. Meintest du „${p.suggestion ?? ''}“?`;
    case 'help.row':
      return `  ${(p.cmd ?? '').padEnd(8)} ${COMMAND_HELP[p.cmd ?? ''] ?? ''}`;
    case 'whoami.name':
      return p.name ?? 'gast';
    case 'whoami.welcome':
      return 'Willkommen bei NEON.';
    default:
      return l.key;
  }
}

export interface RunResult {
  terminal: TerminalState;
  /** Spielereignis zum Auslösen (`terminal:<befehl>`), falls der Befehl bekannt war. */
  event: string | null;
  /** true, wenn die Eingabe ein Fehlversuch im Sinne des Rätsels ist (unbekannter Befehl). */
  failed: boolean;
}

interface RunContext {
  commands: string[];
  flags: string[];
  name: string | null;
}

/** Führt eine Eingabe aus: erzeugt die neuen Zeilen und den neuen Verlauf, ohne etwas zu verändern. */
export function runCommand(raw: string, term: TerminalState, ctx: RunContext): RunResult {
  const text = raw.slice(0, LIMITS.string);
  const parsed = parseCommand(text, ctx.commands);
  const echo: TermLine = { kind: 'in', key: 'echo', params: { prompt: `${ctx.name ?? 'gast'}@neon:~$`, text } };
  const history = text.trim() ? [...term.history, text].slice(-LIMITS.terminalHistory) : term.history;
  const finish = (lines: TermLine[], event: string | null, failed = false): RunResult => ({
    terminal: { lines: lines.slice(-LIMITS.terminalLines), history },
    event,
    failed,
  });
  const add = (...more: TermLine[]) => [...term.lines, echo, ...more];

  switch (parsed.kind) {
    case 'empty':
      return finish(add(), null);
    case 'unknown':
      return finish(
        add(
          parsed.suggestion
            ? { kind: 'err', key: 'unknown.suggest', params: { input: parsed.input, suggestion: parsed.suggestion } }
            : { kind: 'err', key: 'unknown', params: { input: parsed.input } },
        ),
        null,
        true,
      );
    case 'known':
      break;
  }
  const event = `terminal:${parsed.cmd}`;
  switch (parsed.cmd) {
    case 'clear':
      return finish([], event);
    case 'help':
      return finish(add(...ctx.commands.map((c): TermLine => ({ kind: 'out', key: 'help.row', params: { cmd: c } }))), event);
    case 'whoami': {
      const out: TermLine[] = [{ kind: 'out', key: 'whoami.name', params: { name: ctx.name ?? 'gast' } }];
      if (!ctx.flags.includes('terminal:whoami')) out.push({ kind: 'out', key: 'whoami.welcome' });
      return finish(add(...out), event);
    }
    default:
      return finish(add(), event);
  }
}

export function levenshtein(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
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
