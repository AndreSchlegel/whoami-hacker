import type { TreeNode, TreePicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './TerminalScene';

/**
 * Bildart „Ordnerbaum“ (Task 3.1): Ordner als Schubladen in Schubladen oder als Baum, ein Pfad leuchtet ruhig als
 * Wegbeschreibung (keine Animation, nur eine feste Farbe). Reine Funktion von `progress` (0…1):
 *
 * - bis 0,5 kommen Kästen bzw. Zeilen nacheinander dazu (nur Deckkraft, nichts bewegt sich),
 * - ab 0,55 leuchten die Teile des Pfads nacheinander auf, darunter steht der Pfad als Text,
 * - `progress = 1` ist das Endbild (auch das Bild der Bildfolge und der Einführungskarte).
 */

const FONT = 13;
const REVEAL_END = 0.5;
const PATH_START = 0.55;
const PATH_END = 0.9;

/** Pfad eines Kinds: unter der Wurzel „/“ ohne doppelten Schrägstrich. */
const childPath = (parent: string, name: string) => (name === '/' ? '/' : parent === '/' || parent === '' ? `/${name}` : `${parent}/${name}`);

/** Alle Teilpfade von der Wurzel bis zum Ziel: „/home/kim“ → „/“, „/home“, „/home/kim“. */
export function treePaths(path: string): string[] {
  const parts = path.split('/').filter(Boolean);
  return ['/', ...parts.map((_, i) => `/${parts.slice(0, i + 1).join('/')}`)];
}

/** Wie viele Teile des Pfads leuchten (0 vor `PATH_START`, alle bei `progress = 1`). */
function litCount(total: number, progress: number): number {
  if (progress >= 1) return total;
  if (progress < PATH_START) return 0;
  return Math.min(total, Math.floor(((progress - PATH_START) / (PATH_END - PATH_START)) * total) + 1);
}

/** Element `j` von `n` ist ab einem Anteil der ersten Hälfte zu sehen; das erste steht sofort da. */
const shown = (j: number, n: number, progress: number) => j === 0 || progress >= 1 || progress >= (j / n) * REVEAL_END;

interface Row {
  node: TreeNode;
  path: string;
  depth: number;
  parent: number;
}

function rowsOf(nodes: readonly TreeNode[], open: ReadonlySet<string>): Row[] {
  const rows: Row[] = [];
  const walk = (list: readonly TreeNode[], parentPath: string, depth: number, parent: number) => {
    for (const node of list) {
      const path = depth === 0 && node.name === '/' ? '/' : childPath(parentPath, node.name);
      const index = rows.push({ node, path, depth, parent }) - 1;
      if (node.children && open.has(path)) walk(node.children, path, depth + 1, index);
    }
  };
  walk(nodes, '', 0, -1);
  return rows;
}

const ROW_H = 21;
const Y0 = 24;
const X0 = 16;
const INDENT = 28;

interface ViewProps {
  picture: TreePicture;
  progress: number;
  lit: ReadonlySet<string>;
  /** Der leuchtende Teil des Pfads als Text (fehlt, solange nichts leuchtet). */
  label?: string;
}

const PathLabel = ({ x, y, label, anchor }: { x: number; y: number; label?: string; anchor: 'middle' | 'end' }) =>
  label ? (
    <text className="video-tree-path" x={x} y={y} fontSize={FONT + 2} textAnchor={anchor}>
      {label}
    </text>
  ) : null;

function Baum({ picture, progress, lit, label }: ViewProps) {
  const rows = rowsOf(picture.nodes, new Set(picture.open));
  const pos = (i: number) => ({ x: X0 + rows[i].depth * INDENT, y: Y0 + i * ROW_H });
  return (
    <>
      {rows.map((r, i) => {
        const { x, y } = pos(i);
        const on = lit.has(r.path);
        const parent = r.parent >= 0 ? pos(r.parent) : null;
        const lineOn = on && r.parent >= 0 && lit.has(rows[r.parent].path);
        return (
          <g key={r.path} opacity={shown(i, rows.length, progress) ? 1 : 0}>
            {parent && <path className={`video-tree-line ${lineOn ? 'is-path' : ''}`} d={`M${parent.x + 6} ${parent.y + 4} V${y - 4} H${x - 3}`} />}
            {r.node.children ? (
              <path className="video-tree-folder" d={`M${x} ${y - 10} h5 l2 2 h7 v9 h-14 z`} />
            ) : (
              <rect className="video-tree-file" x={x + 2} y={y - 11} width="10" height="12" rx="1" />
            )}
            <text className={`video-tree-name ${on ? 'is-path' : ''}`} x={x + 20} y={y} fontSize={FONT}>
              {r.node.name}
            </text>
          </g>
        );
      })}
      <PathLabel x={STAGE_W - 18} y={STAGE_H - 16} label={label} anchor="end" />
    </>
  );
}

function Schubladen({ picture, progress, lit, label }: ViewProps) {
  const open = new Set(picture.open);
  // Die Kette offener Ordner von oben: jeder ist ein Kasten im vorigen.
  const chain: { node: TreeNode; path: string }[] = [];
  let list: readonly TreeNode[] = picture.nodes;
  let parentPath = '';
  for (;;) {
    const next = list.find((n) => n.children && open.has(chain.length === 0 && n.name === '/' ? '/' : childPath(parentPath, n.name)));
    if (!next?.children) break;
    parentPath = chain.length === 0 && next.name === '/' ? '/' : childPath(parentPath, next.name);
    chain.push({ node: next, path: parentPath });
    list = next.children;
  }
  const items = list.map((node) => ({ node, path: childPath(parentPath, node.name) }));
  const units = chain.length + items.length;

  const frame = (d: number) => ({ x: 6 + d * 14, y: 6 + d * 24, w: STAGE_W - 12 - d * 28, h: STAGE_H - 12 - d * 30 });
  const inner = frame(Math.max(0, chain.length - 1));
  const left = inner.x + 12;
  const width = inner.w - 24;
  const gap = 10;
  const itemW = Math.min(90, (width - (items.length - 1) * gap) / Math.max(1, items.length));
  const startX = left + (width - (items.length * itemW + (items.length - 1) * gap)) / 2;
  // Schubladen senkrecht mittig zwischen Beschriftung des Kastens und (falls da) dem Pfad darunter.
  const ITEM_H = 66;
  const areaTop = inner.y + 24;
  const areaBottom = inner.y + inner.h - (picture.highlight ? 30 : 8);
  const top = areaTop + Math.max(0, (areaBottom - areaTop - ITEM_H) / 2);

  return (
    <>
      {chain.map((c, d) => {
        const f = frame(d);
        return (
          <g key={c.path} opacity={shown(d, units, progress) ? 1 : 0}>
            <rect className={`video-drawer-frame ${lit.has(c.path) ? 'is-path' : ''}`} x={f.x} y={f.y} width={f.w} height={f.h} rx="6" />
            <text className="video-tree-name" x={f.x + 10} y={f.y + 17} fontSize={FONT}>
              {c.node.name}
            </text>
          </g>
        );
      })}
      {items.map((it, j) => {
        const x = startX + j * (itemW + gap);
        const cx = x + itemW / 2;
        return (
          <g key={it.path} opacity={shown(chain.length + j, units, progress) ? 1 : 0}>
            {it.node.children ? (
              <>
                <rect className={`video-drawer ${lit.has(it.path) ? 'is-path' : ''}`} x={x} y={top} width={itemW} height={ITEM_H} rx="4" />
                <rect className="video-drawer-handle" x={cx - 11} y={top + 16} width="22" height="5" rx="2" />
              </>
            ) : (
              <path className={`video-file ${lit.has(it.path) ? 'is-path' : ''}`} d={`M${cx - 15} ${top} h22 l8 8 v36 h-30 z`} />
            )}
            <text className="video-tree-name" x={cx} y={top + (it.node.children ? 48 : 62)} fontSize={FONT + 1} textAnchor="middle">
              {it.node.name}
            </text>
          </g>
        );
      })}
      <PathLabel x={inner.x + inner.w / 2} y={inner.y + inner.h - 12} label={label} anchor="middle" />
    </>
  );
}

export function TreeScene({ picture, progress }: { picture: TreePicture; progress: number }) {
  const segments = picture.highlight ? treePaths(picture.highlight) : [];
  const count = litCount(segments.length, progress);
  const props: ViewProps = { picture, progress, lit: new Set(segments.slice(0, count)), label: count > 0 ? segments[count - 1] : undefined };
  return (
    <g className="video-tree">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      {picture.view === 'baum' ? <Baum {...props} /> : <Schubladen {...props} />}
    </g>
  );
}
