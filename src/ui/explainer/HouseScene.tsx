import type { HousePicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './stage';

/**
 * Bildart `house` (Task 6.1, Bild aus `metaphern.ts`): Hausnummer (IP-Adresse) am Dach, darunter Eingänge mit Nummer (Port).
 * Hinter einem offenen Eingang steht sein Dienst, einer ohne Dienst bleibt zu. Mit `knock` wandert eine Anfrage
 * („Port 443“) zum Eingang mit dieser Nummer und klopft an; er wird ruhig markiert.
 *
 * Reine Funktion von `progress` (0…1): offene Eingänge zeigen ihren Dienst nacheinander (nur Deckkraft), die Anfrage
 * bewegt sich nur über `progress`. Keine CSS-Animation; `progress = 1` ist das Endbild.
 */

const FONT = 13;
const DOOR_W = 66;
const DOOR_H = 76;
const DOOR_GAP = 14;
const DOOR_TOP = 120;
const KNOCK_END = 0.55;
const KNOCK_AT = 0.6;
const CARD_Y = 212;

export function HouseScene({ picture, progress }: { picture: HousePicture; progress: number }) {
  const p = progress >= 1 ? 1 : Math.max(0, progress);
  const n = picture.doors.length;
  const total = n * DOOR_W + (n - 1) * DOOR_GAP;
  const x0 = STAGE_W / 2 - total / 2;
  const doorX = (i: number) => x0 + i * (DOOR_W + DOOR_GAP);
  const openDoors = picture.doors.filter((d) => d.label);
  // Mit Anfrage sind die Dienste schon bekannt und stehen sofort da; sonst öffnen die Eingänge nacheinander.
  const revealed = (nr: number) => {
    if (picture.knock !== undefined || p >= 1) return true;
    const k = openDoors.findIndex((d) => d.nr === nr);
    return k >= 0 && p >= ((k + 1) / openDoors.length) * 0.5;
  };

  const target = picture.knock === undefined ? -1 : picture.doors.findIndex((d) => d.nr === picture.knock);
  const knocked = target >= 0 && p >= KNOCK_AT;
  const card = target >= 0 && p > 0 ? { x: 30 + (doorX(target) + DOOR_W / 2 - 30) * Math.min(1, p / KNOCK_END), label: `Port ${picture.knock}` } : null;
  const cardW = card ? card.label.length * 7 + 12 : 0;

  return (
    <g className="video-house-scene">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      <polygon className="video-home-roof" points="56,74 200,16 344,74" />
      <rect className="video-home-body" x="68" y="74" width="264" height="124" />
      {picture.address && (
        <text className="video-home-address" x={STAGE_W / 2} y="60" fontSize={FONT} textAnchor="middle">
          {picture.address}
        </text>
      )}
      {picture.doors.map((d, i) => {
        const x = doorX(i);
        const open = Boolean(d.label) && revealed(d.nr);
        const cls = `video-door ${open ? 'is-open' : 'is-closed'} ${knocked && i === target ? 'is-knock' : ''}`;
        return (
          <g key={d.nr} className={cls} data-door={d.nr}>
            <text className="video-door-nr" x={x + DOOR_W / 2} y={DOOR_TOP - 6} fontSize={FONT} textAnchor="middle">
              {d.nr}
            </text>
            <rect className="video-door-frame" x={x} y={DOOR_TOP} width={DOOR_W} height={DOOR_H} rx="3" />
            {open ? (
              <>
                <polygon className="video-door-leaf" points={`${x},${DOOR_TOP} ${x + 12},${DOOR_TOP + 6} ${x + 12},${DOOR_TOP + DOOR_H - 6} ${x},${DOOR_TOP + DOOR_H}`} />
                <text className="video-door-label" x={x + DOOR_W / 2 + 6} y={DOOR_TOP + DOOR_H / 2 + 4} fontSize={FONT - 3} textAnchor="middle">
                  {d.label}
                </text>
              </>
            ) : (
              <circle className="video-door-knob" cx={x + DOOR_W - 10} cy={DOOR_TOP + DOOR_H / 2} r="3" />
            )}
          </g>
        );
      })}
      {card && (
        <g className="video-knock" transform={`translate(${card.x.toFixed(1)} ${CARD_Y})`}>
          <rect x={-cardW / 2} y="-9" width={cardW} height="18" rx="2" />
          <text x="0" y="4" fontSize={FONT - 2} textAnchor="middle">
            {card.label}
          </text>
        </g>
      )}
    </g>
  );
}
