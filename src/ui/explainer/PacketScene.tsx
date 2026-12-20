import type { NetHost, PacketPicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './TerminalScene';

/**
 * Bildart „Post-Netz mit Datenpaketen“ (Task 4.1): Häuser mit Hausnummer (IP-Adresse), Postämter (Router) und Wege
 * dazwischen. Nummerierte Postkarten reisen nacheinander los, jede auf ihrem Weg, und warten am Ziel in der
 * Reihenfolge ihrer Ankunft; mit `sort` rücken sie zum Schluss in die richtige Reihenfolge. Mit `reply` kommt nach der
 * Ankunft eine Antwortkarte auf dem umgekehrten Weg der ersten Karte zurück (ping).
 *
 * Reine Funktion von `progress` (0…1): Die Lage jeder Karte wird aus `progress` berechnet, es gibt keine CSS-Animation.
 * In Pause und am Ende steht damit alles still. `progress = 1` ist das Endbild.
 */

const FONT = 11;
const CARD_H = 18;
const GAP = 4;
/** Eine Karte wartet, bis die vorige 60 % eines Wegstücks geschafft hat: Umwege kommen so später an. */
const STAGGER = 0.6;
const SORT_START = 0.78;
const SORT_END = 0.9;
const REPLY_START = 0.5;
const REPLY_END = 0.85;

const cardW = (label: string) => Math.max(22, label.length * 7 + 10);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface Point {
  x: number;
  y: number;
}

/** Lage auf einem Weg aus Orten nach `t` Wegstücken (0 = Start, Länge − 1 = Ziel). */
function along(points: Point[], t: number): Point {
  const last = points.length - 1;
  if (t <= 0) return points[0];
  if (t >= last) return points[last];
  const i = Math.floor(t);
  return { x: lerp(points[i].x, points[i + 1].x, t - i), y: lerp(points[i].y, points[i + 1].y, t - i) };
}

/** Plätze nebeneinander unter einem Ort (Mitte je Karte). */
function slots(host: Point, labels: string[]): Point[] {
  const total = labels.reduce((s, l) => s + cardW(l), 0) + GAP * Math.max(0, labels.length - 1);
  let x = host.x - total / 2;
  return labels.map((l) => {
    const c = { x: x + cardW(l) / 2, y: host.y + 48 };
    x += cardW(l) + GAP;
    return c;
  });
}

function House({ h }: { h: NetHost }) {
  return (
    <g className="video-house">
      <path className="video-house-body" d={`M${h.x - 16} ${h.y + 14} V${h.y - 4} L${h.x} ${h.y - 18} L${h.x + 16} ${h.y - 4} V${h.y + 14} Z`} />
      <rect className="video-house-door" x={h.x - 4} y={h.y + 3} width="8" height="11" />
    </g>
  );
}

function Postamt({ h }: { h: NetHost }) {
  return (
    <g className="video-postamt">
      <rect className="video-postamt-body" x={h.x - 20} y={h.y - 14} width="40" height="28" rx="3" />
      <path className="video-postamt-mail" d={`M${h.x - 9} ${h.y - 6} h18 v12 h-18 z M${h.x - 9} ${h.y - 6} l9 7 l9 -7`} />
    </g>
  );
}

function Card({ label, at, reply = false, visible }: { label: string; at: Point; reply?: boolean; visible: boolean }) {
  const w = cardW(label);
  return (
    <g className={`video-card ${reply ? 'is-reply' : ''}`} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`} opacity={visible ? 1 : 0}>
      <rect x={-w / 2} y={-CARD_H / 2} width={w} height={CARD_H} rx="2" />
      <text x="0" y="4" fontSize={FONT} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

export function PacketScene({ picture, progress }: { picture: PacketPicture; progress: number }) {
  const byId = new Map(picture.hosts.map((h) => [h.id, h]));
  const at = (id: string): Point => byId.get(id) ?? { x: STAGE_W / 2, y: STAGE_H / 2 };
  const p = progress >= 1 ? 1 : Math.max(0, progress);

  // Reisezeit: alle Karten sind bis `travelEnd` angekommen; ein Wegstück dauert `seg`.
  const travelEnd = picture.reply ? 0.45 : 0.72;
  const n = picture.cards.length;
  const maxSegs = Math.max(1, ...picture.cards.map((c) => c.path.length - 1));
  const seg = travelEnd / ((n - 1) * STAGGER + maxSegs);
  const start = (i: number) => i * STAGGER * seg;
  const arrival = (i: number) => start(i) + (picture.cards[i].path.length - 1) * seg;

  // Am Ziel: Plätze in Ankunftsreihenfolge und (mit `sort`) nach Beschriftung.
  const parked = new Map<number, Point>();
  const byDest = new Map<string, number[]>();
  picture.cards.forEach((c, i) => {
    const dest = c.path[c.path.length - 1];
    byDest.set(dest, [...(byDest.get(dest) ?? []), i]);
  });
  const sortT = picture.sort ? clamp01((p - SORT_START) / (SORT_END - SORT_START)) : 0;
  for (const [dest, list] of byDest) {
    const arrived = [...list].sort((a, b) => arrival(a) - arrival(b) || a - b);
    const sorted = [...list].sort((a, b) => picture.cards[a].label.localeCompare(picture.cards[b].label, 'de', { numeric: true }));
    const arrivedSlots = slots(at(dest), arrived.map((i) => picture.cards[i].label));
    const sortedSlots = slots(at(dest), sorted.map((i) => picture.cards[i].label));
    for (const i of list) {
      const a = arrivedSlots[arrived.indexOf(i)];
      const s = sortedSlots[sorted.indexOf(i)];
      parked.set(i, { x: lerp(a.x, s.x, sortT), y: lerp(a.y, s.y, sortT) });
    }
  }

  const reply = picture.reply && picture.cards[0] ? { label: picture.reply, path: [...picture.cards[0].path].reverse() } : null;
  const replyT = clamp01((p - REPLY_START) / (REPLY_END - REPLY_START));

  return (
    <g className="video-net">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      {picture.links.map(([a, b]) => (
        <line key={`${a}-${b}`} className="video-link" x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} />
      ))}
      {picture.hosts.map((h) => (
        <g key={h.id}>
          {h.kind === 'haus' ? <House h={h} /> : <Postamt h={h} />}
          <text className="video-net-label" x={h.x} y={h.y + 30} fontSize={FONT} textAnchor="middle">
            {h.label}
          </text>
        </g>
      ))}
      {picture.cards.map((c, i) => {
        const t = (p - start(i)) / seg;
        const done = p >= 1 || p >= arrival(i);
        const where = done ? parked.get(i)! : along(c.path.map(at), t);
        return <Card key={`c${i}`} label={c.label} at={where} visible={done || t > 0} />;
      })}
      {reply && (
        <Card
          label={reply.label}
          reply
          at={replyT >= 1 ? slots(at(reply.path[reply.path.length - 1]), [reply.label])[0] : along(reply.path.map(at), replyT * (reply.path.length - 1))}
          visible={replyT > 0}
        />
      )}
    </g>
  );
}
