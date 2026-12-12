/** Reine Terminal-Logik: Eingabe verstehen, Vorschläge machen, vervollständigen. */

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
