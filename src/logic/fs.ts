/**
 * Virtuelles Dateisystem eines fremden Rechners (design.md A3). Rein, ohne React und ohne Spielzustand:
 * Pfade auflösen (relativ, absolut, `..`, `~`, Groß-/Kleinschreibung, `/` am Ende), auflisten, lesen,
 * Sperren gegen erteilte Zustimmungen prüfen, Namen vorschlagen und vervollständigen.
 */
import type { FileLine, FsNode } from '../engine/types';
import { levenshtein } from './levenshtein';

export type Access = 'full' | 'partial' | 'denied';

export type Resolved =
  | { ok: true; path: string; node: FsNode }
  | { ok: false; reason: 'unknown'; name: string; suggestion: string | null }
  | { ok: false; reason: 'notDir'; name: string }
  | { ok: false; reason: 'denied'; path: string };

export interface DirEntry {
  name: string;
  type: 'dir' | 'file' | 'locked';
  path: string;
}

const join = (parent: string, name: string) => (parent === '/' ? `/${name}` : `${parent}/${name}`);
const within = (path: string, base: string) => path === base || path.startsWith(`${base}/`);
export const isHidden = (name: string) => name.startsWith('.');
export const isDir = (n: FsNode) => !!n.children;

/** Sichtbar für Terminal und Apps: ohne Flag immer, sonst erst, wenn die Story das Flag gesetzt hat (Mission 4). */
export const isVisible = (n: FsNode, flags: readonly string[]) => !n.flag || flags.includes(n.flag);

function child(node: FsNode, name: string, flags: readonly string[]): FsNode | undefined {
  const lower = name.toLowerCase();
  return node.children?.find((c) => c.name.toLowerCase() === lower && isVisible(c, flags));
}

/** Ist jeder Knoten auf dem Weg bis `path` (kanonisch) vorhanden und sichtbar? */
export function visiblePath(root: FsNode, path: string, flags: readonly string[]): boolean {
  let node: FsNode | undefined = root;
  for (const seg of path.split('/').filter(Boolean)) {
    node = node?.children?.find((c) => c.name === seg);
    if (!node || !isVisible(node, flags)) return false;
  }
  return true;
}

/** Knoten zu einem kanonischen absoluten Pfad (exakte Schreibweise), sonst undefined. */
export function findNode(root: FsNode, path: string): FsNode | undefined {
  if (path === '/') return root;
  let node: FsNode | undefined = root;
  for (const seg of path.split('/').filter(Boolean)) {
    node = node?.children?.find((c) => c.name === seg);
    if (!node) return undefined;
  }
  return node;
}

/** Gesperrte Knoten auf dem Weg von der Wurzel bis `path` (einschließlich), als Pfade. */
function lockedOnPath(root: FsNode, path: string): string[] {
  const locked: string[] = [];
  let node: FsNode | undefined = root;
  let current = '/';
  for (const seg of path.split('/').filter(Boolean)) {
    node = node?.children?.find((c) => c.name === seg);
    if (!node) break;
    current = join(current, node.name);
    if (node.locked) locked.push(current);
  }
  return locked;
}

/**
 * Zugriff auf einen Pfad: `full` ohne Sperre oder innerhalb einer Zustimmung; `partial`, wenn der Pfad nur auf dem
 * Weg zu einer Zustimmung liegt (betreten und auflisten ja, lesen nein); sonst `denied`.
 */
export function access(root: FsNode, path: string, granted: readonly string[]): Access {
  const locks = lockedOnPath(root, path);
  if (locks.length === 0) return 'full';
  const inner = locks[locks.length - 1];
  const grants = granted.filter((g) => within(g, inner));
  if (grants.some((g) => within(path, g))) return 'full';
  if (grants.some((g) => g.startsWith(`${path}/`))) return 'partial';
  return 'denied';
}

/** Teilt eine Eingabe in absolute Segmente (noch ohne Schreibweise des Baums). */
function segments(cwd: string, home: string, input: string): string[] {
  let raw = input.trim();
  if (raw === '~' || raw.startsWith('~/')) raw = home + raw.slice(1);
  const base = raw.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
  for (const seg of raw.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') base.pop();
    else base.push(seg);
  }
  return base;
}

/** Ähnlichster Name (ohne Beachtung der Schreibweise), sonst null. */
export function suggestName(input: string, names: readonly string[]): string | null {
  const lower = input.toLowerCase();
  let best: string | null = null;
  let bestDist = Infinity;
  for (const n of names) {
    const d = n.toLowerCase().startsWith(lower) && lower.length >= 3 ? 0 : levenshtein(lower, n.toLowerCase());
    if (d < bestDist) {
      best = n;
      bestDist = d;
    }
  }
  const max = lower.length >= 8 ? 3 : 2;
  return bestDist <= max ? best : null;
}

/** Löst eine Eingabe gegen den Baum auf und prüft dabei Sperren (ein gesperrter Ordner verrät seinen Inhalt nicht). */
export function resolvePath(root: FsNode, home: string, cwd: string, input: string, granted: readonly string[], flags: readonly string[] = []): Resolved {
  let node = root;
  let path = '/';
  for (const seg of segments(cwd, home, input)) {
    if (!isDir(node)) return { ok: false, reason: 'notDir', name: node.name };
    const next = child(node, seg, flags);
    if (!next) {
      // Noch nicht freigegebene Knoten gibt es nicht: auch kein Vorschlag, der sie verrät.
      const names = (node.children ?? []).filter((c) => isVisible(c, flags)).map((c) => c.name).filter((n) => !isHidden(n) || seg.startsWith('.'));
      return { ok: false, reason: 'unknown', name: seg, suggestion: suggestName(seg, names) };
    }
    const nextPath = join(path, next.name);
    if (access(root, nextPath, granted) === 'denied') {
      const locks = lockedOnPath(root, nextPath);
      return { ok: false, reason: 'denied', path: locks[0] ?? nextPath };
    }
    node = next;
    path = nextPath;
  }
  return { ok: true, path, node };
}

/** Inhalt eines Ordners in Baum-Reihenfolge. Teilweise freigegebene Ordner zeigen nur den Weg zur Zustimmung. */
export function listDir(root: FsNode, path: string, granted: readonly string[], all: boolean, flags: readonly string[] = []): DirEntry[] {
  const node = findNode(root, path);
  if (!node?.children || !visiblePath(root, path, flags)) return [];
  const partial = access(root, path, granted) === 'partial';
  return node.children
    .filter((c) => isVisible(c, flags))
    .filter((c) => all || !isHidden(c.name))
    .map((c): DirEntry => {
      const p = join(path, c.name);
      const a = access(root, p, granted);
      return { name: c.name, path: p, type: a === 'denied' ? 'locked' : isDir(c) ? 'dir' : 'file' };
    })
    .filter((e) => !partial || e.type !== 'locked');
}

/** Zeilen einer Datei bei vollem Zugriff, sonst null. */
export function readFile(root: FsNode, path: string, granted: readonly string[], flags: readonly string[] = []): FileLine[] | null {
  const node = findNode(root, path);
  if (!node?.lines || access(root, path, granted) !== 'full' || !visiblePath(root, path, flags)) return null;
  return node.lines;
}

/** Pfad für Prompt und Anzeige: Home als `~`. */
export function displayPath(path: string, home: string): string {
  if (path === home) return '~';
  if (path.startsWith(`${home}/`)) return `~${path.slice(home.length)}`;
  return path;
}

export type Completion = { kind: 'none' } | { kind: 'one'; value: string } | { kind: 'many'; options: string[] };

/** Vervollständigt ein Pfad-Argument: eindeutig → ergänzen (Ordner mit `/`), mehrdeutig → Liste, Eingabe bleibt. */
export function completePath(root: FsNode, home: string, cwd: string, partial: string, granted: readonly string[], flags: readonly string[] = []): Completion {
  const slash = partial.lastIndexOf('/');
  const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : '';
  const base = slash >= 0 ? partial.slice(slash + 1) : partial;
  const dir = resolvePath(root, home, cwd, dirPart || '.', granted, flags);
  if (!dir.ok || !isDir(dir.node)) return { kind: 'none' };
  const lower = base.toLowerCase();
  const hits = listDir(root, dir.path, granted, base.startsWith('.'), flags).filter((e) => e.name.toLowerCase().startsWith(lower));
  if (hits.length === 0) return { kind: 'none' };
  if (hits.length > 1) return { kind: 'many', options: hits.map((h) => h.name) };
  const hit = hits[0];
  return { kind: 'one', value: `${dirPart}${hit.name}${hit.type === 'file' ? '' : '/'}` };
}
